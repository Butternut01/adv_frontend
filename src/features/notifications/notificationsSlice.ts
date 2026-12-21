import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { ALERT_HORIZON } from '@/shared/config';
import { forecastReceived, taskRequestCompleted, taskRequested, taskRequestFailed } from '@/shared/events';
import { local } from '@/shared/lib/storage';

export const STORAGE_KEY = 'medwaste.notifications';
export const DEFAULT_THRESHOLD = 50;

type RequestStatus = 'pending' | 'done' | 'failed';
interface Peak { departmentId: string; departmentName: string; date: string; predicted: number }
export interface Alert extends Peak { id: string; threshold: number; request?: RequestStatus }

export interface NotificationsState {
  thresholds: Record<string, number>;
  peaks: Record<string, Peak>;
  requests: Record<string, RequestStatus>;
}

const loadState = (): NotificationsState => {
  const saved = local.get<Partial<NotificationsState>>(STORAGE_KEY, {});
  return { thresholds: saved.thresholds ?? {}, requests: saved.requests ?? {}, peaks: {} };
};

const slice = createSlice({
  name: 'notifications',
  initialState: loadState,
  reducers: {
    thresholdChanged: (state, { payload }: PayloadAction<{ departmentId: string; value: number }>) => {
      state.thresholds[payload.departmentId] = payload.value;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(forecastReceived, (state, { payload }) => {
        if (payload.horizon !== ALERT_HORIZON || payload.points.length === 0) return;
        const peak = payload.points.reduce((a, b) => (b.predicted > a.predicted ? b : a));
        const { departmentId, departmentName } = payload;
        state.peaks[departmentId] = { departmentId, departmentName, ...peak };
      })
      .addCase(taskRequested, (state, { payload }) => {
        state.requests[payload.sourceId] = 'pending';
      })
      .addCase(taskRequestCompleted, (state, { payload }) => {
        state.requests[payload.sourceId] = 'done';
      })
      .addCase(taskRequestFailed, (state, { payload }) => {
        state.requests[payload.sourceId] = 'failed';
      });
  },
  selectors: {
    selectThresholds: (state) => state.thresholds,
    /** Alerts are derived, not stored, so they can never disagree with the thresholds. */
    selectAlerts: createSelector(
      [
        (state: NotificationsState) => state.peaks,
        (state: NotificationsState) => state.thresholds,
        (state: NotificationsState) => state.requests,
      ],
      (peaks, thresholds, requests): Alert[] =>
        Object.values(peaks).flatMap((peak) => {
          const threshold = thresholds[peak.departmentId] ?? DEFAULT_THRESHOLD;
          if (peak.predicted <= threshold) return [];
          const id = `${peak.departmentId}:${peak.date}`;
          return [{ ...peak, id, threshold, request: requests[id] }];
        }),
    ),
  },
});

export const notificationsReducer = slice.reducer;
export const { thresholdChanged } = slice.actions;
export const { selectThresholds, selectAlerts } = slice.selectors;
export const selectOpenAlertCount = createSelector(
  selectAlerts,
  (alerts) => alerts.filter((a) => a.request !== 'done').length,
);
