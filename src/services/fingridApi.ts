export type TimeseriesDataPoint = {
  datasetId?: number;
  startTime?: string;
  endTime?: string;
  value?: number;
};

export type TimeseriesRowPerPeriod = {
  startTime?: string;
  endTime?: string;
  [datasetName: string]: string | number | undefined;
};

export type TimeseriesResponse = {
  data: TimeseriesDataPoint[];
  pagination?: {
    total?: number;
    lastPage?: number;
    prevPage?: number | null;
    nextPage?: number | null;
    perPage?: number;
    currentPage?: number;
    from?: number;
    to?: number;
  };
};

export type TimeseriesPivotResponse = {
  data: TimeseriesRowPerPeriod[];
  pagination?: {
    total?: number;
    lastPage?: number;
    prevPage?: number | null;
    nextPage?: number | null;
    perPage?: number;
    currentPage?: number;
    from?: number;
    to?: number;
  };
};

function convertPivotToStandard(
  pivotData: TimeseriesRowPerPeriod[],
  datasetIds: string
): TimeseriesDataPoint[] {
  const result: TimeseriesDataPoint[] = [];
  const ids = datasetIds.split(',').map((id) => parseInt(id.trim(), 10));

  pivotData.forEach((row) => {
    const { startTime, endTime, ...rest } = row;
    Object.entries(rest).forEach(([key, value]) => {
      if (typeof value === 'number') {
        result.push({
          startTime,
          endTime,
          value,
          datasetId: ids[0],
        });
      }
    });
  });

  return result;
}

type FetchParams = {
  datasets: string;
  startTime?: string;
  endTime?: string;
  format?: 'json' | 'csv' | 'xml';
  oneRowPerTimePeriod?: boolean;
  page?: number;
  pageSize?: number;
  locale?: 'en' | 'fi';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export async function fetchTimeseriesData({
  datasets,
  startTime,
  endTime,
  format,
  oneRowPerTimePeriod,
  page,
  pageSize,
  locale,
  sortBy,
  sortOrder,
}: FetchParams): Promise<TimeseriesResponse | TimeseriesPivotResponse> {
  const baseUrl = process.env.REACT_APP_API_BASE ?? '/api';
  const url = new URL(`${baseUrl}/data`, window.location.origin);
  
  url.searchParams.set('datasets', datasets);
  
  if (startTime) {
    url.searchParams.set('startTime', startTime);
  }
  if (endTime) {
    url.searchParams.set('endTime', endTime);
  }
  if (format) {
    url.searchParams.set('format', format);
  }
  if (oneRowPerTimePeriod !== undefined) {
    url.searchParams.set('oneRowPerTimePeriod', String(oneRowPerTimePeriod));
  }
  if (page !== undefined) {
    url.searchParams.set('page', String(page));
  }
  if (pageSize !== undefined) {
    url.searchParams.set('pageSize', String(pageSize));
  }
  if (locale) {
    url.searchParams.set('locale', locale);
  }
  if (sortBy) {
    url.searchParams.set('sortBy', sortBy);
  }
  if (sortOrder) {
    url.searchParams.set('sortOrder', sortOrder);
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    const message = `Fingrid API error: ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  const json = await response.json();

  if (oneRowPerTimePeriod) {
    return json as TimeseriesPivotResponse;
  }

  return json as TimeseriesResponse;
}
