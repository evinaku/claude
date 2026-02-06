import React from 'react';
import { ChartConfig, ChartType } from '../types';
import './BuilderPanel.css';

interface BuilderPanelProps {
  config: ChartConfig;
  columns: string[];
  onChange: (config: ChartConfig) => void;
}

const CHART_TYPES: { value: ChartType; label: string }[] = [
  { value: 'bar', label: 'Bar / Stacked Column' },
  { value: 'line', label: 'Line' },
  { value: 'area', label: 'Area' },
  { value: 'stacked-area', label: 'Stacked Area' },
];

export const BuilderPanel: React.FC<BuilderPanelProps> = ({
  config,
  columns,
  onChange,
}) => {
  const handleChange = (field: keyof ChartConfig, value: any) => {
    onChange({ ...config, [field]: value });
  };

  return (
    <div className="builder-panel">
      <div className="builder-field">
        <label className="builder-label">Chart Type</label>
        <select
          className="builder-select"
          value={config.chartType}
          onChange={(e) => handleChange('chartType', e.target.value)}
        >
          {CHART_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div className="builder-field">
        <label className="builder-label">X-Axis</label>
        <select
          className="builder-select"
          value={config.xAxis}
          onChange={(e) => handleChange('xAxis', e.target.value)}
        >
          <option value="">Select column</option>
          {columns.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>
      </div>

      <div className="builder-field">
        <label className="builder-label">
          Y-Axis (Left)
          <span className="builder-info" title="The primary Y-axis value column">
            &#9432;
          </span>
        </label>
        <select
          className="builder-select"
          value={config.yAxisLeft}
          onChange={(e) => handleChange('yAxisLeft', e.target.value)}
        >
          <option value="">Select column</option>
          {columns.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>
      </div>

      <div className="builder-field">
        <label className="builder-label">
          Y-Axis (Right)
          <span
            className="builder-info"
            title="Optional secondary Y-axis value column"
          >
            &#9432;
          </span>
        </label>
        <select
          className="builder-select"
          value={config.yAxisRight || ''}
          onChange={(e) =>
            handleChange('yAxisRight', e.target.value || null)
          }
        >
          <option value="">None</option>
          {columns.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>
      </div>

      <div className="builder-field">
        <label className="builder-label">
          Y Columns
          <span
            className="builder-info"
            title="Columns to display on Y-axis (comma-separated, or use Split By)"
          >
            &#9432;
          </span>
        </label>
        <input
          className="builder-input"
          type="text"
          placeholder="None (use Y-Axis Left/Right)"
          value={config.yColumns || ''}
          onChange={(e) =>
            handleChange('yColumns', e.target.value || null)
          }
        />
      </div>

      <div className="builder-field">
        <label className="builder-label">
          Split By
          <span
            className="builder-info"
            title="Column to split data into separate series for stacking"
          >
            &#9432;
          </span>
        </label>
        <select
          className="builder-select"
          value={config.splitBy || ''}
          onChange={(e) =>
            handleChange('splitBy', e.target.value || null)
          }
        >
          <option value="">None (single series)</option>
          {columns.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>
      </div>

      <div className="builder-field">
        <label className="builder-label">Limit</label>
        <input
          className="builder-input"
          type="number"
          min={1}
          max={100}
          value={config.limit}
          onChange={(e) =>
            handleChange('limit', parseInt(e.target.value) || 10)
          }
        />
      </div>
    </div>
  );
};
