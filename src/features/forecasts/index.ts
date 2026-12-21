import { lazy } from 'react';

export { useForecastMonitoring } from './useForecastMonitoring';
/** Route-level code splitting: the page is downloaded when it is first opened. */
export const ForecastsPage = lazy(() => import('./ForecastsPage').then((m) => ({ default: m.ForecastsPage })));
