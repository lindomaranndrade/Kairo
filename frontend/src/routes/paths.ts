/** Caminhos nomeados da aplicação. Use estas constantes em vez de strings soltas. */
export const ROUTES = {
  login: '/',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
