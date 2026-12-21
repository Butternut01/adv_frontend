export const API_URL: string = import.meta.env.VITE_API_URL ?? '/api';

/** With no real backend configured, the app runs on the MSW mock API. */
export const USE_MOCKS = !import.meta.env.VITE_API_URL;

/** Horizon (days) used to raise threshold alerts, whatever the user is viewing. */
export const ALERT_HORIZON = 14;
