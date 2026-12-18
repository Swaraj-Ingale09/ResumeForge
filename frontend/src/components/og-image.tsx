/**
 * Shared branded card rendered by `next/og`'s ImageResponse for the dynamic
 * Open Graph / Twitter share images (see src/app/opengraph-image.tsx and
 * src/app/twitter-image.tsx). Replaces the old static /og-image.png files.
 *
 * NOTE: This JSX is rendered by satori, not the DOM — only a limited CSS
 * subset is supported (flexbox, gradients, border-radius, opacity).
 */

const MAGENTA = '#e81d6a'
const ELECTRIC_BLUE = '#2f80ff'
const NAVY = '#0b0f1a'

const FEATURES = ['ATS Optimizer', 'AI Cover Letters', 'Job Tracker']

export function OgImage() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 80px',
        backgroundColor: NAVY,
        backgroundImage: `linear-gradient(135deg, ${NAVY} 0%, #141a2e 55%, #1a0f24 100%)`,
        color: '#ffffff',
        position: 'relative',
      }}
    >
      {/* Brand glow accents */}
      <div
        style={{
          position: 'absolute',
          top: -200,
          right: -140,
          width: 560,
          height: 560,
          borderRadius: 9999,
          display: 'flex',
          backgroundImage: `radial-gradient(circle, ${MAGENTA} 0%, transparent 70%)`,
          opacity: 0.35,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -220,
          left: -160,
          width: 600,
          height: 600,
          borderRadius: 9999,
          display: 'flex',
          backgroundImage: `radial-gradient(circle, ${ELECTRIC_BLUE} 0%, transparent 70%)`,
          opacity: 0.25,
        }}
      />

      {/* Wordmark row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        {/* Monogram badge */}
        <div
          style={{
            width: 150,
            height: 150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 38,
            backgroundImage: `linear-gradient(135deg, ${MAGENTA} 0%, ${ELECTRIC_BLUE} 100%)`,
            fontSize: 96,
            fontWeight: 700,
            color: '#ffffff',
          }}
        >
          R
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 96, fontWeight: 700 }}>
            Resume<span style={{ color: MAGENTA }}>Forge</span>
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 10,
              fontSize: 38,
              fontWeight: 400,
              color: '#cbd5e1',
            }}
          >
            AI-Powered Resume Builder &amp; Career Platform
          </div>
        </div>
      </div>

      {/* Feature chips */}
      <div style={{ display: 'flex', gap: 18, marginTop: 64 }}>
        {FEATURES.map((feature) => (
          <div
            key={feature}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '14px 30px',
              borderRadius: 9999,
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              border: `2px solid rgba(255, 255, 255, 0.15)`,
              fontSize: 30,
              fontWeight: 500,
              color: '#e2e8f0',
            }}
          >
            {feature}
          </div>
        ))}
      </div>
    </div>
  )
}
