import { CheckIcon, TrendUpIcon } from '@/components/icons';
import { buildSparkline } from './sparkline';
import styles from './ProductPreview.module.css';

const SERIES = [31, 36, 34, 42, 39, 47, 45, 53, 50, 58, 56, 64, 62, 71];
const CHART = { width: 320, height: 88 };

const STATS = [
  { label: 'Pedidos', value: '18,4 mil' },
  { label: 'SLA', value: '99,1%' },
  { label: 'Alertas', value: '3' },
];

const TEAM = ['AM', 'RS', 'JL'];

/** Composição ilustrativa do produto (decorativa, oculta de leitores de tela). */
export function ProductPreview() {
  const { line, area, last } = buildSparkline(SERIES, CHART.width, CHART.height);

  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>Eficiência operacional</span>
          <span className={styles.chip}>30 dias</span>
        </div>

        <div className={styles.metric}>
          <span className={styles.value}>94,2%</span>
          <span className={styles.delta}>
            <TrendUpIcon size={14} strokeWidth={2.25} />
            12,4%
          </span>
        </div>

        <div className={styles.chartWrap}>
        <svg
          className={styles.chart}
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          fill="none"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="kairo-preview-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c8f169" stopOpacity="0.32" />
              <stop offset="1" stopColor="#c8f169" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1="0"
              x2={CHART.width}
              y1={CHART.height * ratio}
              y2={CHART.height * ratio}
              className={styles.gridLine}
            />
          ))}
          <path d={area} fill="url(#kairo-preview-area)" className={styles.area} />
          <path d={line} className={styles.line} pathLength={1} vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          className={styles.dot}
          style={{
            left: `${(last[0] / CHART.width) * 100}%`,
            top: `${(last[1] / CHART.height) * 100}%`,
          }}
        />
        </div>

        <dl className={styles.stats}>
          {STATS.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={styles.toast}>
        <span className={styles.toastIcon}>
          <CheckIcon size={14} strokeWidth={2.5} />
        </span>
        <span className={styles.toastText}>
          <strong>Desvio corrigido automaticamente</strong>
          <span>CD Guarulhos · há 2 min</span>
        </span>
      </div>

      <div className={styles.presence}>
        <span className={styles.avatars}>
          {TEAM.map((initials) => (
            <span key={initials} className={styles.avatar}>
              {initials}
            </span>
          ))}
        </span>
        <span className={styles.presenceText}>
          <span className={styles.liveDot} />
          12 online
        </span>
      </div>
    </div>
  );
}
