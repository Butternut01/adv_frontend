# MedWaste Forecast

Modular web application for monitoring and forecasting medical waste generation by hospital department.
It is the presentation layer for the dissertation topic *"Development of a machine learning model for
forecasting the volumes of medical waste generation by departments of a medical organization based on time series"*.

> All data, forecasts and error metrics are **simulated**. The mock API uses a simple trend + weekday baseline,
> not the dissertation model.

## Run

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Open the address shown in the terminal. Accounts: `admin`, `manager`, `head`; password: `demo`.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Type check and production build |
| `npm run lint` | Lint, including architecture boundaries |
| `npm test` | Unit and integration tests |
| `npm run build:study` | All variants for the [performance study](docs/PERFORMANCE.md) |

## Stack

React, TypeScript, Vite, Redux Toolkit with RTK Query, React Router, Recharts, react-window, MSW, Vitest.

## Connect a real backend

Create `.env` with `VITE_API_URL=https://your-server/api` and restart. The mock API is then not started.
The server must implement the endpoints listed in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and allow CORS.

## Demo path

1. Sign in as `manager` and open the dashboard.
2. Open **Notifications** and create a task from the Surgery alert.
3. Open **Tasks**: the new task is there. The dashboard counter has also changed.
4. Open **Forecasts**, tick **Simulate API errors** and change the horizon to see the error state. Untick it and press **Try again**.
5. Lower a limit in **Settings** to raise a new alert.
6. Open **Records**, search for `surgery`, choose a class and open a record. Refresh: the filters and the record stay.
7. Open `/users` as `manager`: access is denied. Sign in as `admin` to see the page.

Routes and permissions: [docs/ROUTING_AND_ROLES.md](docs/ROUTING_AND_ROLES.md).
