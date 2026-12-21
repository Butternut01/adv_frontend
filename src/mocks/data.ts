import { addDays, round, type DayValue } from './model';

/** Synthetic data. It does not describe any real medical organization. */
const HISTORY_DAYS = 120;

export const departments = [
  { id: 'surgery', name: 'Surgery', base: 46, trend: 0.07, weekend: 0.6 },
  { id: 'icu', name: 'Intensive care', base: 34, trend: 0.03, weekend: 0.96 },
  { id: 'lab', name: 'Laboratory', base: 27, trend: 0.02, weekend: 0.45 },
  { id: 'infectious', name: 'Infectious diseases', base: 30, trend: 0.05, weekend: 0.92 },
  { id: 'maternity', name: 'Maternity', base: 22, trend: -0.01, weekend: 0.88 },
];

export const wasteClasses = [
  { id: 'A', name: 'Class A: non-hazardous', share: 0.52 },
  { id: 'B', name: 'Class B: infectious', share: 0.33 },
  { id: 'C', name: 'Class C: highly infectious', share: 0.09 },
  { id: 'D', name: 'Class D: toxic', share: 0.06 },
];

/** Small seeded generator (mulberry32), so every run shows the same noise. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const today = () => new Date().toISOString().slice(0, 10);

export function history(departmentId: string): DayValue[] {
  const index = departments.findIndex((d) => d.id === departmentId);
  const dep = departments[index];
  const next = random(index + 1);
  const start = addDays(today(), -HISTORY_DAYS);
  return Array.from({ length: HISTORY_DAYS }, (_, t) => {
    const date = addDays(start, t);
    const isWeekend = [0, 6].includes(new Date(date).getUTCDay());
    const noise = 1 + (next() + next() - 1) * 0.16;
    return { date, value: round((dep.base + dep.trend * t) * (isWeekend ? dep.weekend : 1) * noise) };
  });
}

const RECORD_COUNT = 5000;
const operators = ['A. Demo', 'B. Sample', 'C. Example', 'D. Test', 'E. Placeholder', 'F. Mock'];
const statuses = ['collected', 'stored', 'disposed'];

/** Individual weighings for the records table. */
export function wasteRecords() {
  const next = random(99);
  const pick = <T>(items: T[]) => items[Math.floor(next() * items.length)];
  const end = today();
  return Array.from({ length: RECORD_COUNT }, (_, i) => {
    const department = pick(departments);
    const weight = round(0.5 + next() * 14);
    return {
      id: `WR-${String(i + 1).padStart(5, '0')}`,
      date: addDays(end, -Math.floor(next() * HISTORY_DAYS)),
      departmentId: department.id,
      departmentName: department.name,
      wasteClass: pick(wasteClasses).id,
      weight,
      containers: Math.ceil(weight / 5),
      operator: pick(operators),
      status: pick(statuses),
    };
  });
}
