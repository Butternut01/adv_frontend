import { useGetDepartmentsQuery } from '@/shared/api/baseApi';
import { errorMessage } from '@/shared/api/errorMessage';
import { AsyncView, Card } from '@/shared/ui';
import { TaskBoard } from './TaskBoard';
import { TaskForm } from './TaskForm';
import { useCreateTaskMutation, useGetTasksQuery, useUpdateTaskStatusMutation } from './tasksApi';

export function TasksPage() {
  const departments = useGetDepartmentsQuery();
  const tasks = useGetTasksQuery();
  const [createTask, creation] = useCreateTaskMutation();
  const [updateStatus, update] = useUpdateTaskStatusMutation();
  const saveError = creation.error ?? update.error;

  return (
    <>
      <h1>Collection tasks</h1>
      <AsyncView query={departments}>
        {(departmentList) => (
          <div className="stack">
            <Card title="New task">
              <TaskForm
                departments={departmentList}
                isSaving={creation.isLoading}
                onSubmit={async (task) => !(await createTask(task)).error}
              />
              {saveError && <p className="error-text" role="alert">Not saved: {errorMessage(saveError)}</p>}
            </Card>
            <AsyncView query={tasks}>
              {(taskList) => (
                <TaskBoard tasks={taskList} departments={departmentList} onStatusChange={(id, status) => void updateStatus({ id, status })} />
              )}
            </AsyncView>
          </div>
        )}
      </AsyncView>
    </>
  );
}
