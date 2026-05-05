import React from 'react';

type ChartPoint = {
  timestamp: string;
  value: number;
  datasetId?: number;
};

type LineChartProps = {
  points: ChartPoint[];
  unit: string;
  datasetInfo?: string;
};

const CHART_HEIGHT = 280;
const CHART_WIDTH = 1000;
const PADDING_TOP = 20;
const PADDING_RIGHT = 190;
const PADDING_BOTTOM = 36;
const PADDING_LEFT = 72;

const DATASET_META: Record<number, { label: string; color: string }> = {
  245: { label: 'Wind power (245)', color: '#38bdf8' },
  247: { label: 'Nuclear power (247)', color: '#fb923c' },
};

const FALLBACK_COLORS = ['#a78bfa', '#34d399', '#f472b6', '#facc15'];

function formatFinnishDate(isoString: string) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

function buildSeriesPath(
  seriesPoints: { timestamp: string; value: number }[],
  minTime: number,
  timeRange: number,
  minVal: number,
  safeRange: number,
): string {
  const plotWidth = CHART_WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  return seriesPoints
    .map((point, index) => {
      const t = new Date(point.timestamp).getTime();
      const x = PADDING_LEFT + ((t - minTime) / timeRange) * plotWidth;
      const y = PADDING_TOP + plotHeight - ((point.value - minVal) / safeRange) * plotHeight;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(' ');
}

export default function LineChart({ points, unit, datasetInfo }: LineChartProps) {
  if (points.length < 2) {
    return (
      <div className="chart-empty">
        Add a longer time range to see the line chart.
      </div>
    );
  }

  // Group points by datasetId
  const seriesMap = new Map<string, { timestamp: string; value: number }[]>();
  for (const p of points) {
    const key = String(p.datasetId ?? 'unknown');
    if (!seriesMap.has(key)) seriesMap.set(key, []);
    seriesMap.get(key)!.push({ timestamp: p.timestamp, value: p.value });
  }

  const allValues = points.map((p) => p.value);
  const allTimes = points.map((p) => new Date(p.timestamp).getTime()).filter((t) => !Number.isNaN(t));
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const minTime = Math.min(...allTimes);
  const maxTime = Math.max(...allTimes);
  const safeRange = Math.max(maxVal - minVal, 1);
  const timeRange = Math.max(maxTime - minTime, 1);

  const avg = allValues.reduce((s, v) => s + v, 0) / allValues.length;
  const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const avgY = PADDING_TOP + plotHeight - ((avg - minVal) / safeRange) * plotHeight;

  const yAxisTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    y: PADDING_TOP + plotHeight * (1 - ratio),
    value: minVal + safeRange * ratio,
  }));

  const seriesEntries = Array.from(seriesMap.entries());
  let fallbackIdx = 0;

  const numberFormat = new Intl.NumberFormat('fi-FI', { maximumFractionDigits: 2 });

  const firstTimestamp = points[0]?.timestamp ?? '';
  const lastTimestamp = points[points.length - 1]?.timestamp ?? '';

  return (
    <div className="chart-card">
      <div className="chart-header">
        <div>
          <h3>Trend{datasetInfo ? ` — datasets ${datasetInfo}` : ''}</h3>
          <p>
            {points.length} data points from {formatFinnishDate(firstTimestamp)} to {formatFinnishDate(lastTimestamp)}
          </p>
        </div>
        <div className="chart-bounds">
          <span>Max: {numberFormat.format(maxVal)} {unit}</span>
          <span>Avg: {numberFormat.format(avg)} {unit}</span>
          <span>Min: {numberFormat.format(minVal)} {unit}</span>
        </div>
      </div>
      <svg
        className="chart"
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        role="img"
        aria-label="Line chart showing electricity data trend"
      >
        {/* Y-axis title */}
        <text
          x={12}
          y={CHART_HEIGHT / 2}
          fill="#94a3b8"
          fontSize="11"
          textAnchor="middle"
          transform={`rotate(-90, 12, ${CHART_HEIGHT / 2})`}
        >
          {unit}
        </text>
        {/* Y-axis ticks and grid lines */}
        {yAxisTicks.map(({ y, value }) => (
          <g key={y}>
            <line x1={PADDING_LEFT} y1={y} x2={CHART_WIDTH - PADDING_RIGHT} y2={y} className="chart-grid" />
            <text x={PADDING_LEFT - 6} y={y + 4} fill="#94a3b8" fontSize="10" textAnchor="end">
              {numberFormat.format(value)}
            </text>
          </g>
        ))}
        {/* Overall average line */}
        <line
          x1={PADDING_LEFT} y1={avgY}
          x2={CHART_WIDTH - PADDING_RIGHT} y2={avgY}
          stroke="#4ade80" strokeWidth="1.5" strokeDasharray="5,5" opacity="0.6"
        />
        <text x={CHART_WIDTH - PADDING_RIGHT - 5} y={avgY - 5} fill="#4ade80" fontSize="11" textAnchor="end">
          Overall avg
        </text>
        {/* One line per dataset */}
        {seriesEntries.map(([key, seriesPoints]) => {
          const meta = DATASET_META[Number(key)];
          const color = meta ? meta.color : FALLBACK_COLORS[fallbackIdx++ % FALLBACK_COLORS.length];
          const path = buildSeriesPath(seriesPoints, minTime, timeRange, minVal, safeRange);
          return (
            <path
              key={key}
              d={path}
              stroke={color}
              strokeWidth="2.5"
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          );
        })}
        {/* Legend */}
        <text x={CHART_WIDTH - PADDING_RIGHT + 8} y={PADDING_TOP - 4} fill="#94a3b8" fontSize="10">
          Datasets
        </text>
        {seriesEntries.map(([key], idx) => {
          const meta = DATASET_META[Number(key)];
          const color = meta ? meta.color : FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
          const label = meta ? meta.label : `Dataset ${key}`;
          const legendY = PADDING_TOP + 10 + idx * 24;
          return (
            <g key={`legend-${key}`}>
              <rect x={CHART_WIDTH - PADDING_RIGHT + 8} y={legendY} width={18} height={4} fill={color} rx="2" />
              <text x={CHART_WIDTH - PADDING_RIGHT + 32} y={legendY + 5} fill="#e2e8f0" fontSize="11">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="chart-footer">
        <span>Start: {formatFinnishDate(firstTimestamp)}</span>
        <span>End: {formatFinnishDate(lastTimestamp)}</span>
      </div>
    </div>
  );
}
