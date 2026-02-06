import { QueryConfig, ChartConfig, DataRow } from '../types';

export function generateQueryCode(config: QueryConfig): string {
  const lines: string[] = [];

  lines.push(`find event "${config.event}"`);

  // Filters
  if (config.filters.length > 0) {
    const filterParts = config.filters.map(
      (f) => `${f.field} ${f.operator} "${f.value}"`
    );
    lines.push(`  | filter ${filterParts.join(' and ')}`);
  }

  // Group By
  if (config.groupBy.length > 0) {
    const groupParts = config.groupBy.map((g) => g.expression);
    lines.push(`  | group by ${groupParts.join(', ')}`);
  }

  // Select
  if (config.select.length > 0) {
    const selectParts = config.select.map((s) => {
      if (s.alias) {
        return `    ${s.expression} as ${s.alias}`;
      }
      return `    ${s.expression}`;
    });
    lines.push(`  | select {`);
    lines.push(selectParts.join(',\n'));
    lines.push(`  }`);
  }

  // Having
  if (config.having) {
    lines.push(`  | having ${config.having.expression}`);
  }

  // Order By
  if (config.orderBy.length > 0) {
    for (const o of config.orderBy) {
      lines.push(`  | order by ${o.expression} ${o.direction}`);
    }
  }

  return lines.join('\n');
}

export function parseQueryCode(code: string): Partial<QueryConfig> {
  const config: Partial<QueryConfig> = {
    filters: [],
    groupBy: [],
    select: [],
    orderBy: [],
    having: null,
  };

  const eventMatch = code.match(/find event "([^"]+)"/);
  if (eventMatch) {
    config.event = eventMatch[1];
  }

  const filterMatch = code.match(/\| filter (.+?)(?:\n|$)/);
  if (filterMatch) {
    const filterStr = filterMatch[1];
    const conditions = filterStr.split(' and ').map((c) => c.trim());
    config.filters = conditions.map((c) => {
      const parts = c.match(/(\S+)\s+(>=|<=|=|!=|>|<)\s+"([^"]+)"/);
      if (parts) {
        return {
          field: parts[1],
          operator: parts[2] as any,
          value: parts[3],
        };
      }
      return { field: '', operator: '=' as const, value: '' };
    });
  }

  const groupMatch = code.match(/\| group by (.+?)(?:\n|$)/);
  if (groupMatch) {
    const parts = groupMatch[1].split(',').map((p) => p.trim());
    config.groupBy = parts.map((p) => ({ expression: p, label: p }));
  }

  const havingMatch = code.match(/\| having (.+?)(?:\n|$)/);
  if (havingMatch) {
    config.having = { expression: havingMatch[1] };
  }

  const orderMatches = Array.from(code.matchAll(/\| order by (.+?) (asc|desc)/g));
  for (const m of orderMatches) {
    config.orderBy!.push({
      expression: m[1],
      direction: m[2] as 'asc' | 'desc',
    });
  }

  return config;
}

export function buildDefaultQueryConfig(): QueryConfig {
  return {
    event: 'licensing:billing_hlu_consumption_ledger',
    filters: [
      {
        field: 'event_timestamp',
        operator: '>=',
        value: '2026-01-05T00:00:00.000Z',
      },
      {
        field: 'event_timestamp',
        operator: '<=',
        value: '2026-02-03T23:59:59.999Z',
      },
    ],
    groupBy: [
      {
        expression: "date_trunc('day', event_timestamp)",
        label: 'Day',
      },
      { expression: 'metric_id', label: 'Metric ID' },
    ],
    select: [
      {
        expression: "date_trunc('day', event_timestamp)",
        alias: 'date_trunc_day_event_timestamp',
      },
      { expression: 'metric_id', alias: 'metric_id' },
      { expression: 'round(sum(hlu),0)', alias: 'sum_hlu' },
    ],
    having: { expression: 'round(sum(hlu),0)>0' },
    orderBy: [
      {
        expression: "date_trunc('day', event_timestamp)",
        direction: 'desc',
      },
      { expression: 'sum(hlu)', direction: 'desc' },
    ],
    limit: 10,
  };
}

export function buildDefaultChartConfig(): ChartConfig {
  return {
    xAxis: 'date_trunc_day_event_timestamp',
    yAxisLeft: 'sum_hlu',
    yAxisRight: null,
    yColumns: null,
    splitBy: 'metric_id',
    limit: 10,
    chartType: 'bar',
  };
}

/**
 * Transform flat row data into pivoted data suitable for a stacked chart.
 * Input: rows with [xAxis, splitBy, yAxis] columns
 * Output: rows with [xAxis, ...uniqueSplitValues] where each split value is a column
 */
export function pivotDataForStackedChart(
  data: DataRow[],
  xAxis: string,
  yAxis: string,
  splitBy: string | null
): { pivotedData: DataRow[]; seriesKeys: string[] } {
  if (!splitBy) {
    return {
      pivotedData: data.map((row) => ({
        [xAxis]: row[xAxis],
        [yAxis]: row[yAxis],
      })),
      seriesKeys: [yAxis],
    };
  }

  // Get unique split values sorted by total descending
  const splitTotals = new Map<string, number>();
  for (const row of data) {
    const key = String(row[splitBy]);
    const current = splitTotals.get(key) || 0;
    splitTotals.set(key, current + (Number(row[yAxis]) || 0));
  }

  const seriesKeys = Array.from(splitTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([key]) => key);

  // Group by xAxis value
  const grouped = new Map<string, DataRow>();
  for (const row of data) {
    const xVal = String(row[xAxis]);
    if (!grouped.has(xVal)) {
      const newRow: DataRow = { [xAxis]: row[xAxis] };
      for (const key of seriesKeys) {
        newRow[key] = 0;
      }
      grouped.set(xVal, newRow);
    }
    const target = grouped.get(xVal)!;
    const splitVal = String(row[splitBy]);
    target[splitVal] = Number(row[yAxis]) || 0;
  }

  // Sort by date
  const pivotedData = Array.from(grouped.values()).sort((a, b) => {
    const aVal = String(a[xAxis]);
    const bVal = String(b[xAxis]);
    return aVal.localeCompare(bVal);
  });

  return { pivotedData, seriesKeys };
}

/**
 * Compute totals per series for the legend
 */
export function computeSeriesTotals(
  data: DataRow[],
  yAxis: string,
  splitBy: string
): Map<string, number> {
  const totals = new Map<string, number>();
  for (const row of data) {
    const key = String(row[splitBy]);
    const current = totals.get(key) || 0;
    totals.set(key, current + (Number(row[yAxis]) || 0));
  }
  return totals;
}
