export type Role = 'admin' | 'manager' | 'head';
export interface User { id: string; username: string; name: string; role: Role }
export interface Session { token: string; user: User }
export interface Credentials { username: string; password: string }
