import BrandPanel from './components/BrandPanel';
import ClockPanel from './components/ClockPanel';
import SystemStatusPanel from './components/SystemStatusPanel';
import OnlineWaveformPanel from './components/OnlineWaveformPanel';
import QuotePanel from './components/QuotePanel';
import CapabilitiesPanel from './components/CapabilitiesPanel';
import AIAvatarCore from './components/AIAvatarCore';
import MicButton from './components/MicButton';
import ChatInputBar from './components/ChatInputBar';

export default function App() {
  function handleSend(message) {
    // Phase 2 wires this into the real backend over Socket.IO.
    console.log('[melvis] send:', message);
  }

  return (
    <div className="flex h-screen w-screen flex-col gap-6 overflow-hidden bg-[#050b14] p-6">
      <header className="flex items-start justify-between gap-6">
        <BrandPanel />
        <ClockPanel />
      </header>

      <main className="grid flex-1 grid-cols-[280px_1fr_280px] gap-6 overflow-hidden">
        <div className="flex flex-col gap-6 overflow-hidden">
          <SystemStatusPanel />
          <OnlineWaveformPanel />
          <QuotePanel text="I am here to assist you. How can I help you today?" />
        </div>

        <AIAvatarCore />

        <div className="flex flex-col items-end justify-between gap-6">
          <CapabilitiesPanel />
          <MicButton />
        </div>
      </main>

      <footer>
        <ChatInputBar onSend={handleSend} />
      </footer>
    </div>
  );
}