const RINGS = [
  { size: 420, duration: 'animate-melvis-spin-slower' },
  { size: 340, duration: 'animate-melvis-spin-slow' },
  { size: 260, duration: 'animate-melvis-spin-slower' },
];

export default function AIAvatarCore() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {RINGS.map(({ size, duration }) => (
        <span
          key={size}
          className={`absolute rounded-full border border-cyan-400/20 ${duration}`}
          style={{ width: size, height: size }}
        />
      ))}
      <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-b from-cyan-400/30 to-cyan-900/10 shadow-[0_0_60px_20px_rgba(34,211,238,0.35)]">
        <div className="h-24 w-24 animate-pulse rounded-full bg-cyan-300/80 blur-xl" />
      </div>
    </div>
  );
}