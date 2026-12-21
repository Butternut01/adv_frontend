import type { ListenerMiddlewareInstance, ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { taskRequestCompleted, taskRequested, taskRequestFailed } from '@/shared/events';
import { tasksApi } from './tasksApi';

/** Creates a task when any feature asks for one, then reports the outcome as an event. */
export function registerTaskListeners({ startListening }: ListenerMiddlewareInstance) {
  startListening({
    actionCreator: taskRequested,
    effect: async ({ payload: { sourceId, ...task } }, api) => {
      const dispatch = api.dispatch as ThunkDispatch<unknown, unknown, UnknownAction>;
      const result = await dispatch(tasksApi.endpoints.createTask.initiate(task));
      dispatch(result.error ? taskRequestFailed({ sourceId }) : taskRequestCompleted({ sourceId }));
    },
  });
}
