"use client";

import { useState } from "react";
import type { Requirement } from "@prisma/client";

// Prisma 타입에 updatedBy가 없으므로 로컬 타입으로 확장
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

type FormData = {
  category: string;
  classif: string;
  rfpNo: string;
  subNo: string;
  name: string;
  subName: string;
  detail: string;
  acceptance: string;
  output: string;
  updatedBy: string;
};

function buildForm(item?: ReqItem): FormData {
  return {
    category:   item?.category   ?? "기능",
    classif:    item?.classif    ?? "",
    rfpNo:      item?.rfpNo      ?? "",
    subNo:      item?.subNo      ?? "",
    name:       item?.name       ?? "",
    subName:    item?.subName    ?? "",
    detail:     item?.detail     ?? "",
    acceptance: item?.acceptance ?? "수용",
    output:     item?.output     ?? "",
    updatedBy:  item?.updatedBy  ?? "",
  };
}

function formatDateTime(val?: string | Date | null): string {
  if (!val) return "-";
  const d = new Date(val as string);
  const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  return `${date} ${time}`;
}

export function ReqDefFormModal({
  editItem,
  allItems,
  currentUser,
  onClose,
  onSubmit,
  onDelete,
}: {
  editItem?: ReqItem;
  allItems: ReqItem[];
  currentUser: string;
  onClose: () => void;
  onSubmit: (form: Partial<ReqItem>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}) {
  const isEdit = !!editItem;
  const [form, setForm] = useState<FormData>({ ...buildForm(editItem), updatedBy: currentUser });
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [rfpError, setRfpError] = useState("");
  const [subError, setSubError] = useState("");
  const [dupError, setDupError] = useState("");

  const RFP_PATTERN = /^[A-Z]+-\d{3}$/;
  const others = allItems.filter((r) => r.id !== editItem?.id);

  // f를 먼저 정의
  const f = (key: keyof FormData, val: string) => setForm((p) => ({ ...p, [key]: val }));

  function checkDuplicate(rfp: string, sub: string) {
    if (!rfp && !sub) { setDupError(""); return; }
    const dup = others.find((r) =>
      (rfp && r.rfpNo === rfp) && (sub ? r.subNo === sub : true)
    );
    setDupError(dup ? `이미 등록된 번호입니다. (${dup.rfpNo}${dup.subNo ? "-" + dup.subNo : ""})` : "");
  }

  function handleRfpChange(val: string) {
    const upper = val.toUpperCase();
    f("rfpNo", upper);
    if (upper && !RFP_PATTERN.test(upper))
      setRfpError("형식: 영문대문자-숫자3자리 (예: SFR-001)");
    else setRfpError("");
    checkDuplicate(upper, form.subNo);
  }

  function handleSubNoChange(val: string) {
    const cleaned = val.replace(/\D/g, "").slice(0, 2);
    f("subNo", cleaned);
    if (cleaned && cleaned.length < 2)
      setSubError("숫자 2자리를 입력해주세요. (예: 01)");
    else setSubError("");
    checkDuplicate(form.rfpNo, cleaned);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (rfpError || subError || dupError) return;
    setLoading(true);
    await onSubmit({
      category:   form.category,
      classif:    form.classif   || null,
      rfpNo:      form.rfpNo     || null,
      subNo:      form.subNo     || null,
      name:       form.name.trim(),
      subName:    form.subName   || null,
      detail:     form.detail    || null,
      acceptance: form.acceptance,
      output:     form.output    || null,
      updatedBy:  form.updatedBy || null,
    });
    setLoading(false);
  }

  async function handleDelete() {
    if (!editItem || !onDelete) return;
    setLoading(true);
    await onDelete(editItem.id);
    setLoading(false);
  }

  const inputCls = "w-full h-10 px-3 rounded-[10px] border text-[13px] outline-none";
  const inputStyle = { borderColor: "#e2e5ec", color: "#4b5162" };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(15,18,30,.55)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-[18px] shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[90vh] flex flex-col">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-5 border-b shrink-0" style={{ borderColor: "#eef0f4" }}>
          <span className="text-[16px] font-extrabold" style={{ color: "#1a1e2b" }}>
            {isEdit ? "요구사항 수정" : "신규 요구사항 등록"}
          </span>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "#f1f3f7", color: "#8b92a3" }}>✕</button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4 overflow-y-auto">
          {/* 구분 / 수용여부 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>구분</label>
              <select value={form.category} onChange={(e) => f("category", e.target.value)} className={inputCls} style={inputStyle}>
                <option value="기능">기능</option>
                <option value="비기능">비기능</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>수용여부</label>
              <select value={form.acceptance} onChange={(e) => f("acceptance", e.target.value)} className={inputCls} style={inputStyle}>
                <option value="수용">수용</option>
                <option value="조건부수용">조건부수용</option>
                <option value="미수용">미수용</option>
              </select>
            </div>
          </div>

          {/* 요구사항 분류 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>요구사항 분류</label>
            <input value={form.classif} onChange={(e) => f("classif", e.target.value)}
              placeholder="예. 기능 요구사항 등"
              className="w-full h-10 px-3.5 rounded-[10px] border text-[13px] outline-none" style={{ borderColor: "#e2e5ec", color: "#242a38" }} />
          </div>

          {/* RFP No. / Sub No. */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>RFP No.</label>
              <input value={form.rfpNo} onChange={(e) => handleRfpChange(e.target.value)}
                placeholder="예. SFR-001 등"
                className={inputCls} style={{ ...inputStyle, borderColor: rfpError ? "#f87171" : "#e2e5ec" }} />
              {rfpError && <p className="text-[11px] mt-1 font-medium" style={{ color: "#e11d48" }}>{rfpError}</p>}
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>Sub No.</label>
              <input value={form.subNo} onChange={(e) => handleSubNoChange(e.target.value)}
                placeholder="예. 숫자 2자리"
                maxLength={2} className={inputCls}
                style={{ ...inputStyle, borderColor: subError ? "#f87171" : "#e2e5ec" }} />
              {subError && <p className="text-[11px] mt-1 font-medium" style={{ color: "#e11d48" }}>{subError}</p>}
            </div>
          </div>

          {/* 중복 오류 */}
          {dupError && (
            <div className="rounded-[10px] px-3 py-2 text-[12px] font-semibold flex items-center gap-2" style={{ background: "#fdeede", color: "#c2620f" }}>
              <span>⚠️</span><span>{dupError}</span>
            </div>
          )}

          {/* 요구사항 명칭 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>요구사항 명칭 *</label>
            <input value={form.name} onChange={(e) => f("name", e.target.value)}
              placeholder="요구사항명을 입력하세요" required
              className="w-full h-10 px-3.5 rounded-[10px] border text-[13.5px] outline-none" style={{ borderColor: "#e2e5ec", color: "#242a38" }} />
          </div>

          {/* 요구사항 세부명칭 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>요구사항 세부명칭</label>
            <input value={form.subName} onChange={(e) => f("subName", e.target.value)}
              placeholder="요구사항 세부명칭을 입력하세요"
              className="w-full h-10 px-3.5 rounded-[10px] border text-[13px] outline-none" style={{ borderColor: "#e2e5ec", color: "#242a38" }} />
          </div>

          {/* 요구사항 세부내용 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>요구사항 세부내용</label>
            <textarea value={form.detail} onChange={(e) => f("detail", e.target.value)}
              placeholder="세부 내용을 입력하세요" rows={4}
              className="w-full px-3.5 py-2.5 rounded-[10px] border text-[13px] outline-none resize-none"
              style={{ borderColor: "#e2e5ec", color: "#242a38" }} />
          </div>

          {/* 산출물 */}
          <div>
            <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>산출물</label>
            <input value={form.output} onChange={(e) => f("output", e.target.value)}
              placeholder="산출물 정보를 입력하세요"
              className="w-full h-10 px-3.5 rounded-[10px] border text-[13px] outline-none" style={{ borderColor: "#e2e5ec", color: "#242a38" }} />
          </div>

          {/* 최종수정자 / 최종수정일시 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>최종수정자</label>
              <div className="h-10 px-3 flex items-center rounded-[10px] border text-[13px]"
                style={{ borderColor: "#e2e5ec", background: "#f8f9fb", color: "#4b5162" }}>
                {form.updatedBy || "-"}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold mb-1.5 block" style={{ color: "#6b7280" }}>최종수정일시</label>
              <div className="h-10 px-3 flex items-center rounded-[10px] border text-[12px]"
                style={{ borderColor: "#e2e5ec", background: "#f8f9fb", color: "#6b7280" }}>
                {isEdit ? formatDateTime(editItem?.updatedAt) : "-"}
              </div>
            </div>
          </div>

          {/* 삭제 확인 */}
          {isEdit && confirmDelete && (
            <div className="rounded-[10px] p-3 text-[13px] font-semibold" style={{ background: "#fdeede", color: "#c2620f" }}>
              정말 삭제하시겠습니까?
            </div>
          )}

          {/* 버튼 */}
          <div className="flex items-center gap-2.5 pt-2">
            {isEdit && (
              <button type="button" disabled={loading}
                onClick={() => confirmDelete ? handleDelete() : setConfirmDelete(true)}
                className="h-10 px-4 rounded-[10px] text-[13px] font-bold border disabled:opacity-60"
                style={{ borderColor: "#fca5a5", color: "#e11d48", background: confirmDelete ? "#fee2e2" : "#fff" }}>
                {confirmDelete ? "확인 삭제" : "삭제"}
              </button>
            )}
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-[10px] text-[13.5px] font-bold border"
              style={{ borderColor: "#e2e5ec", color: "#6b7280", background: "#fff" }}>
              취소
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 h-10 rounded-[10px] text-[13.5px] font-bold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#6366f1,#4338ca)" }}>
              {loading ? "저장 중..." : isEdit ? "수정" : "등록"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
