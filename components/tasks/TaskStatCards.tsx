type Stats = {
  total: number;
  avg: number;
  done: number;
  doing: number;
  todo: number;
  delay: number;
};

export function TaskStatCards({ stats }: { stats: Stats }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 px-7 pb-5">
      {/* 전체 진행률 */}
      <div className="bg-white border rounded-[13px] p-[15px_17px]" style={{ borderColor: "#ebedf2" }}>
        <div className="text-xs font-semibold mb-2" style={{ color: "#8b92a3" }}>전체 진행률</div>
        <div className="flex items-baseline gap-1">
          <span className="text-[26px] font-extrabold" style={{ color: "#1a1e2b" }}>{stats.avg}</span>
          <span className="text-sm font-bold" style={{ color: "#8b92a3" }}>%</span>
        </div>
        <div className="mt-2.5 h-1.5 rounded-full overflow-hidden" style={{ background: "#eef0f4" }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${stats.avg}%`, background: "linear-gradient(90deg,#6366f1,#4f46e5)" }}
          />
        </div>
      </div>

      {/* 완료 */}
      <div className="bg-white border rounded-[13px] p-[15px_17px]" style={{ borderColor: "#ebedf2" }}>
        <div className="text-xs font-semibold mb-2" style={{ color: "#8b92a3" }}>완료</div>
        <div className="flex items-center gap-2">
          <span className="text-[26px] font-extrabold" style={{ color: "#0d7a5f" }}>{stats.done}</span>
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#16a37f" }} />
        </div>
      </div>

      {/* 진행중 */}
      <div className="bg-white border rounded-[13px] p-[15px_17px]" style={{ borderColor: "#ebedf2" }}>
        <div className="text-xs font-semibold mb-2" style={{ color: "#8b92a3" }}>진행중</div>
        <div className="flex items-center gap-2">
          <span className="text-[26px] font-extrabold" style={{ color: "#4338ca" }}>{stats.doing}</span>
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#4f46e5" }} />
        </div>
      </div>

      {/* 예정 */}
      <div className="bg-white border rounded-[13px] p-[15px_17px]" style={{ borderColor: "#ebedf2" }}>
        <div className="text-xs font-semibold mb-2" style={{ color: "#8b92a3" }}>예정</div>
        <div className="flex items-center gap-2">
          <span className="text-[26px] font-extrabold" style={{ color: "#6b7280" }}>{stats.todo}</span>
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#c2c8d2" }} />
        </div>
      </div>

      {/* 지연 */}
      <div className="bg-white border rounded-[13px] p-[15px_17px]" style={{ borderColor: "#f3d9c9" }}>
        <div className="text-xs font-semibold mb-2" style={{ color: "#c2620f" }}>지연</div>
        <div className="flex items-center gap-2">
          <span className="text-[26px] font-extrabold" style={{ color: "#c2620f" }}>{stats.delay}</span>
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: "#f5920b" }} />
        </div>
      </div>
    </div>
  );
}
