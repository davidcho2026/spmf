"use client";

import { useState } from "react";

export type IaItem = {
  id: string;
  iaId: string;
  systemType: string;
  status: string;
  menuPath?: string | null;
  name: string;
  detail?: string | null;
  review?: string | null;
  confirmed?: string | null;
  importance: string;
  files?: string | null;
  requester?: string | null;
  receiver?: string | null;
  requestDate?: string | null;
  dueDate?: string | null;
  targetDate?: string | null;
  progress?: number;
  createdAt?: string;
  updatedAt?: string;
};

type FileEntry = { name: string; url: string };

function parseFiles(raw?: string | null): FileEntry[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

const STATUS_MAP: Record<string, { bg: string; fg: string }> = {
  요청접수: { bg: "#f1f3f7", fg: "#6b7180" },
  검토중:   { bg: "#eef0fe", fg: "#4338ca" },
  확정:     { bg: "#e6f6f0", fg: "#0d7a5f" },
  보류:     { bg: "#fdeede", fg: "#c2620f" },
  완료:     { bg: "#f0fdf4", fg: "#15803d" },
};

const IMPORTANCE_MAP: Record<string, { bg: string; fg: string }> = {
  상: { bg: "#fee2e2", fg: "#dc2626" },
  중: { bg: "#fef9c3", fg: "#a16207" },
  하: { bg: "#f1f3f7", fg: "#6b7180" },
};

const SYSTEM_MAP: Record<string, { bg: string; fg: string }> = {
  관리자: { bg: "#eef0fe", fg: "#4338ca" },
  사용자: { bg: "#f0fdf4", fg: "#15803d" },
  선택:   { bg: "#f1f3f7", fg: "#9298a8" },
};

const COLS = [
  { label: "요구사항 ID",  w: "100px" },
  { label: "시스템 구분",  w: "90px"  },
  { label: "진행상태",     w: "100px" },
  { label: "메뉴명(경로)", w: "160px" },
  { label: "요구사항명",   w: "160px" },
  { label: "상세 요구사항",w: "300px" },
  { label: "검토사항",     w: "300px" },
  { label: "확정사항",     w: "300px" },
  { label: "첨부파일",     w: "70px"  },
  { label: "중요도",       w: "80px"  },
  { label: "요청자",       w: "100px" },
  { label: "요청일자",     w: "110px" },
  { label: "처리 기한",    w: "110px" },
  { label: "접수자",       w: "100px" },
  { label: "완료 목표일자", w: "110px" },
  { label: "진척률",       w: "100px" },
];

const GRID = COLS.map((c) => c.w).join(" ");
const ROW_H = 44;
const PAGE_SIZE = 10;

// 셀 공통 스타일
const cellBase: React.CSSProperties = {
  height: ROW_H,
  borderRight: "1px solid #e8eaf0",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 10px",
  boxSizing: "border-box",
  overflow: "hidden",
};
const cellLast: React.CSSProperties = { ...cellBase, borderRight: "none" };

function FileModal({ files, onClose }: { files: FileEntry[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(15,18,30,.55)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-[18px] shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: "#eef0f4" }}>
          <span className="text-[15px] font-extrabold" style={{ color: "#1a1e2b" }}>
            첨부 파일 ({files.length})
          </span>
          <button onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: "#f1f3f7", color: "#8b92a3" }}>✕</button>
        </div>
        <ul className="px-6 py-4 flex flex-col gap-2">
          {files.map((file) => (
            <li key={file.url}>
              <a href={file.url} download={file.name}
                className="flex items-center gap-3 px-4 py-3 rounded-[10px] border hover:bg-[#fafbfd] transition-colors"
                style={{ borderColor: "#e2e5ec" }}>
                <span className="text-[18px]">📎</span>
                <span className="flex-1 text-[13px] font-medium truncate" style={{ color: "#1a1e2b" }}>{file.name}</span>
                <span className="text-[12px] font-semibold shrink-0" style={{ color: "#4338ca" }}>다운로드</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// 행 wrapper
const rowStyle = (hover = false): React.CSSProperties => ({
  display: "grid",
  gridTemplateColumns: GRID,
  minWidth: "max-content",
  width: "100%",
  borderBottom: "1px solid #f2f3f7",
  background: hover ? "#fafbfd" : "#fff",
  cursor: hover ? "pointer" : "default",
});

export function ReqSpecListView({
  items,
  onEdit,
}: {
  items: IaItem[];
  onEdit: (item: IaItem) => void;
}) {
  const [search, setSearch] = useState("");
  const [systemFilter, setSystemFilter] = useState("전체");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [importanceFilter, setImportanceFilter] = useState("전체");
  const [fileModalItem, setFileModalItem] = useState<IaItem | null>(null);
  const [page, setPage] = useState(1);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const filtered = items.filter((r) => {
    const matchSearch = !search ||
      r.name.includes(search) ||
      r.iaId.includes(search) ||
      (r.menuPath ?? "").includes(search) ||
      (r.requester ?? "").includes(search);
    const matchSystem = systemFilter === "전체" || r.systemType === systemFilter;
    const matchStatus = statusFilter === "전체" || r.status === statusFilter;
    const matchImportance = importanceFilter === "전체" || r.importance === importanceFilter;
    return matchSearch && matchSystem && matchStatus && matchImportance;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const emptyCount = PAGE_SIZE - pageItems.length;

  function handleFilterChange(setter: (v: string) => void) {
    return (e: React.ChangeEvent<HTMLSelectElement>) => { setter(e.target.value); setPage(1); };
  }
  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) { setSearch(e.target.value); setPage(1); }

  function pageNumbers() {
    const delta = 2;
    const start = Math.max(1, currentPage - delta);
    const end = Math.min(totalPages, currentPage + delta);
    const nums: number[] = [];
    for (let i = start; i <= end; i++) nums.push(i);
    return nums;
  }

  return (
    <div className="px-7 pb-8">
      <div className="bg-white border rounded-[15px] overflow-hidden" style={{ borderColor: "#ebedf2" }}>

        {/* 검색/필터 바 */}
        <div className="flex flex-wrap items-center gap-2.5 px-[18px] py-4 border-b" style={{ background: "#fcfcfd", borderColor: "#f0f1f5" }}>
          <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-sm h-10 px-3 rounded-[10px] border" style={{ background: "#fff", borderColor: "#e2e5ec" }}>
            <span className="text-sm" style={{ color: "#a5abba" }}>🔍</span>
            <input value={search} onChange={handleSearch}
              placeholder="요구사항 ID · 명칭 · 메뉴 · 요청자 검색"
              className="flex-1 text-[13px] outline-none bg-transparent" style={{ color: "#242a38" }} />
          </div>
          <select value={systemFilter} onChange={handleFilterChange(setSystemFilter)}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold outline-none"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#4b5162" }}>
            <option value="전체">전체 시스템</option>
            <option value="관리자">관리자</option>
            <option value="사용자">사용자</option>
          </select>
          <select value={statusFilter} onChange={handleFilterChange(setStatusFilter)}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold outline-none"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#4b5162" }}>
            <option value="전체">전체 진행상태</option>
            <option value="요청접수">요청접수</option>
            <option value="검토중">검토중</option>
            <option value="확정">확정</option>
            <option value="보류">보류</option>
            <option value="완료">완료</option>
          </select>
          <select value={importanceFilter} onChange={handleFilterChange(setImportanceFilter)}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold outline-none"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#4b5162" }}>
            <option value="전체">전체 중요도</option>
            <option value="상">상</option>
            <option value="중">중</option>
            <option value="하">하</option>
          </select>
        </div>

        {/* 테이블 */}
        <div className="overflow-x-auto">

          {/* 헤더 */}
          <div style={{ display: "grid", gridTemplateColumns: GRID, minWidth: "max-content", width: "100%", background: "#f8f9fb", borderBottom: "1px solid #eef0f4" }}>
            {COLS.map((col, i) => (
              <div key={i} style={{ ...cellBase, borderRight: i < COLS.length - 1 ? "1px solid #e8eaf0" : "none", height: ROW_H, fontWeight: 700, fontSize: 13, color: "#000", justifyContent: "center" }}>
                {col.label}
              </div>
            ))}
          </div>

          {/* 데이터 행 */}
          {pageItems.map((item) => {
            const st  = STATUS_MAP[item.status]     ?? STATUS_MAP["요청접수"];
            const imp = IMPORTANCE_MAP[item.importance] ?? IMPORTANCE_MAP["중"];
            const sys = SYSTEM_MAP[item.systemType]  ?? SYSTEM_MAP["선택"];
            const fileList = parseFiles(item.files);
            const fileCount = fileList.length;
            const isHover = hoverId === item.id;

            return (
              <div key={item.id}
                style={rowStyle(isHover)}
                onMouseEnter={() => setHoverId(item.id)}
                onMouseLeave={() => setHoverId(null)}
                onClick={() => onEdit(item)}>

                {/* 요구사항 ID */}
                <div style={{ ...cellBase, fontSize: 12.5, fontWeight: 500, color: "#4b5162", justifyContent: "center" }}>
                  {item.iaId}
                </div>

                {/* 시스템 구분 */}
                <div style={{ ...cellBase, justifyContent: "center" }}>
                  <span style={{ background: sys.bg, color: sys.fg, fontSize: 11.5, fontWeight: 700, padding: "2px 7px", borderRadius: 6 }}>
                    {item.systemType === "선택" ? "-" : item.systemType}
                  </span>
                </div>

                {/* 진행상태 */}
                <div style={{ ...cellBase, justifyContent: "center" }}>
                  <span style={{ background: st.bg, color: st.fg, fontSize: 11.5, fontWeight: 700, padding: "3px 8px", borderRadius: 7 }}>
                    {item.status}
                  </span>
                </div>

                {/* 메뉴명(경로) */}
                <div style={{ ...cellBase, justifyContent: "flex-start", fontSize: 12.5, color: "#4b5162" }}>
                  <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", width: "100%" }}>
                    {item.menuPath ?? "-"}
                  </span>
                </div>

                {/* 요구사항명 */}
                <div style={{ ...cellBase, justifyContent: "flex-start", fontSize: 13, fontWeight: 600, color: "#1a1e2b" }}>
                  <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", width: "100%" }}>
                    {item.name}
                  </span>
                </div>

                {/* 상세 요구사항 */}
                <div style={{ ...cellBase, justifyContent: "flex-start", fontSize: 12.5, color: "#6b7180" }}>
                  <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", width: "100%" }}>
                    {item.detail ?? "-"}
                  </span>
                </div>

                {/* 검토사항 */}
                <div style={{ ...cellBase, justifyContent: "flex-start", fontSize: 12.5, color: "#6b7180" }}>
                  <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", width: "100%" }}>
                    {item.review ?? "-"}
                  </span>
                </div>

                {/* 확정사항 */}
                <div style={{ ...cellBase, justifyContent: "flex-start", fontSize: 12.5, color: "#6b7180" }}>
                  <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", width: "100%" }}>
                    {item.confirmed ?? "-"}
                  </span>
                </div>

                {/* 첨부파일 */}
                <div style={{ ...cellBase, justifyContent: "center" }}
                  onClick={(e) => { e.stopPropagation(); if (fileCount > 0) setFileModalItem(item); }}>
                  <span style={{
                    background: fileCount > 0 ? "#eef0fe" : "#f1f3f7",
                    color: fileCount > 0 ? "#4338ca" : "#9298a8",
                    fontSize: 12, fontWeight: 700, padding: "2px 7px", borderRadius: 6,
                    cursor: fileCount > 0 ? "pointer" : "default",
                  }}>
                    {fileCount}
                  </span>
                </div>

                {/* 중요도 */}
                <div style={{ ...cellBase, justifyContent: "center" }}>
                  <span style={{ background: imp.bg, color: imp.fg, fontSize: 11.5, fontWeight: 700, padding: "2px 7px", borderRadius: 6 }}>
                    {item.importance}
                  </span>
                </div>

                {/* 요청자 */}
                <div style={{ ...cellBase, justifyContent: "center", fontSize: 12.5, color: "#4b5162" }}>
                  {item.requester ?? "-"}
                </div>

                {/* 요청일자 */}
                <div style={{ ...cellBase, justifyContent: "center", fontSize: 12, color: "#6b7180" }}>
                  {item.requestDate ?? "-"}
                </div>

                {/* 처리 기한 */}
                <div style={{ ...cellBase, justifyContent: "center", fontSize: 12, color: "#6b7180" }}>
                  {item.dueDate ?? "-"}
                </div>

                {/* 접수자 */}
                <div style={{ ...cellBase, justifyContent: "center", fontSize: 12.5, color: "#4b5162" }}>
                  {item.receiver ?? "-"}
                </div>

                {/* 완료 목표일자 */}
                <div style={{ ...cellBase, justifyContent: "center", fontSize: 12, color: "#6b7180" }}>
                  {item.targetDate ?? "-"}
                </div>

                {/* 진척률 */}
                <div style={{ ...cellLast, flexDirection: "column", justifyContent: "center", gap: 3, padding: "0 10px" }}>
                  <div className="flex items-center justify-between w-full">
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: "#4338ca", tabularNums: true } as React.CSSProperties}>
                      {item.progress ?? 0}%
                    </span>
                  </div>
                  <div className="w-full rounded-full overflow-hidden" style={{ height: 5, background: "#eef0f4" }}>
                    <div style={{
                      width: `${item.progress ?? 0}%`,
                      height: "100%",
                      background: "linear-gradient(90deg,#6366f1,#4338ca)",
                      borderRadius: 9999,
                      transition: "width 0.3s",
                    }} />
                  </div>
                </div>
              </div>
            );
          })}

          {/* 빈 행 */}
          {Array.from({ length: emptyCount }).map((_, i) => (
            <div key={`empty-${i}`} style={rowStyle()}>
              {COLS.map((_, ci) => (
                <div key={ci} style={ci < COLS.length - 1 ? cellBase : cellLast} />
              ))}
            </div>
          ))}
        </div>

        {/* 페이징 */}
        <div className="flex items-center justify-between px-5 py-3 border-t" style={{ borderColor: "#f0f1f5" }}>
          <span className="text-[12.5px]" style={{ color: "#9298a8" }}>
            총 {filtered.length}건 · {currentPage} / {totalPages} 페이지
          </span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(1)} disabled={currentPage === 1}
              className="w-8 h-8 rounded-[7px] text-[12px] font-bold flex items-center justify-center disabled:opacity-30"
              style={{ color: "#6b7180" }}>«</button>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}
              className="w-8 h-8 rounded-[7px] text-[12px] font-bold flex items-center justify-center disabled:opacity-30"
              style={{ color: "#6b7180" }}>‹</button>
            {pageNumbers().map((n) => (
              <button key={n} onClick={() => setPage(n)}
                className="w-8 h-8 rounded-[7px] text-[12.5px] font-bold flex items-center justify-center"
                style={{ background: n === currentPage ? "#4338ca" : "transparent", color: n === currentPage ? "#fff" : "#4b5162" }}>
                {n}
              </button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
              className="w-8 h-8 rounded-[7px] text-[12px] font-bold flex items-center justify-center disabled:opacity-30"
              style={{ color: "#6b7180" }}>›</button>
            <button onClick={() => setPage(totalPages)} disabled={currentPage === totalPages}
              className="w-8 h-8 rounded-[7px] text-[12px] font-bold flex items-center justify-center disabled:opacity-30"
              style={{ color: "#6b7180" }}>»</button>
          </div>
        </div>
      </div>

      {/* 첨부파일 모달 */}
      {fileModalItem && (
        <FileModal
          files={parseFiles(fileModalItem.files)}
          onClose={() => setFileModalItem(null)}
        />
      )}
    </div>
  );
}
