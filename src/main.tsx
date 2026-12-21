import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { App } from '@/app/App';
import { createStore } from '@/app/store';
import { USE_MOCKS } from '@/shared/config';
import '@/app/styles.css';

async function start() {
  if (USE_MOCKS) {
    const { worker } = await import('@/mocks/browser');
    await worker.start({ onUnhandledFrame: 'bypass' });
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Provider store={createStore()}>
        <App />
      </Provider>
    </StrictMode>,
  );
}

void start();
