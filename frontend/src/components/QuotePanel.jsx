export default function QuotePanel({ text }) {
  return (
    <PanelWrapper>
      <h3 className="font-orbitron mb-2 text-sm font-semibold tracking-[0.2em] text-cyan-300">
        MELVIS AI
      </h3>
      <p className="font-rajdhani text-lg leading-snug text-cyan-100/90">"{text}"</p>
    </PanelWrapper>
  );
}

// local alias to keep this file self-contained and readable
import Panel from './Panel';
function PanelWrapper({ children }) {
  return <Panel className="p-5">{children}</Panel>;
}