import { baseApi } from '@/shared/api/baseApi';
import { forecastReceived } from '@/shared/events';

export const HORIZONS = [7, 14, 30] as const;
export type Horizon = (typeof HORIZONS)[number];

export interface ForecastPoint { date: string; predicted: number; lower: number; upper: number }

export interface Forecast {
  departmentId: string;
  departmentName: string;
  horizon: Horizon;
  model: string;
  metrics: { mae: number; rmse: number; mape: number };
  history: { date: string; value: number }[];
  points: ForecastPoint[];
}

export const forecastsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getForecast: build.query<Forecast, { departmentId: string; horizon: Horizon }>({
      query: (params) => ({ url: '/forecasts', params }),
      // Publishes a domain event, so other features can react without importing this one.
      onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            forecastReceived({
              departmentId: data.departmentId,
              departmentName: data.departmentName,
              horizon: data.horizon,
              points: data.points.map(({ date, predicted }) => ({ date, predicted })),
            }),
          );
        } catch {
          // The error is already in the query state and is shown by the UI.
        }
      },
    }),
  }),
});

export const { useGetForecastQuery } = forecastsApi;
