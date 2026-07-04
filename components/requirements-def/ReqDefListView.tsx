"use client";

import { useState } from "react";

type ReqItem = {
  id: string;
  category: string;
  classif?: string | null;
  rfpNo?: string | null;
  subNo?: string | null;
  name: string;
  subName?: string | null;
  detail?: string | null;
  acceptance: string;
  output?: string | null;
  updatedBy?: string | null;
  updatedAt?: string | Date | null;
};

const ACCEPTANCE_MAP: Record<string, { label: string; bg: string; fg: string }> = {
  수용:       { label: "수용",       bg: "#e6f6f0", fg: "#0d7a5f" },
  조건부수용: { label: "조건부수용", bg: "#eef0fe", fg: "#4338ca" },
  미수용:     { label: "미수용",     bg: "#fdeede", fg: "#c2620f" },
};

const CATEGORY_MAP: Record<string, { bg: string; fg: string }> = {
  기능:   { bg: "#eef0fe", fg: "#4338ca" },
  비기능: { bg: "#f1f3f7", fg: "#6b7180" },
};

const GRID = "60px 80px 120px 90px 80px 1fr 1fr 1.9fr 110px 0.5fr 150px 90px";
const SEP = "1px solid #e8eaf0";

function formatDateTime(val?: string | Date | null): string {
  if (!val) return "-";
  const d = new Date(val as string);
  const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  return `${date} ${time}`;
}

