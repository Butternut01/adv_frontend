# Architecture

## Diagram

```mermaid
flowchart TD
  subgraph APP["app: composition root"]
    Router["Router and Layout"]
    Store["Redux store and listeners"]
  end
  subgraph FEATURES["features: independent modules"]
    Auth["auth"]
    Dashboard["dashboard"]
    Forecasts["forecasts"]
    Records["records"]
    Tasks["tasks"]
    Notifications["notifications"]
    Users["users"]
  end
  subgraph SHARED["shared"]
    UI["ui: Card, StatTile, AsyncView"]
    Events["events: domain events"]
    Api["api: RTK Query baseApi"]
  end
  Backend["REST API: MSW mock now, ML service later"]
  APP --> FEATURES
  FEATURES --> SHARED
  Api --> Backend
```

## Dependency rule

`app -> features -> shared`. A feature never imports another feature, and `app` uses only a feature's `index.ts`.
ESLint enforces this (`eslint.config.js`).

## Event flow

```mermaid
sequenceDiagram
  participant F as forecasts
  participant E as shared/events
  participant N as notifications
  participant T as tasks
  participant D as dashboard
  F->>E: forecastReceived
  E->>N: peak is compared with the limit
  N->>E: taskRequested (user clicks Create task)
  E->>T: POST /tasks
  T->>E: taskRequestCompleted or taskRequestFailed
  E->>N: alert is closed or shows an error
  T-->>D: Summary cache tag invalidated, data refetched
```

## Project structure

```text
src/
  app/             store, routes, layout, styles
  features/
    auth/          login, profile, route guard, session
    dashboard/     totals and trends
    forecasts/     forecast chart, metrics, background monitoring
    records/       virtualized table of 5,000 records
    tasks/         collection task board
    notifications/ alerts and threshold settings
    users/         accounts and roles, administrators only
  shared/
    api/           base API, shared types, error messages
    config/        environment settings
    events/        contracts between features
    lib/           formatting, storage
    ui/            reusable components
  mocks/           mock API, synthetic data, baseline model
```

## Component responsibilities

| Kind | Example | Responsibility |
|---|---|---|
| Container | `DashboardPage`, `ForecastsPage`, `TasksPage` | Fetches data, holds page state |
| Presenter | `DashboardView`, `ForecastView`, `TaskBoard` | Renders props |
| Data access | `forecastsApi.ts`, `tasksApi.ts` | Endpoints and cache rules |
| Logic | `notificationsSlice.ts`, `listeners.ts` | State changes and side effects |

## REST contract

| Method and path | Purpose |
|---|---|
| `POST /login` | Returns a token and user |
| `GET /users` | Accounts and roles. Administrators only, otherwise 403 |
| `GET /departments` | Department list |
| `GET /summary` | Dashboard totals |
| `GET /forecasts?departmentId=&horizon=` | History, forecast, interval, metrics |
| `GET /records?search=&departmentId=&wasteClass=` | Waste records that match the filters; all filters are optional |
| `GET /records/:id` | One waste record, or 404 |
| `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id` | Collection tasks |
