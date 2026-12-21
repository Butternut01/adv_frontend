import { useState, type FormEvent } from 'react';
import type { Department } from '@/shared/api/types';
import type { NewTask } from './tasksApi';

interface Props {
  departments: Department[];
  isSaving: boolean;
  /** Resolves to true when the task was saved. */
  onSubmit: (task: NewTask) => Promise<boolean>;
}

export function TaskForm({ departments, isSaving, onSubmit }: Props) {
  const [title, setTitle] = useState('');
  const [departmentId, setDepartmentId] = useState(departments[0].id);
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await onSubmit({ title: title.trim(), departmentId, dueDate })) setTitle('');
  };

  return (
    <form className="filters" onSubmit={submit}>
      <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} pattern=".*\S.*" placeholder="e.g. Extra pickup" required /></label>
      <label>Department
        <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>
      <label>Due date<input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required /></label>
      <button className="primary" disabled={isSaving}>{isSaving ? 'Saving…' : 'Add task'}</button>
    </form>
  );
}
