/**
 * Endereços institucionais. Preencha cada um quando a página existir:
 * links sem endereço não são exibidos, evitando navegação para páginas inexistentes.
 */
export interface BrandLinks {
  home: string;
  help?: string;
  forgotPassword?: string;
  privacy?: string;
  terms?: string;
  status?: string;
}

const links: BrandLinks = {
  home: '/',
};

/** Identidade e links institucionais centralizados. */
export const brand = {
  name: 'Kairo',
  legalName: 'Kairo Labs Ltda.',
  tagline: 'Inteligência operacional',
  links,
} as const;
