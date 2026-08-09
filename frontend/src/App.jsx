import BrandPanel from './components/BrandPanel';
import ClockPanel from './components/ClockPanel';
import SystemStatusPanel from './components/SystemStatusPanel';
import OnlineWaveformPanel from './components/OnlineWaveformPanel';
import QuotePanel from './components/QuotePanel';
import CapabilitiesPanel from './components/CapabilitiesPanel';
import AIAvatarCore from './components/AIAvatarCore';
import MicButton from './components/MicButton';
import ChatInputBar from './components/ChatInputBar';
import { useChat } from './hooks/useChat';
import { useVoice } from './hooks/useVoice';

export default function App() {
  const { connected, lastReply, thinking, error: chatError, sendMessage } = useChat();
  const { listening, speaking, error: voiceError, startListening, stopListening } = useVoice();

  const activeError = voiceError || chatError;
  const quoteText = activeError
    ? `Error: ${activeError}`
    : speaking
      ? 'Speaking…'
      : listening
        ? 'Listening…'
        : thinking
          ? 'Thinking…'
          : lastReply;

  function handleMicClick() {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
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
          <OnlineWaveformPanel active={connected} />
          <QuotePanel text={quoteText} />
        </div>

        <AIAvatarCore />

        <div className="flex flex-col items-end justify-between gap-6">
          <CapabilitiesPanel />
          <MicButton onClick={handleMicClick} listening={listening} />
        </div>
      </main>

      <footer>
        <ChatInputBar onSend={sendMessage} disabled={thinking} />
      </footer>
    </div>
  );
}