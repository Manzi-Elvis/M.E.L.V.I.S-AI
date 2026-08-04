import { Mic, Globe, Folder, Code2, Calculator, Settings, MessageSquare } from 'lucide-react';
import Panel from './Panel';

const CAPABILITIES = [
  { icon: Mic, label: 'VOICE COMMAND' },
  { icon: Globe, label: 'WEB SEARCH' },
  { icon: Folder, label: 'FILE MANAGEMENT' },
  { icon: Code2, label: 'CODE ASSISTANT' },
  { icon: Calculator, label: 'CALCULATIONS' },
  { icon: Settings, label: 'AUTOMATION' },
  { icon: MessageSquare, label: 'AI CHAT' },
];

export default function CapabilitiesPanel() {
  return (
    <Panel className="flex-1 p-5">
      <h3 className="font-orbitron mb-4 text-sm font-semibold tracking-[0.2em] text-cyan-300">
        CAPABILITIES
      </h3>
      <ul className="space-y-3">
        {CAPABILITIES.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="font-rajdhani flex items-center gap-3 text-sm tracking-wide text-cyan-100/80"
          >
            <Icon size={16} className="text-cyan-400" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}