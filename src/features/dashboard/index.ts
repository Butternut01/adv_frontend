import { lazy } from 'react';

/** Route-level code splitting: the page is downloaded when it is first opened. */
export const DashboardPage = lazy(() => import('./DashboardPage').then((m) => ({ default: m.DashboardPage })));