export function ReqDefListView({
  items,
  onEdit,
}: {
  items: ReqItem[];
  onEdit: (item: ReqItem) => void;
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("전체");
  const [acceptanceFilter, setAcceptanceFilter] = useState("전체");

  const filtered = items.filter((r) => {
    const matchSearch = !search ||
      r.name.includes(search) ||
      (r.classif ?? "").includes(search) ||
      (r.rfpNo ?? "").includes(search) ||
      (r.detail ?? "").includes(search);
    const matchCat = categoryFilter === "전체" || r.category === categoryFilter;
    const matchAcc = acceptanceFilter === "전체" || r.acceptance === acceptanceFilter;
    return matchSearch && matchCat && matchAcc;
  });

  return (
    <div className="px-7 pb-8">
      <div className="bg-white border rounded-[15px] overflow-hidden" style={{ borderColor: "#ebedf2" }}>
        {/* 검색/필터 바 */}
        <div className="flex flex-wrap items-center gap-2.5 px-[18px] py-4 border-b" style={{ background: "#fcfcfd", borderColor: "#f0f1f5" }}>
          <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-sm h-10 px-3 rounded-[10px] border" style={{ background: "#fff", borderColor: "#e2e5ec" }}>
            <span className="text-sm" style={{ color: "#a5abba" }}>🔍</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="요구사항명 · 분류 · RFP No. 검색"
              className="flex-1 text-[13px] outline-none bg-transparent" style={{ color: "#242a38" }} />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold outline-none"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#4b5162" }}>
            <option value="전체">전체 구분</option>
            <option value="기능">기능</option>
            <option value="비기능">비기능</option>
          </select>
          <select value={acceptanceFilter} onChange={(e) => setAcceptanceFilter(e.target.value)}
            className="h-10 px-3.5 rounded-[10px] border text-[13px] font-semibold outline-none"
            style={{ background: "#fff", borderColor: "#e2e5ec", color: "#4b5162" }}>
            <option value="전체">전체 수용여부</option>
            <option value="수용">수용</option>
            <option value="조건부수용">조건부수용</option>
            <option value="미수용">미수용</option>
          </select>
        </div>

        {/* 헤더 */}
        <div className="hidden md:grid text-[14px] font-bold border-b"
          style={{ gridTemplateColumns: GRID, background: "#f8f9fb", borderColor: "#eef0f4", color: "#000000" }}>
          {["순번", "구분", "요구사항 분류", "RFP No.", "Sub No.", "요구사항 명칭", "요구사항 세부명칭", "요구사항 세부내용", "수용여부", "산출물", "최종수정일시", "최종수정자"].map((label, i, arr) => (
            <div key={i} className="flex items-center justify-center py-3 px-3 text-center"
              style={{ borderRight: i < arr.length - 1 ? SEP : "none" }}>
              {label}
            </div>
          ))}
        </div>

        {/* 목록 */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: "#9298a8" }}>해당하는 요구사항이 없습니다.</div>
        ) : (
          filtered.map((item, idx) => {
            const acc = ACCEPTANCE_MAP[item.acceptance] ?? ACCEPTANCE_MAP["수용"];
            const cat = CATEGORY_MAP[item.category] ?? CATEGORY_MAP["기능"];
            return (
              <div key={item.id}
                className="hidden md:grid border-b hover:bg-[#fafbfd] transition-colors cursor-pointer"
                style={{ gridTemplateColumns: GRID, borderColor: "#f2f3f7", alignItems: "center" }}
                onClick={() => onEdit(item)}>

                {/* 순번 */}
                <div className="flex items-center justify-center py-3 px-3 text-[12.5px] font-medium tabular-nums"
                  style={{ borderRight: SEP, color: "#9298a8" }}>
                  {idx + 1}
                </div>

                {/* 구분 */}
                <div className="flex items-center justify-center py-3 px-3" style={{ borderRight: SEP }}>
                  <span className="text-[11.5px] font-bold px-2 py-0.5 rounded-[6px]"
                    style={{ background: cat.bg, color: cat.fg }}>
                    {item.category}
                  </span>
                </div>

                {/* 요구사항 분류 */}
                <div className="flex items-center justify-center py-3 px-3 text-[12.5px] font-medium text-center"
                  style={{ borderRight: SEP, color: "#4b5162" }}>
                  {item.classif ?? "-"}
                </div>

                {/* RFP No. */}
                <div className="flex items-center justify-center py-3 px-3 text-[12.5px] font-medium tabular-nums"
                  style={{ borderRight: SEP, color: "#4b5162" }}>
                  {item.rfpNo ?? "-"}
                </div>

                {/* Sub No. */}
                <div className="flex items-center justify-center py-3 px-3 text-[12.5px] font-medium tabular-nums"
                  style={{ borderRight: SEP, color: "#4b5162" }}>
                  {item.subNo ?? "-"}
                </div>

                {/* 요구사항 명칭 */}
                <div className="flex items-center py-3 px-3 text-[13px] font-semibold"
                  style={{ borderRight: SEP, color: "#1a1e2b" }}>
                  {item.name}
                </div>

                {/* 요구사항 세부명칭 */}
                <div className="flex items-center py-3 px-3 text-[12.5px]"
                  style={{ borderRight: SEP, color: "#4b5162" }}>
                  {item.subName ?? "-"}
                </div>

                {/* 요구사항 세부내용 */}
                <div className="flex items-center py-3 px-3 text-[12.5px]"
                  style={{ borderRight: SEP, color: "#6b7180", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                  {item.detail ?? "-"}
                </div>

                {/* 수용여부 */}
                <div className="flex items-center justify-center py-3 px-3" style={{ borderRight: SEP }}>
                  <span className="text-[11.5px] font-bold px-2.5 py-1 rounded-[7px] inline-flex items-center justify-center"
                    style={{ background: acc.bg, color: acc.fg, minWidth: 72 }}>
                    {acc.label}
                  </span>
                </div>

                {/* 산출물 */}
                <div className="flex items-center py-3 px-3 text-[12.5px]"
                  style={{ borderRight: SEP, color: "#6b7180", wordBreak: "break-word" }}>
                  {item.output ?? "-"}
                </div>

                {/* 최종수정일시 */}
                <div className="flex items-center justify-center py-3 px-3 text-[11.5px] tabular-nums"
                  style={{ borderRight: SEP, color: "#6b7180" }}>
                  {formatDateTime(item.updatedAt)}
                </div>

                {/* 최종수정자 */}
                <div className="flex items-center justify-center py-3 px-3 text-[12.5px]"
                  style={{ color: "#4b5162" }}>
                  {item.updatedBy ?? "-"}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
