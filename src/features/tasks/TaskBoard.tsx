import type { Department } from '@/shared/api/types';
import { shortDate } from '@/shared/lib/format';
import type { Task, TaskStatus } from './tasksApi';

const columns: { status: TaskStatus; title: string }[] = [
  { status: 'todo', title: 'To do' },
  { status: 'in_progress', title: 'In progress' },
  { status: 'done', title: 'Done' },
];

interface Props {
  tasks: Task[];
  departments: Department[];
  onStatusChange: (id: string, status: TaskStatus) => void;
}

export function TaskBoard({ tasks, departments, onStatusChange }: Props) {
  const nameOf = (id: string) => departments.find((d) => d.id === id)?.name ?? id;
  return (
    <div className="board">
      {columns.map(({ status, title }) => {
        const items = tasks.filter((t) => t.status === status);
        return (
          <section key={status} className="card">
            <h2>{title} ({items.length})</h2>
            {items.length === 0 && <p className="muted">No tasks</p>}
            {items.map((task) => (
              <article key={task.id} className="task">
                <strong>{task.title}</strong>
                <span className="muted">{nameOf(task.departmentId)} · due {shortDate(task.dueDate)}</span>
                <select aria-label={`Status of ${task.title}`} value={task.status} onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}>
                  {columns.map((c) => <option key={c.status} value={c.status}>{c.title}</option>)}
                </select>
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}
