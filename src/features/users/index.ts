import { lazy } from 'react';

/** Route-level code splitting: the page is downloaded when it is first opened. */
export const UsersPage = lazy(() => import('./UsersPage').then((m) => ({ default: m.UsersPage })));
