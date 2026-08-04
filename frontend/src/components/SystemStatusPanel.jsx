import Panel from './Panel';
import StatusBar from './StatusBar';

// Mock values for Phase 1 — real system stats get wired in a later phase.
const MOCK_STATS = [
  { label: 'CPU', value: 23 },
  { label: 'MEMORY', value: 45 },
  { label: 'DISK', value: 62 },
  { label: 'NETWORK', value: 78 },
];

export default function SystemStatusPanel() {
  return (
    <Panel className="p-5">
      <h3 className="font-orbitron mb-4 text-sm font-semibold tracking-[0.2em] text-cyan-300">
        SYSTEM STATUS
      </h3>
      {MOCK_STATS.map((s) => (
        <StatusBar key={s.label} label={s.label} value={s.value} />
      ))}
    </Panel>
  );
}