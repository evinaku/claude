export interface QueryConfig {
  event: string;
  filters: FilterCondition[];
  groupBy: GroupByClause[];
  select: SelectClause[];
  having: HavingClause | null;
  orderBy: OrderByClause[];
  limit: number;
}

export interface FilterCondition {
  field: string;
  operator: '>=' | '<=' | '=' | '!=' | '>' | '<' | 'in' | 'not_in';
  value: string;
}

export interface GroupByClause {
  expression: string;
  label: string;
}

export interface SelectClause {
  expression: string;
  alias: string;
}

export interface HavingClause {
  expression: string;
}

export interface OrderByClause {
  expression: string;
  direction: 'asc' | 'desc';
}

export interface ChartConfig {
  xAxis: string;
  yAxisLeft: string;
  yAxisRight: string | null;
  yColumns: string | null;
  splitBy: string | null;
  limit: number;
  chartType: ChartType;
}

export type ChartType =
  | 'table'
  | 'number'
  | 'donut'
  | 'bar'
  | 'horizontal-bar'
  | 'line'
  | 'area'
  | 'stacked-area';

export type ViewMode = 'builder' | 'code';

export type VisualizationType =
  | 'table'
  | 'number'
  | 'donut'
  | 'bar'
  | 'horizontal-bar'
  | 'line'
  | 'area'
  | 'stacked-area'
  | 'stacked-bar';

export interface DataRow {
  [key: string]: string | number;
}

export interface TimeRange {
  label: string;
  value: string;
  days: number;
}

export interface ColumnInfo {
  name: string;
  type: 'timestamp' | 'string' | 'number';
}
