import { Mic } from 'lucide-react';

export default function MicButton({ onClick, listening = false }) {
  return (
    <button
      onClick={onClick}
      className="group relative flex h-24 w-24 shrink-0 items-center justify-center self-end justify-self-end rounded-full border border-cyan-400/40 bg-cyan-950/40 transition hover:bg-cyan-900/50"
      aria-label="Toggle voice input"
    >
      <span
        className={`absolute inset-0 rounded-full border border-cyan-400/30 ${listening ? 'animate-ping' : ''}`}
      />
      <Mic size={28} className="text-cyan-300 transition group-hover:text-cyan-100" />
    </button>
  );
}