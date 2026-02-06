import React, { useState, useMemo, useCallback } from 'react';
import { QueryConfig, ChartConfig, VisualizationType, DataRow } from '../types';
import { TimeRangeSelector } from './TimeRangeSelector';
import { VisualizationToolbar } from './VisualizationToolbar';
import { StackedColumnChart } from './StackedColumnChart';
import { DataTable } from './DataTable';
import { QueryPanel } from './QueryPanel';
import {
  buildDefaultQueryConfig,
  buildDefaultChartConfig,
} from '../utils/queryBuilder';
import { getSampleData, getAvailableColumns } from '../data/sampleData';
import './Dashboard.css';

export const Dashboard: React.FC = () => {
  const [queryConfig, setQueryConfig] = useState<QueryConfig>(
    buildDefaultQueryConfig
  );
  const [chartConfig, setChartConfig] = useState<ChartConfig>(
    buildDefaultChartConfig
  );
  const [timeRange, setTimeRange] = useState('1m');
  const [vizType, setVizType] = useState<VisualizationType>('bar');

  const data: DataRow[] = useMemo(() => getSampleData(), []);
  const columns = useMemo(
    () => getAvailableColumns().map((c) => c.name),
    []
  );

  const handleApply = useCallback(() => {
    // In a real app, this would re-run the query against the backend
  }, []);

  const handleVizTypeChange = useCallback(
    (type: VisualizationType) => {
      setVizType(type);
      // Map visualization type to chart config type
      if (type === 'bar' || type === 'stacked-bar') {
        setChartConfig((prev) => ({ ...prev, chartType: 'bar' }));
      } else if (type === 'line') {
        setChartConfig((prev) => ({ ...prev, chartType: 'line' }));
      } else if (type === 'area' || type === 'stacked-area') {
        setChartConfig((prev) => ({ ...prev, chartType: 'area' }));
      }
    },
    []
  );

  const renderVisualization = () => {
    if (vizType === 'table') {
      return <DataTable data={data} columns={columns} />;
    }

    return <StackedColumnChart data={data} config={chartConfig} />;
  };

  // Pagination controls
  const [page, setPage] = useState(0);
  const pageSize = 20;
  const pagedData = useMemo(
    () => data.slice(page * pageSize, (page + 1) * pageSize),
    [data, page]
  );
  const totalPages = Math.ceil(data.length / pageSize);

  return (
    <div className="dashboard">
      <div className="dashboard-main">
        <div className="dashboard-toolbar">
          <TimeRangeSelector selected={timeRange} onChange={setTimeRange} />
          <VisualizationToolbar selected={vizType} onChange={handleVizTypeChange} />
        </div>

        <div className="dashboard-viz-area">
          {renderVisualization()}
        </div>

        <div className="dashboard-table-section">
          <div className="dashboard-table-header">
            <div className="dashboard-table-pagination">
              <button
                className="pagination-btn"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                title="First page"
              >
                ⊞
              </button>
              <button
                className="pagination-btn"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                title="Previous page"
              >
                ◁
              </button>
              <button
                className="pagination-btn"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                title="Next page"
              >
                ▷
              </button>
              <button
                className="pagination-btn"
                disabled={page >= totalPages - 1}
                onClick={() => setPage(totalPages - 1)}
                title="Last page"
              >
                ⊟
              </button>
            </div>
          </div>
          <DataTable data={pagedData} columns={columns} />
        </div>
      </div>

      <div className="dashboard-sidebar">
        <QueryPanel
          queryConfig={queryConfig}
          chartConfig={chartConfig}
          columns={columns}
          onQueryChange={setQueryConfig}
          onChartConfigChange={setChartConfig}
          onApply={handleApply}
        />
      </div>
    </div>
  );
};
