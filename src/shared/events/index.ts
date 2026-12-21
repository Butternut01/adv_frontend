import { createAction } from '@reduxjs/toolkit';

/**
 * Domain events: the only channel through which features talk to each other.
 * The publisher does not know who listens; the subscriber does not know who published.
 */
export interface ForecastReceived {
  departmentId: string;
  departmentName: string;
  horizon: number;
  points: { date: string; predicted: number }[];
}

export interface TaskRequested {
  sourceId: string;
  departmentId: string;
  dueDate: string;
  title: string;
}

export const forecastReceived = createAction<ForecastReceived>('events/forecastReceived');
export const taskRequested = createAction<TaskRequested>('events/taskRequested');
export const taskRequestCompleted = createAction<{ sourceId: string }>('events/taskRequestCompleted');
export const taskRequestFailed = createAction<{ sourceId: string }>('events/taskRequestFailed');
export const sessionExpired = createAction('events/sessionExpired');
