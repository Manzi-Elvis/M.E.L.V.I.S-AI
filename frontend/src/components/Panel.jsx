export default function Panel({ children, className = '', notch = 16 }) {
  return (
    <div
      className={`relative border border-cyan-400/30 bg-cyan-950/10 backdrop-blur-sm ${className}`}
      style={{
        clipPath: `polygon(${notch}px 0, 100% 0, 100% calc(100% - ${notch}px), calc(100% - ${notch}px) 100%, 0 100%, 0 ${notch}px)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.08), transparent 45%)' }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}