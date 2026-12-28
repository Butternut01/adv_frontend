import type { Role } from './types';

/**
 * The one place that says who may open a restricted module. The menu and the route guard both read it.
 * Modules that are not listed are open to every signed-in user.
 */
const ALLOWED = {
  settings: ['admin', 'manager'],
  users: ['admin'],
} satisfies Record<string, Role[]>;

export type RestrictedModule = keyof typeof ALLOWED;

export function canOpen(role: Role | undefined, module: RestrictedModule): boolean {
  const allowed: Role[] = ALLOWED[module];
  return role !== undefined && allowed.includes(role);
}
