import { ActivityIcon, LayersIcon, ShieldCheckIcon, SparkleIcon } from '@/components/icons';
import { cx } from '@/lib/cx';
import { stagger } from '@/lib/motion';
import motion from '@/styles/motion.module.css';
import { ProductPreview } from './ProductPreview';
import styles from './BrandPanel.module.css';

const FEATURES = [
  { icon: <ActivityIcon size={16} />, title: 'Tempo real', description: 'Indicadores ao vivo' },
  { icon: <ShieldCheckIcon size={16} />, title: 'Segurança', description: 'SSO, RBAC e auditoria' },
  { icon: <LayersIcon size={16} />, title: 'Integrações', description: 'ERPs, WMS e APIs' },
];

/** Área institucional exibida ao lado do formulário em telas largas. */
export function BrandPanel() {
  return (
    <div className={styles.panel}>
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.glowSecondary} aria-hidden="true" />

      <div className={cx(styles.top, motion.reveal)} style={stagger(1)}>
        <span className={styles.pill}>
          <span className={styles.pillBadge}>
            <SparkleIcon size={11} strokeWidth={0} fill="currentColor" />
            Novo
          </span>
          Previsão de demanda com IA
        </span>
      </div>

      <div className={styles.visual}>
        <ProductPreview />
      </div>

      <div className={styles.copy}>
        <h2 className={cx(styles.headline, motion.reveal)} style={stagger(3)}>
          Cada decisão, <span className={styles.highlight}>no momento certo.</span>
        </h2>
        <p className={cx(styles.lead, motion.reveal)} style={stagger(4)}>
          A Kairo conecta dados, pessoas e processos em uma única plataforma de inteligência
          operacional — para sua equipe antecipar problemas em vez de reagir a eles.
        </p>

        <ul className={cx(styles.features, motion.reveal)} style={stagger(5)}>
          {FEATURES.map((feature) => (
            <li key={feature.title} className={styles.feature}>
              <span className={styles.featureIcon} aria-hidden="true">
                {feature.icon}
              </span>
              <span className={styles.featureText}>
                <strong>{feature.title}</strong>
                <span>{feature.description}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
