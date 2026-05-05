import React from 'react';

type StatsPanelProps = {
  values: number[];
  unit: string;
};

const numberFormat = new Intl.NumberFormat('fi-FI', {
  maximumFractionDigits: 2,
});

export default function StatsPanel({ values, unit }: StatsPanelProps) {
  if (values.length === 0) {
    return (
      <>
        <h3 style={{ margin: '0 0 12px 0' }}>Summary statistics</h3>
        <div className="stats-grid">
          <div className="stat-card">No data loaded yet.</div>
        </div>
      </>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((sum, value) => sum + value, 0) / values.length;

  return (
    <>
      <h3 style={{ margin: '0 0 12px 0' }}>Summary statistics</h3>
      <div className="stats-grid">
      <div className="stat-card">
        <span className="stat-label">Average</span>
        <span className="stat-value">{numberFormat.format(avg)}</span>
        <span className="stat-unit">{unit}</span>
      </div>
      <div className="stat-card">
        <span className="stat-label">Maximum</span>
        <span className="stat-value">{numberFormat.format(max)}</span>
        <span className="stat-unit">{unit}</span>
      </div>
      <div className="stat-card">
        <span className="stat-label">Minimum</span>
        <span className="stat-value">{numberFormat.format(min)}</span>
        <span className="stat-unit">{unit}</span>
      </div>
      <div className="stat-card">
        <span className="stat-label">Samples</span>
        <span className="stat-value">{values.length}</span>
        <span className="stat-unit">points</span>
      </div>
    </div>
    </>
  );
}
