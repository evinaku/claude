import React, { useState } from 'react';
import { QueryConfig, ChartConfig, ViewMode } from '../types';
import { BuilderPanel } from './BuilderPanel';
import { CodePanel } from './CodePanel';
import { generateQueryCode } from '../utils/queryBuilder';
import './QueryPanel.css';

interface QueryPanelProps {
  queryConfig: QueryConfig;
  chartConfig: ChartConfig;
  columns: string[];
  onQueryChange: (config: QueryConfig) => void;
  onChartConfigChange: (config: ChartConfig) => void;
  onApply: () => void;
}

export const QueryPanel: React.FC<QueryPanelProps> = ({
  queryConfig,
  chartConfig,
  columns,
  onQueryChange,
  onChartConfigChange,
  onApply,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('builder');
  const [codeText, setCodeText] = useState(() => generateQueryCode(queryConfig));
  const [appliedCode, setAppliedCode] = useState(codeText);

  const handleCodeApply = () => {
    setAppliedCode(codeText);
    onApply();
  };

  const handleCodeReset = () => {
    setCodeText(appliedCode);
  };

  const isCodeDirty = codeText !== appliedCode;

  return (
    <div className="query-panel">
      <div className="query-panel-tabs">
        <button
          className={`query-tab ${viewMode === 'builder' ? 'query-tab-active' : ''}`}
          onClick={() => setViewMode('builder')}
        >
          Builder
        </button>
        <button
          className={`query-tab ${viewMode === 'code' ? 'query-tab-active' : ''}`}
          onClick={() => {
            setCodeText(generateQueryCode(queryConfig));
            setAppliedCode(generateQueryCode(queryConfig));
            setViewMode('code');
          }}
        >
          Code
        </button>
      </div>
      <div className="query-panel-content">
        {viewMode === 'builder' ? (
          <BuilderPanel
            config={chartConfig}
            columns={columns}
            onChange={onChartConfigChange}
          />
        ) : (
          <CodePanel
            code={codeText}
            onChange={setCodeText}
            onApply={handleCodeApply}
            onReset={handleCodeReset}
            isDirty={isCodeDirty}
          />
        )}
      </div>
    </div>
  );
};
