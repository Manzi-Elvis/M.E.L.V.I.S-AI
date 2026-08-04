export default function StatusBar({ label, value }) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="font-rajdhani mb-1 flex items-center justify-between text-xs tracking-wider text-cyan-300/80">
        <span>{label}</span>
        <span className="font-semibold text-cyan-200">{value}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-sm bg-cyan-950/60">
        <div
          className="h-full rounded-sm bg-gradient-to-r from-cyan-500 to-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-all duration-700"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}