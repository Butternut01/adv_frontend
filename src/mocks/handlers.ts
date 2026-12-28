import { delay, http, HttpResponse } from 'msw';
import { FAIL_KEY, local } from '@/shared/lib/storage';
import { departments, history, today, wasteClasses, wasteRecords } from './data';
import { addDays, evaluate, forecast, round } from './model';

interface TaskRow {
  id: string;
  title: string;
  departmentId: string;
  dueDate: string;
  status: 'todo' | 'in_progress' | 'done';
}

/** Demo accounts of the mock API. They protect nothing. */
const users = [
  { id: 'u1', username: 'admin', name: 'Demo Administrator', role: 'admin' },
  { id: 'u2', username: 'manager', name: 'Demo Waste Manager', role: 'manager' },
  { id: 'u3', username: 'head', name: 'Demo Department Head', role: 'head' },
];
const DEMO_PASSWORD = 'demo';
const TASKS_KEY = 'medwaste.mock.tasks';

const seed = (): TaskRow[] => [
  { id: 't1', title: 'Weekly class B pickup', departmentId: 'infectious', dueDate: addDays(today(), 1), status: 'todo' },
  { id: 't2', title: 'Replace sharps containers', departmentId: 'surgery', dueDate: addDays(today(), 2), status: 'in_progress' },
  { id: 't3', title: 'Check container labels', departmentId: 'lab', dueDate: addDays(today(), -1), status: 'done' },
];
let tasks: TaskRow[] = local.get(TASKS_KEY, seed());
const saveTasks = (next: TaskRow[]) => {
  tasks = next;
  local.set(TASKS_KEY, tasks);
};

const fail = (status: number, message: string) => HttpResponse.json({ message }, { status });

/** Latency, simulated outage, token and role checks shared by all protected endpoints. */
async function guard(request: Request, roles?: string[]) {
  await delay(import.meta.env.MODE === 'test' ? 0 : 400);
  if (local.get(FAIL_KEY, false)) return fail(500, 'Simulated server error (500).');
  const token = request.headers.get('Authorization')?.replace('Bearer mock-', '');
  // The role comes from the server's own list, never from what the browser claims.
  const user = users.find((u) => u.id === token);
  if (!user) return fail(401, 'Your session has expired.');
  if (roles && !roles.includes(user.role)) return fail(403, 'Your role does not allow this action.');
  return null;
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export const handlers = [
  http.post('*/api/login', async ({ request }) => {
    const body = (await request.json()) as { username: string; password: string };
    const user = users.find((u) => u.username === body.username);
    if (!user || body.password !== DEMO_PASSWORD) return fail(401, 'Wrong username or password.');
    return HttpResponse.json({ token: `mock-${user.id}`, user });
  }),

  http.get('*/api/users', async ({ request }) => (await guard(request, ['admin'])) ?? HttpResponse.json(users)),

  http.get('*/api/departments', async ({ request }) =>
    (await guard(request)) ?? HttpResponse.json(departments.map(({ id, name }) => ({ id, name })))),

  http.get('*/api/summary', async ({ request }) => {
    const blocked = await guard(request);
    if (blocked) return blocked;
    const all = departments.map((d) => ({ ...d, series: history(d.id) }));
    const total30 = sum(all.flatMap((d) => d.series.slice(-30).map((p) => p.value)));
    const previous30 = sum(all.flatMap((d) => d.series.slice(-60, -30).map((p) => p.value)));
    return HttpResponse.json({
      total30: round(total30),
      changePercent: round((100 * (total30 - previous30)) / previous30),
      forecast7: round(sum(all.flatMap((d) => forecast(d.series, 7).map((p) => p.predicted)))),
      openTasks: tasks.filter((t) => t.status !== 'done').length,
      daily: all[0].series.slice(-30).map((p, i) => ({
        date: p.date,
        total: round(sum(all.map((d) => d.series.slice(-30)[i].value))),
      })),
      byDepartment: all
        .map((d) => ({ name: d.name, total: round(sum(d.series.slice(-30).map((p) => p.value))) }))
        .sort((a, b) => b.total - a.total),
      byClass: wasteClasses.map((c) => ({ name: c.name, total: round(total30 * c.share) })),
    });
  }),

  http.get('*/api/forecasts', async ({ request }) => {
    const blocked = await guard(request);
    if (blocked) return blocked;
    const params = new URL(request.url).searchParams;
    const department = departments.find((d) => d.id === params.get('departmentId'));
    const horizon = Number(params.get('horizon'));
    if (!department) return fail(404, 'Department not found.');
    if (![7, 14, 30].includes(horizon)) return fail(400, 'Horizon must be 7, 14 or 30 days.');
    const series = history(department.id);
    return HttpResponse.json({
      departmentId: department.id,
      departmentName: department.name,
      horizon,
      model: 'Trend + weekday baseline (simulated data)',
      metrics: evaluate(series),
      history: series.slice(-45),
      points: forecast(series, horizon),
    });
  }),

  http.get('*/api/records', async ({ request }) => {
    const blocked = await guard(request);
    if (blocked) return blocked;
    const params = new URL(request.url).searchParams;
    const search = params.get('search')?.trim().toLowerCase();
    const departmentId = params.get('departmentId');
    const wasteClass = params.get('wasteClass');
    return HttpResponse.json(
      wasteRecords().filter(
        (r) =>
          (!departmentId || r.departmentId === departmentId) &&
          (!wasteClass || r.wasteClass === wasteClass) &&
          (!search || `${r.id} ${r.departmentName} ${r.operator} ${r.status}`.toLowerCase().includes(search)),
      ),
    );
  }),

  http.get('*/api/records/:id', async ({ request, params }) => {
    const blocked = await guard(request);
    if (blocked) return blocked;
    const record = wasteRecords().find((r) => r.id === params.id);
    return record ? HttpResponse.json(record) : fail(404, 'Record not found.');
  }),

  http.get('*/api/tasks', async ({ request }) => (await guard(request)) ?? HttpResponse.json(tasks)),

  http.post('*/api/tasks', async ({ request }) => {
    const blocked = await guard(request);
    if (blocked) return blocked;
    const body = (await request.json()) as Pick<TaskRow, 'title' | 'departmentId' | 'dueDate'>;
    if (!body.title?.trim()) return fail(400, 'Title is required.');
    const task: TaskRow = { ...body, id: crypto.randomUUID(), status: 'todo' };
    saveTasks([task, ...tasks]);
    return HttpResponse.json(task, { status: 201 });
  }),

  http.patch('*/api/tasks/:id', async ({ request, params }) => {
    const blocked = await guard(request);
    if (blocked) return blocked;
    const { status } = (await request.json()) as Pick<TaskRow, 'status'>;
    const task = tasks.find((t) => t.id === params.id);
    if (!task) return fail(404, 'Task not found.');
    const updated = { ...task, status };
    saveTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
    return HttpResponse.json(updated);
  }),
];
