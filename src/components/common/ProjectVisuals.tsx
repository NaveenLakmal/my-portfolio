import { Bus, Activity, Layers, Database } from 'lucide-react';

export function BusSeatMapGraphic() {
  const rows = [
    { row: '01', left: ['reserved', 'available'], right: ['reserved', 'reserved'] },
    { row: '02', left: ['available', 'reserved'], right: ['available', 'reserved'] },
    { row: '03', left: ['reserved', 'reserved'], right: ['selected', 'available'] },
    { row: '04', left: ['available', 'available'], right: ['reserved', 'available'] },
    { row: '05', left: ['reserved', 'available'], right: ['available', 'reserved'] },
  ];

  const getSeatClass = (state: string) => {
    if (state === 'selected') {
      return 'bg-[#C8FF24] border-[#C8FF24] text-[#050505]';
    }
    if (state === 'reserved') {
      return 'bg-[#C8FF24]/18 border-[#C8FF24]/45 text-[#C8FF24]';
    }
    return 'bg-[#171A15] border-white/12 text-[#8A8F85]';
  };

  return (
    <div
      role="img"
      aria-label="Bus seat reservation administrative layout preview"
      className="relative w-full h-full min-h-[260px] bg-[#0e110c] overflow-hidden flex flex-col justify-between p-6 sm:p-7"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 82% 18%, rgba(200,255,36,0.16), transparent 68%)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/8 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#C8FF24] text-[#050505] flex items-center justify-center shrink-0">
            <Bus className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-white">Coach Layout Matrix</p>
            <p className="text-[11px] text-[#8A8F85]">Seat Allocation · Admin View</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-[#9BA096]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#C8FF24]" />
            Active
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#C8FF24]/25 border border-[#C8FF24]/50" />
            Booked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#171A15] border border-white/15" />
            Open
          </span>
        </div>
      </div>

      <div className="relative z-10 my-5 grid grid-cols-1 gap-2.5 max-w-md mx-auto w-full">
        {rows.map((item) => (
          <div
            key={item.row}
            className="grid grid-cols-[28px_1fr_1fr_24px_1fr_1fr] items-center gap-2"
          >
            <span className="font-mono tabular-nums text-[11px] text-[#6E7469]">
              R{item.row}
            </span>
            {item.left.map((seat, idx) => (
              <div
                key={`l-${item.row}-${idx}`}
                className={`h-8 rounded-md border flex items-center justify-center font-mono tabular-nums text-[11px] font-medium transition-transform duration-300 group-hover:scale-[1.03] ${getSeatClass(seat)}`}
              >
                {item.row}
                {idx === 0 ? 'A' : 'B'}
              </div>
            ))}
            <div className="h-full flex items-center justify-center">
              <span className="w-px h-4 bg-white/10" />
            </div>
            {item.right.map((seat, idx) => (
              <div
                key={`r-${item.row}-${idx}`}
                className={`h-8 rounded-md border flex items-center justify-center font-mono tabular-nums text-[11px] font-medium transition-transform duration-300 group-hover:scale-[1.03] ${getSeatClass(seat)}`}
              >
                {item.row}
                {idx === 0 ? 'C' : 'D'}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between text-[11px] text-[#8A8F85] border-t border-white/8 pt-3.5">
        <span>REST API Sync · React Admin Frontend</span>
        <span className="font-mono tabular-nums text-[#C8FF24]">20 Seats Mapped</span>
      </div>
    </div>
  );
}

export function HealthcareArchitectureGraphic() {
  const modules = [
    { name: 'Reception', detail: 'Patient intake & queues' },
    { name: 'Clinic', detail: 'Consultations & records' },
    { name: 'Inward', detail: 'Ward & care workflows' },
    { name: 'Pediatric', detail: 'Specialized care modules' },
  ];

  return (
    <div className="relative w-full rounded-2xl border border-white/10 bg-[#10130e] p-5 sm:p-6 overflow-hidden flex flex-col justify-between">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 90% 10%, rgba(200,255,36,0.14), transparent 55%)',
        }}
      />
      <div className="relative z-10 flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-[#C8FF24] text-[#050505] flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-white truncate">
              Healthcare Modules
            </p>
            <p className="text-xs text-[#8A8F85] truncate">
              MobiOs Private Limited
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[#8A8F85] shrink-0">
          <Layers className="w-4 h-4 text-[#C8FF24]" aria-hidden="true" />
          <Database className="w-4 h-4" aria-hidden="true" />
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-2 gap-3">
        {modules.map((mod) => (
          <div
            key={mod.name}
            className="rounded-xl bg-[#161a14] border border-white/8 p-3.5"
          >
            <p className="text-xs font-semibold text-white mb-1">{mod.name}</p>
            <p className="text-[11px] leading-snug text-[#9BA096]">{mod.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
