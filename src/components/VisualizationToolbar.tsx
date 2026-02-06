import React from 'react';
import { VisualizationType } from '../types';
import './VisualizationToolbar.css';

interface VisualizationToolbarProps {
  selected: VisualizationType;
  onChange: (type: VisualizationType) => void;
}

const VIZ_TYPES: { type: VisualizationType; icon: string; label: string }[] = [
  { type: 'table', icon: '⊞', label: 'Table' },
  { type: 'number', icon: '#', label: 'Number' },
  { type: 'donut', icon: '◔', label: 'Donut' },
  { type: 'bar', icon: '▥', label: 'Bar' },
  { type: 'horizontal-bar', icon: '▤', label: 'Horizontal Bar' },
  { type: 'line', icon: '⌇', label: 'Line' },
  { type: 'area', icon: '△', label: 'Area' },
  { type: 'stacked-area', icon: '▧', label: 'Stacked Area' },
];

export const VisualizationToolbar: React.FC<VisualizationToolbarProps> = ({
  selected,
  onChange,
}) => {
  return (
    <div className="viz-toolbar">
      {VIZ_TYPES.map((viz) => (
        <button
          key={viz.type}
          className={`viz-toolbar-btn ${
            selected === viz.type ? 'viz-toolbar-btn-active' : ''
          }`}
          onClick={() => onChange(viz.type)}
          title={viz.label}
        >
          {viz.icon}
        </button>
      ))}
      <button className="viz-toolbar-btn viz-toolbar-settings" title="Settings">
        ⚙
      </button>
    </div>
  );
};
