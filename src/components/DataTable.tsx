import React, { useMemo } from 'react';
import { DataRow } from '../types';
import './DataTable.css';

interface DataTableProps {
  data: DataRow[];
  columns: string[];
}

function formatColumnHeader(col: string): string {
  return col
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function formatCellValue(value: string | number, colName: string): string {
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  // Format timestamps
  if (colName.includes('timestamp') || colName.includes('date')) {
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    }
  }
  return String(value);
}

export const DataTable: React.FC<DataTableProps> = ({ data, columns }) => {
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      // Sort by first timestamp column descending, then by last numeric column descending
      const tsCol = columns.find(
        (c) => c.includes('timestamp') || c.includes('date')
      );
      if (tsCol) {
        const cmp = String(b[tsCol]).localeCompare(String(a[tsCol]));
        if (cmp !== 0) return cmp;
      }
      const numCol = columns.find(
        (c) => typeof data[0]?.[c] === 'number'
      );
      if (numCol) {
        return (Number(b[numCol]) || 0) - (Number(a[numCol]) || 0);
      }
      return 0;
    });
  }, [data, columns]);

  if (data.length === 0) {
    return (
      <div className="data-table-empty">
        <p>No data available.</p>
      </div>
    );
  }

  return (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{formatColumnHeader(col)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.map((row, i) => (
            <tr key={i}>
              {columns.map((col) => (
                <td key={col}>{formatCellValue(row[col], col)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
