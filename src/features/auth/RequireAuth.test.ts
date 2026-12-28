import { configureStore } from '@reduxjs/toolkit';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { authReducer } from './authSlice';
import { canOpen, type RestrictedModule } from './permissions';
import { RequireAuth } from './RequireAuth';
import type { Role } from './types';

function open(role: Role | null, module?: RestrictedModule) {
  const session = role && { token: 't', user: { id: 'u', username: role, name: role, role } };
  const store = configureStore({ reducer: { auth: authReducer }, preloadedState: { auth: { session, signedOut: false } } });
  const page = createElement(RequireAuth, { module, children: 'SECRET PAGE' });
  return renderToStaticMarkup(createElement(Provider, { store, children: createElement(MemoryRouter, null, page) }));
}

it.each<[Role, RestrictedModule, boolean]>([
  ['admin', 'users', true],
  ['manager', 'users', false],
  ['head', 'users', false],
  ['admin', 'settings', true],
  ['manager', 'settings', true],
  ['head', 'settings', false],
])('%s opens %s: %s', (role, module, allowed) => {
  expect(canOpen(role, module)).toBe(allowed);
  const html = open(role, module);
  expect(html.includes('SECRET PAGE')).toBe(allowed);
  expect(html.includes('Access denied')).toBe(!allowed);
});

it('shows a common page to every signed-in role, and nothing to a guest', () => {
  for (const role of ['admin', 'manager', 'head'] as const) expect(open(role)).toBe('SECRET PAGE');
  expect(open(null)).toBe('');
  expect(open(null, 'users')).toBe('');
});
