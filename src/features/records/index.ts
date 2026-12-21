import { lazy } from 'react';

/** Route-level code splitting: the page is downloaded when it is first opened. */
export const RecordsPage = lazy(() => import('./RecordsPage').then((m) => ({ default: m.RecordsPage })));
