import { OrbCanvas } from './components/OrbCanvas';
import type { UniverseState } from './types/orb';

const INITIAL_UNIVERSE: UniverseState = 'dark';

export function App() {
  return (
    <main className="orb-app" data-universe={INITIAL_UNIVERSE}>
      <OrbCanvas />
    </main>
  );
}

export default App;
