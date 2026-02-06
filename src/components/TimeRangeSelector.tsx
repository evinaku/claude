import React from 'react';
import './TimeRangeSelector.css';

interface TimeRangeSelectorProps {
  selected: string;
  onChange: (value: string) => void;
}

const TIME_RANGES = [
  { label: '1W', value: '1w' },
  { label: '1M', value: '1m' },
  { label: '3M', value: '3m' },
  { label: '6M', value: '6m' },
  { label: '12M', value: '12m' },
];

export const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
  selected,
  onChange,
}) => {
  return (
    <div className="time-range-selector">
      {TIME_RANGES.map((range) => (
        <button
          key={range.value}
          className={`time-range-btn ${
            selected === range.value ? 'time-range-btn-active' : ''
          }`}
          onClick={() => onChange(range.value)}
        >
          {range.label}
        </button>
      ))}
      <button className="time-range-btn time-range-calendar">
        &#128197;
      </button>
    </div>
  );
};
