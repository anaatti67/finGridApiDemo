import React from 'react';
import { TimeseriesDataPoint } from '../services/fingridApi';

type DataTableProps = {
  points: TimeseriesDataPoint[];
  unit: string;
};

const numberFormat = new Intl.NumberFormat('fi-FI', {
  maximumFractionDigits: 2,
});

function formatFinnishDate(isoString: string | undefined) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

export default function DataTable({ points, unit }: DataTableProps) {
  if (points.length === 0) {
    return (
      <div className="table-empty">Load data to see the latest points.</div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-header">
        <div>
          <h3>Latest values</h3>
          <p style={{ fontSize: '0.9em', color: '#94a3b8', margin: '4px 0 0 0' }}>
            Most recent data points ordered by timestamp (newest first) &mdash; dataset 245: wind power, dataset 247: nuclear power
          </p>
        </div>
        <span>Showing {Math.min(points.length, 20)} of {points.length} points</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Dataset ID</th>
              <th>Start time</th>
              <th>End time</th>
              <th className="value-col">Value ({unit})</th>
            </tr>
          </thead>
          <tbody>
            {points.slice(0, 20).map((point, idx) => (
              <tr key={`${point.datasetId ?? ''}-${point.startTime ?? ''}-${idx}`}>
                <td>{point.datasetId ?? '-'}</td>
                <td>{formatFinnishDate(point.startTime)}</td>
                <td>{formatFinnishDate(point.endTime)}</td>
                <td className="value-col">
                  {point.value !== undefined
                    ? numberFormat.format(point.value)
                    : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
