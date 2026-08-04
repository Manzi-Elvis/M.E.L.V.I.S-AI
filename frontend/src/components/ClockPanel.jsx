import { useEffect, useState } from 'react';
import Panel from './Panel';

export default function ClockPanel() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const [hourMin, period] = time.split(' ');
  const date = now
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
    .toUpperCase();

  return (
    <Panel className="px-6 py-4 text-right">
      <div className="font-rajdhani text-xs tracking-[0.3em] text-cyan-300/70">TIME</div>
      <div className="font-orbitron mt-1 text-3xl font-bold text-cyan-100">
        {hourMin} <span className="text-base text-cyan-400">{period}</span>
      </div>
      <div className="font-rajdhani mt-1 text-xs tracking-wider text-cyan-300/70">{date}</div>
    </Panel>
  );
}