import React from 'react';
import { TimeseriesRowPerPeriod } from '../services/fingridApi';

type PivotTableProps = {
  rows: TimeseriesRowPerPeriod[];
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

export default function PivotTable({ rows, unit }: PivotTableProps) {
  if (rows.length === 0) {
    return (
      <div className="table-empty">Load data to see the latest points.</div>
    );
  }

  // Extract dataset column names (excluding startTime and endTime)
  const datasetColumns = rows.length > 0
    ? Object.keys(rows[0]).filter((key) => key !== 'startTime' && key !== 'endTime')
    : [];

  return (
    <div className="table-card">
      <div className="table-header">
        <div>
          <h3>Latest values (pivoted)</h3>
          <p style={{ fontSize: '0.9em', color: '#94a3b8', margin: '4px 0 0 0' }}>
            One row per time period, one column per dataset &mdash; dataset 245: wind power, dataset 247: nuclear power
          </p>
        </div>
        <span>Showing {Math.min(rows.length, 20)} of {rows.length} time periods</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Start time</th>
              <th>End time</th>
              {datasetColumns.map((col) => (
                <th key={col} className="value-col">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 20).map((row, idx) => (
              <tr key={`${row.startTime ?? ''}-${idx}`}>
                <td>{formatFinnishDate(row.startTime)}</td>
                <td>{formatFinnishDate(row.endTime)}</td>
                {datasetColumns.map((col) => {
                  const value = row[col];
                  return (
                    <td key={col} className="value-col">
                      {typeof value === 'number'
                        ? numberFormat.format(value)
                        : '-'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
