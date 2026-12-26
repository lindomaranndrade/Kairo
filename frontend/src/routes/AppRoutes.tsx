import type { ReactElement } from 'react';
import { LoginPage } from '@/pages/LoginPage';
import { ROUTES, type RoutePath } from './paths';

type RenderPage = () => ReactElement;

/** Mapa caminho → página. */
const PAGES: Record<RoutePath, RenderPage> = {
  [ROUTES.login]: () => <LoginPage />,
};

/** Página exibida para qualquer caminho não mapeado (comportamento atual: login). */
const renderFallback: RenderPage = () => <LoginPage />;

function isKnownPath(pathname: string): pathname is RoutePath {
  return Object.hasOwn(PAGES, pathname);
}

/**
 * Roteamento mínimo, sem dependências: com uma única tela, uma biblioteca de rotas
 * seria peso desnecessário. Quando houver navegação entre várias páginas
 * (ex.: área autenticada), substitua este componente por React Router, mantendo `ROUTES`.
 */
export function AppRoutes() {
  const { pathname } = window.location;
  return isKnownPath(pathname) ? PAGES[pathname]() : renderFallback();
}
