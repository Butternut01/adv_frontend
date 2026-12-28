import { lazy } from 'react';

export { recordsReducer } from './recordsSlice';

/** Route-level code splitting: the page is downloaded when it is first opened. */
export const RecordsPage = lazy(() => import('./RecordsPage').then((m) => ({ default: m.RecordsPage })));
export const RecordDetailsPage = lazy(() => import('./RecordDetailsPage').then((m) => ({ default: m.RecordDetailsPage })));
