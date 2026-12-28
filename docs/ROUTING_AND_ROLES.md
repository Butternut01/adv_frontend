# Routing and roles

## Route diagram

```mermaid
flowchart LR
  URL["Browser address"] --> Login["/login"]
  URL --> Guard{"RequireAuth: signed in?"}
  URL --> Other["any other address"] -->|redirect| Dashboard
  Guard -->|no| Login
  Guard -->|yes| Layout["Layout: menu + Outlet"]
  Layout --> Dashboard["/ (dashboard)"]
  Layout --> Forecasts["/forecasts"]
  Layout --> Records["/records?search=&department=&class="]
  Records --> Details["/records/:id"]
  Layout --> Tasks["/tasks"]
  Layout --> Notifications["/notifications"]
  Layout --> Profile["/profile"]
  Layout --> SettingsGuard{"RequireAuth: settings"} -->|admin, manager| Settings["/settings"]
  Layout --> UsersGuard{"RequireAuth: users"} -->|admin| Users["/users"]
  SettingsGuard -->|other roles| Denied["Access denied"]
  UsersGuard -->|other roles| Denied
```

Routes are defined in `src/app/App.tsx`. Every page except `/login` is loaded with `React.lazy`.

## Roles and permissions

| Module | Administrator (`admin`) | Manager (`manager`) | Regular User (`head`) | Checked by |
|---|---|---|---|---|
| Dashboard, Forecasts, Records, Tasks, Notifications | yes | yes | yes | Browser and server: signed in |
| Profile | yes | yes | yes | Browser: signed in |
| Settings | yes | yes | no | Browser only: the limits are stored in the browser |
| Users | yes | no | no | Browser and server: 403 for other roles |

The restricted modules are listed in `src/features/auth/permissions.ts`; the menu and the route guard both read that list.

## Access rules

| Situation | Result |
|---|---|
| Guest opens a protected page | Login page, then back to the requested page |
| Signed-in user with a wrong role | "Access denied"; the address does not change |
| Server answers 401 | The session ends and the login page opens |
| Server answers 403 | The page shows the error and no data |
| User signs out | The next user starts at the dashboard |
