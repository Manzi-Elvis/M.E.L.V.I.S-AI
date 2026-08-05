import Panel from './Panel';

const BAR_COUNT = 32;

export default function OnlineWaveformPanel({ active = true }) {
  return (
    <Panel className="p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="font-orbitron text-sm font-semibold tracking-[0.2em] text-cyan-300">
          {active ? 'ONLINE' : 'OFFLINE'}
        </span>
        <span
          className={`h-2 w-2 rounded-full ${
            active
              ? 'animate-pulse bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]'
              : 'bg-slate-600'
          }`}
        />
      </div>
      <div className="flex h-10 items-end gap-[3px]">
        {Array.from({ length: BAR_COUNT }).map((_, i) => (
          <span
            key={i}
            className={`w-[3px] flex-1 origin-bottom rounded-full ${
              active ? 'animate-melvis-wave bg-cyan-400/70' : 'bg-cyan-900/40'
            }`}
            style={{ animationDelay: `${(i % 8) * 0.08}s` }}
          />
        ))}
      </div>
    </Panel>
  );
}