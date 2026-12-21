import { baseApi } from '@/shared/api/baseApi';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export interface NewTask { title: string; departmentId: string; dueDate: string }
export interface Task extends NewTask { id: string; status: TaskStatus }

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getTasks: build.query<Task[], void>({ query: () => '/tasks', providesTags: ['Task'] }),
    // 'Summary' is invalidated too: the dashboard refreshes its open-task count.
    createTask: build.mutation<Task, NewTask>({
      query: (body) => ({ url: '/tasks', method: 'POST', body }),
      invalidatesTags: (_, error) => (error ? [] : ['Task', 'Summary']),
    }),
    updateTaskStatus: build.mutation<Task, Pick<Task, 'id' | 'status'>>({
      query: ({ id, status }) => ({ url: `/tasks/${id}`, method: 'PATCH', body: { status } }),
      invalidatesTags: (_, error) => (error ? [] : ['Task', 'Summary']),
    }),
  }),
});

export const { useGetTasksQuery, useCreateTaskMutation, useUpdateTaskStatusMutation } = tasksApi;
