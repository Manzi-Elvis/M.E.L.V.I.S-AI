import Panel from './Panel';

export default function BrandPanel() {
  return (
    <Panel className="px-6 py-4">
      <h1
        className="font-orbitron text-3xl font-bold tracking-[0.15em] text-cyan-300"
        style={{ textShadow: '0 0 12px rgba(34,211,238,0.6)' }}
      >
        MELVIS AI
      </h1>
      <p className="font-rajdhani mt-1 text-xs tracking-[0.3em] text-cyan-400/70">
        YOUR INTELLIGENT ASSISTANT
      </p>
    </Panel>
  );
}