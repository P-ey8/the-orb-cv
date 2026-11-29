import type { UniverseState } from './types/orb';

const INITIAL_UNIVERSE: UniverseState = 'dark';

export function App() {
  return (
    <main
      data-universe={INITIAL_UNIVERSE}
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        padding: '1.5rem',
      }}
    >
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: '1.125rem',
            fontWeight: 500,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
          }}
        >
          THE ORB
        </h1>
        <p
          style={{
            marginTop: '0.75rem',
            fontSize: '0.875rem',
            color: 'var(--color-dark-muted)',
          }}
        >
          Environnement initialisé — prêt pour la scène WebGL (Phase 1).
        </p>
      </div>
    </main>
  );
}

export default App;
