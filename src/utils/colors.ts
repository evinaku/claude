// Color palette for chart series - matches the style in the screenshot
const CHART_COLORS = [
  '#4285F4', // blue
  '#9C27B0', // purple
  '#E91E63', // pink
  '#4CAF50', // green
  '#2196F3', // light blue
  '#FF9800', // orange
  '#00BCD4', // cyan
  '#F44336', // red
  '#8BC34A', // light green
  '#FF5722', // deep orange
  '#673AB7', // deep purple
  '#009688', // teal
  '#FFC107', // amber
  '#795548', // brown
  '#607D8B', // blue grey
  '#3F51B5', // indigo
];

export function getSeriesColor(index: number): string {
  return CHART_COLORS[index % CHART_COLORS.length];
}

export function getSeriesColorMap(keys: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  keys.forEach((key, i) => {
    map[key] = getSeriesColor(i);
  });
  return map;
}
