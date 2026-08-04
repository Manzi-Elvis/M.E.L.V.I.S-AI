import { useState } from 'react';
import { Send } from 'lucide-react';
import Panel from './Panel';

export default function ChatInputBar({ onSend }) {
  const [value, setValue] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim()) return;
    onSend?.(value.trim());
    setValue('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-4">
      <Panel className="flex-1 px-5 py-3">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="How can I help you today?"
          className="font-rajdhani w-full bg-transparent text-lg text-cyan-100 placeholder-cyan-400/50 outline-none"
        />
      </Panel>
      <button
        type="submit"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-cyan-400/40 bg-cyan-900/40 text-cyan-200 transition hover:bg-cyan-800/50"
        aria-label="Send message"
      >
        <Send size={18} />
      </button>
    </form>
  );
}