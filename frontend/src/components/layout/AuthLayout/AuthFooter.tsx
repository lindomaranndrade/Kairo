import { brand } from '@/config/brand';
import styles from './AuthFooter.module.css';

interface FooterLink {
  label: string;
  href: string;
  status?: boolean;
}

const CANDIDATES: Array<{ label: string; href?: string; status?: boolean }> = [
  { label: 'Privacidade', href: brand.links.privacy },
  { label: 'Termos', href: brand.links.terms },
  { label: 'Status', href: brand.links.status, status: true },
];

// Só exibe links com página configurada.
const LINKS = CANDIDATES.filter((link): link is FooterLink => Boolean(link.href));

export function AuthFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>
        © {year} {brand.legalName}
      </p>
      {LINKS.length > 0 && (
        <nav aria-label="Links institucionais">
          <ul className={styles.links}>
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={styles.link}>
                  {link.status && <span className={styles.statusDot} aria-hidden="true" />}
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </footer>
  );
}
