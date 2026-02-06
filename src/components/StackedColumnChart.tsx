import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { DataRow, ChartConfig } from '../types';
import { pivotDataForStackedChart, computeSeriesTotals } from '../utils/queryBuilder';
import { getSeriesColor } from '../utils/colors';
import './StackedColumnChart.css';

interface StackedColumnChartProps {
  data: DataRow[];
  config: ChartConfig;
}

function formatXAxisTick(value: string): string {
  if (!value) return '';
  // If it looks like a date, format it nicely
  const date = new Date(value);
  if (!isNaN(date.getTime())) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  return String(value);
}

function formatYAxisTick(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return String(value);
}

function formatNumber(value: number): string {
  return value.toLocaleString();
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  seriesKeys: string[];
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  seriesKeys,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const date = new Date(String(label));
  const dateStr = !isNaN(date.getTime())
    ? date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : String(label);

  // Sort tooltip entries by value descending
  const entries = payload
    .filter((p: any) => p.value > 0)
    .sort((a: any, b: any) => b.value - a.value);

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-date">{dateStr}</div>
      {entries.map((entry: any, i: number) => (
        <div key={i} className="chart-tooltip-row">
          <span
            className="chart-tooltip-dot"
            style={{ background: entry.color }}
          />
          <span className="chart-tooltip-name">{entry.name}</span>
          <span className="chart-tooltip-value">
            {formatNumber(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export const StackedColumnChart: React.FC<StackedColumnChartProps> = ({
  data,
  config,
}) => {
  const [hoveredSeries, setHoveredSeries] = useState<string | null>(null);

  const { pivotedData, seriesKeys } = useMemo(
    () =>
      pivotDataForStackedChart(
        data,
        config.xAxis,
        config.yAxisLeft,
        config.splitBy
      ),
    [data, config.xAxis, config.yAxisLeft, config.splitBy]
  );

  const seriesTotals = useMemo(() => {
    if (!config.splitBy) return new Map<string, number>();
    return computeSeriesTotals(data, config.yAxisLeft, config.splitBy);
  }, [data, config.yAxisLeft, config.splitBy]);

  // Apply the limit to the number of series shown
  const visibleSeriesKeys = useMemo(() => {
    return seriesKeys.slice(0, config.limit || seriesKeys.length);
  }, [seriesKeys, config.limit]);

  if (!config.xAxis || !config.yAxisLeft) {
    return (
      <div className="chart-empty">
        <div className="chart-empty-icon">&#128196;</div>
        <p>There is no data to display.</p>
        <p className="chart-empty-hint">
          Configure X-Axis and Y-Axis to get started.
        </p>
      </div>
    );
  }

  if (pivotedData.length === 0) {
    return (
      <div className="chart-empty">
        <div className="chart-empty-icon">&#128196;</div>
        <p>There is no data to display.</p>
        <p className="chart-empty-hint">Add a data source to get started.</p>
      </div>
    );
  }

  return (
    <div className="stacked-chart-container">
      <div className="chart-area">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart
            data={pivotedData}
            margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis
              dataKey={config.xAxis}
              tickFormatter={formatXAxisTick}
              tick={{ fontSize: 11, fill: '#6b7280' }}
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatYAxisTick}
              tick={{ fontSize: 11, fill: '#6b7280' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<CustomTooltip seriesKeys={visibleSeriesKeys} />}
              cursor={{ fill: 'rgba(0,0,0,0.04)' }}
            />
            {visibleSeriesKeys.map((key, index) => (
              <Bar
                key={key}
                dataKey={key}
                stackId="stack"
                fill={getSeriesColor(index)}
                opacity={
                  hoveredSeries === null || hoveredSeries === key ? 1 : 0.3
                }
                onMouseEnter={() => setHoveredSeries(key)}
                onMouseLeave={() => setHoveredSeries(null)}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {config.splitBy && (
        <div className="chart-legend">
          {visibleSeriesKeys.map((key, index) => (
            <div
              key={key}
              className={`chart-legend-item ${
                hoveredSeries === key ? 'chart-legend-item-active' : ''
              }`}
              onMouseEnter={() => setHoveredSeries(key)}
              onMouseLeave={() => setHoveredSeries(null)}
            >
              <span
                className="chart-legend-dot"
                style={{ background: getSeriesColor(index) }}
              />
              <span className="chart-legend-name">{key}</span>
              {seriesTotals.has(key) && (
                <span className="chart-legend-value">
                  {formatNumber(seriesTotals.get(key)!)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
