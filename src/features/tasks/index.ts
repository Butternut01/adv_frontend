import { lazy } from 'react';

export { registerTaskListeners } from './listeners';
export const TasksPage = lazy(() => import('./TasksPage').then((m) => ({ default: m.TasksPage })));
