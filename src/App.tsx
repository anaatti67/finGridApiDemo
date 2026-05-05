import React, { useMemo, useState } from 'react';
import './App.css';
import DataTable from './components/DataTable';
import PivotTable from './components/PivotTable';
import LineChart from './components/LineChart';
import StatsPanel from './components/StatsPanel';
import {
  fetchTimeseriesData,
  TimeseriesDataPoint,
  TimeseriesRowPerPeriod,
} from './services/fingridApi';

const DEFAULT_UNIT = 'MW';
const DEFAULT_DATASETS = '245,247';

function formatDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

function buildTimeRange(startDate: string, endDate: string) {
  return {
    start: `${startDate}T00:00:00Z`,
    end: `${endDate}T23:59:59Z`,
  };
}

function App() {
  const [datasets] = useState(DEFAULT_DATASETS);
  const [unit, setUnit] = useState(DEFAULT_UNIT);
  const [startDate, setStartDate] = useState(formatDateInput(new Date()));
  const [endDate, setEndDate] = useState(formatDateInput(new Date()));
  const [points, setPoints] = useState<TimeseriesDataPoint[]>([]);
  const [pivotData, setPivotData] = useState<TimeseriesRowPerPeriod[]>([]);
  const [oneRowPerTimePeriod, setOneRowPerTimePeriod] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState<number>(0);

  const orderedPoints = useMemo(
    () =>
      [...points].sort((a, b) => {
        const left = a.startTime ? new Date(a.startTime).getTime() : 0;
        const right = b.startTime ? new Date(b.startTime).getTime() : 0;
        return left - right;
      }),
    [points]
  );

  const sortedPoints = useMemo(
    () =>
      [...points].sort((a, b) => {
        const left = a.startTime ? new Date(a.startTime).getTime() : 0;
        const right = b.startTime ? new Date(b.startTime).getTime() : 0;
        return right - left;
      }),
    [points]
  );

  const chartPoints = useMemo(
    () =>
      orderedPoints
        .filter((point) => point.startTime && point.value !== undefined)
        .map((point) => ({
          timestamp: point.startTime ?? '',
          value: point.value ?? 0,
          datasetId: point.datasetId,
        })),
    [orderedPoints]
  );

  const statsValues = useMemo(
    () =>
      orderedPoints
        .map((point) => point.value)
        .filter((value): value is number => value !== undefined),
    [orderedPoints]
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!datasets.trim()) {
      setError('Enter at least one dataset ID (comma-separated).');
      return;
    }

    if (startDate > endDate) {
      setError('Start date must be before the end date.');
      return;
    }

    const { start, end } = buildTimeRange(startDate, endDate);

    setIsLoading(true);
    try {
      const response = await fetchTimeseriesData({
        datasets: datasets.trim(),
        startTime: start,
        endTime: end,
        format: 'json',
        oneRowPerTimePeriod,
        pageSize: 1000,
        locale: 'en',
        sortBy: 'startTime',
        sortOrder: 'asc',
      });
      
      if (oneRowPerTimePeriod) {
        setPivotData(response.data as TimeseriesRowPerPeriod[]);
        setPoints([]);
      } else {
        setPoints(response.data as TimeseriesDataPoint[]);
        setPivotData([]);
      }
      setTotalResults(response.pagination?.total ?? response.data.length);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Fingrid Open Data</p>
          <h1>Electricity Pulse</h1>
          <p className="subtitle">
            Explore Finnish electricity production and consumption data from Fingrid's Open Data API.
          </p>
        </div>
      </header>

      <section className="panel">
        <p style={{ margin: '0 0 12px 0', fontSize: '0.9em', color: '#94a3b8' }}>
          Showing datasets: <strong style={{ color: '#e2e8f0' }}>{datasets}</strong> — wind power (245) and nuclear power (247)
        </p>
        <form className="controls" onSubmit={handleSubmit}>
          <label className="input-group">
            <span>Start date (UTC)</span>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              required
            />
          </label>
          <label className="input-group">
            <span>End date (UTC)</span>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value)}
              required
            />
          </label>
          <label className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={oneRowPerTimePeriod}
              onChange={(event) => setOneRowPerTimePeriod(event.target.checked)}
              style={{ width: 'auto', margin: 0 }}
            />
            <span>One row per time period</span>
          </label>
          <button type="submit" className="primary" disabled={isLoading}>
            {isLoading ? 'Loading...' : 'Load data'}
          </button>
        </form>

        {error && <div className="status error">{error}</div>}
        {!error && points.length === 0 && pivotData.length === 0 && (
          <div className="status">Load data to see metrics and charts.</div>
        )}
        {!error && points.length > 0 && (
          <div className="status">
            Loaded {points.length} points (total: {totalResults})
          </div>
        )}
        {!error && pivotData.length > 0 && (
          <div className="status">
            Loaded {pivotData.length} time periods (total: {totalResults})
          </div>
        )}
      </section>

      <section className="panel">
        <StatsPanel values={statsValues} unit={unit} />
      </section>

      <section className="panel">
        <LineChart points={chartPoints} unit={unit} datasetInfo={datasets} />
      </section>

      <section className="panel">
        {oneRowPerTimePeriod ? (
          <PivotTable rows={pivotData} unit={unit} />
        ) : (
          <DataTable points={sortedPoints} unit={unit} />
        )}
      </section>
    </div>
  );
}

export default App;
