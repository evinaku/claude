import { DataRow, ColumnInfo } from '../types';

// Sample metric types matching the screenshot
const METRIC_IDS = [
  'AR_STORAGE',
  'CD_SERVICE',
  'SEI_DEVELOPER_TRACKED',
  'IACM_ACTIVE_WORKSPACES',
  'PLATFORM_HOSTED_BUILD_MINUTES',
  'AST_STO',
  'CHAOS_EXPERIMENT',
  'AST_SCS',
  'EXECUTION_NO_SERVICE',
  'AST_SAST',
  'CI_ACTIVE_REPOS',
  'AST_SCA',
  'DB_INSTANCE',
  'CHAOS_EXPERIMENT_RUN',
];

// Base daily values for each metric to create realistic data
const BASE_VALUES: Record<string, number> = {
  AR_STORAGE: 10000,
  CD_SERVICE: 5500,
  SEI_DEVELOPER_TRACKED: 750,
  IACM_ACTIVE_WORKSPACES: 280,
  PLATFORM_HOSTED_BUILD_MINUTES: 120,
  AST_STO: 115,
  CHAOS_EXPERIMENT: 105,
  AST_SCS: 14,
  EXECUTION_NO_SERVICE: 14,
  AST_SAST: 4,
  CI_ACTIVE_REPOS: 2,
  AST_SCA: 1,
  DB_INSTANCE: 1,
  CHAOS_EXPERIMENT_RUN: 1,
};

function generateDailyData(startDate: Date, endDate: Date): DataRow[] {
  const rows: DataRow[] = [];
  const current = new Date(startDate);

  while (current <= endDate) {
    for (const metricId of METRIC_IDS) {
      const baseValue = BASE_VALUES[metricId];
      // Add some variance (±20%)
      const variance = 1 + (Math.random() - 0.5) * 0.4;
      const value = Math.round(baseValue * variance);

      if (value > 0) {
        rows.push({
          date_trunc_day_event_timestamp: current.toISOString().split('T')[0],
          metric_id: metricId,
          sum_hlu: value,
        });
      }
    }
    current.setDate(current.getDate() + 1);
  }

  return rows;
}

export function getSampleData(): DataRow[] {
  const endDate = new Date('2026-02-03');
  const startDate = new Date('2026-01-05');
  return generateDailyData(startDate, endDate);
}

export function getAvailableColumns(): ColumnInfo[] {
  return [
    { name: 'date_trunc_day_event_timestamp', type: 'timestamp' },
    { name: 'metric_id', type: 'string' },
    { name: 'sum_hlu', type: 'number' },
  ];
}

export function getAvailableEvents(): string[] {
  return [
    'licensing:billing_hlu_consumption_ledger',
    'licensing:feature_usage',
    'platform:deployment_events',
    'platform:build_events',
  ];
}

export function getAvailableFields(): string[] {
  return [
    'event_timestamp',
    'metric_id',
    'hlu',
    'account_id',
    'org_id',
    'module',
  ];
}

export function getAggregationFunctions(): string[] {
  return ['sum', 'count', 'avg', 'min', 'max', 'round'];
}

export function getDateTruncOptions(): string[] {
  return ['minute', 'hour', 'day', 'week', 'month', 'quarter', 'year'];
}
