import { renderToString } from 'react-dom/server';
import { StrictMode } from 'react';
import App from './App';
import type { AppRoute } from './lib/routerContext';

export function renderRoute(route: AppRoute): string {
  return renderToString(
    <StrictMode>
      <App initialRoute={route} />
    </StrictMode>
  );
}
