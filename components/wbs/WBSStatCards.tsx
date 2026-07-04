type Stats = {
  total: number;
  avg: number;
  done: number;
  doing: number;
  todo: number;
  delay: number;
};

export function WBSStatCards({ stats }: { stats: Stats }) {
  const cards = [
    { label: "총 건수", value: String(stats.total), unit: "건", color: "#1a1e2b", border: "#ebedf2" },
    { label: "진척률",  value: String(stats.avg),   unit: "%",  color: "#1a1e2b", border: "#ebedf2", bar: true },
    { label: "완료",    value: String(stats.done),  unit: "건", color: "#0d7a5f", border: "#ebedf2" },
    { label: "진행중",  value: String(stats.doing), unit: "건", color: "#4338ca", border: "#ebedf2" },
    { label: "예정",    value: String(stats.todo),  unit: "건", color: "#6b7280", border: "#ebedf2" },
    { label: "지연",    value: String(stats.delay), unit: "건", color: "#c2620f", border: "#ebedf2" },
  ];

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 px-7 pb-5">
      {cards.map(({ label, value, unit, color, border, bar }) => (
        <div key={label} className="bg-white border rounded-[13px] flex items-center justify-between gap-3"
          style={{ borderColor: border, height: 68, paddingLeft: 30, paddingRight: 30 }}>
          <span className="text-[18px] font-semibold shrink-0" style={{ color: "#1a1e2b" }}>{label}</span>
          {bar ? (
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[24px] font-extrabold leading-none" style={{ color }}>{value}</span>
              <span className="text-[11px] font-bold" style={{ color: "#8b92a3" }}>{unit}</span>
            </div>
          ) : (
            <div className="flex items-baseline gap-1">
              <span className="text-[24px] font-extrabold leading-none" style={{ color }}>{value}</span>
              <span className="text-[11px] font-bold" style={{ color: "#8b92a3" }}>{unit}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
