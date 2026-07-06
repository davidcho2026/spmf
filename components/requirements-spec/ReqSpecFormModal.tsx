"use client";

import { useState, useRef } from "react";
import type { IaItem } from "./ReqSpecListView";

type FileEntry = { name: string; url: string };

type FormData = {
  systemType: string;
  status: string;
  menuPath: string;
  name: string;
  detail: string;
  review: string;
  confirmed: string;
  importance: string;
  requester: string;
  receiver: string;
  requestDate: string;
  dueDate: string;
  targetDate: string;
  progress: number;
};

function buildForm(item?: IaItem): FormData {
  return {
    systemType:  item?.systemType  ?? "선택",
    status:      item?.status      ?? "요청접수",
    menuPath:    item?.menuPath    ?? "",
    name:        item?.name        ?? "",
    detail:      item?.detail      ?? "",
    review:      item?.review      ?? "",
    confirmed:   item?.confirmed   ?? "",
    importance:  item?.importance  ?? "중",
    requester:   item?.requester   ?? "",
    receiver:    item?.receiver    ?? "",
    requestDate: item?.requestDate ?? "",
    dueDate:     item?.dueDate     ?? "",
    targetDate:  item?.targetDate  ?? "",
    progress:    item?.progress    ?? 0,
  };
}

function parseFiles(raw?: string | null): FileEntry[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

const STATUS_OPTIONS = ["요청접수", "검토중", "확정", "보류", "완료"];

const labelCls = "text-xs font-bold mb-1.5 block";
const labelStyle = { color: "#000000" };
const inputBase = "w-full h-10 px-3.5 rounded-[10px] border text-[13px] outline-none";
const inputStyle = { borderColor: "#e2e5ec", color: "#242a38" };
const selectCls = "w-full h-10 px-3 rounded-[10px] border text-[13px] outline-none";

export function ReqSpecFormModal({
  editItem,
  onClose,
  onSubmit,
  onDelete,
}: {
  editItem?: IaItem;
  onClose: () => void;
  onSubmit: (form: Partial<IaItem>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}) {
  const isEdit = !!editItem;
  const [form, setForm] = useState<FormData>(buildForm(editItem));
  const [files, setFiles] = useState<FileEntry[]>(parseFiles(editItem?.files));
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const f = (key: keyof FormData, val: string) => setForm((p) => ({ ...p, [key]: val }));

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (!selected.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      selected.forEach((file) => fd.append("files", file));
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data: { files: FileEntry[] } = await res.json();
        setFiles((prev) => [...prev, ...data.files]);
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function removeFile(url: string) {
    setFiles((prev) => prev.filter((f) => f.url !== url));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    await onSubmit({
      systemType:  form.systemType,
      status:      form.status,
      menuPath:    form.menuPath   || null,
      name:        form.name.trim(),
      detail:      form.detail     || null,
      review:      form.review     || null,
      confirmed:   form.confirmed  || null,
      importance:  form.importance,
      files:       files.length ? JSON.stringify(files) : null,
      requester:   form.requester  || null,
      receiver:    form.receiver   || null,
      requestDate: form.requestDate || null,
      dueDate:     form.dueDate     || null,
      targetDate:  form.targetDate  || null,
      progress:    form.progress,
    });
    setLoading(false);
  }

  async function handleDelete() {
    if (!editItem || !onDelete) return;
    setLoading(true);
    await onDelete(editItem.id);
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(15,18,30,.55)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-[18px] shadow-2xl w-full max-w-2xl mx-4 overflow-hidden max-h-[92vh] flex flex-col">

        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-5 border-b shrink-0" style={{ borderColor: "#eef0f4" }}>
          <div className="flex items-center gap-3">
            <span className="text-[16px] font-extrabold" style={{ color: "#000000" }}>
              {isEdit ? "요구사항 명세서 수정" : "요구사항 명세서 등록"}
            </span>
            {isEdit && (
              <span className="text-[12px] font-bold px-2.5 py-1 rounded-[7px]"
                style={{ background: "#eef0fe", color: "#4338ca" }}>
                {editItem.iaId}
              </span>
            )}
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: "#f1f3f7", color: "#8b92a3" }}>✕</button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4 overflow-y-auto">

          {/* 시스템 구분 / 진행상태 / 중요도 */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls} style={labelStyle}>시스템 구분</label>
              <select value={form.systemType} onChange={(e) => f("systemType", e.target.value)}
                className={selectCls} style={inputStyle}>
                <option value="선택">선택</option>
                <option value="관리자">관리자</option>
                <option value="사용자">사용자</option>
              </select>
            </div>
            <div>
              <label className={labelCls} style={labelStyle}>진행상태</label>
              <select value={form.status} onChange={(e) => f("status", e.target.value)}
                className={selectCls} style={inputStyle}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls} style={labelStyle}>중요도</label>
              <select value={form.importance} onChange={(e) => f("importance", e.target.value)}
                className={selectCls} style={inputStyle}>
                <option value="상">상</option>
                <option value="중">중</option>
                <option value="하">하</option>
              </select>
            </div>
          </div>

          {/* 메뉴명(경로) */}
          <div>
            <label className={labelCls} style={labelStyle}>메뉴명(경로)</label>
            <input value={form.menuPath} onChange={(e) => f("menuPath", e.target.value)}
              placeholder="예. 관리자 > 회원관리 > 회원목록"
              className={inputBase} style={inputStyle} />
          </div>

          {/* 요구사항명 */}
          <div>
            <label className={labelCls} style={labelStyle}>요구사항명 *</label>
            <input value={form.name} onChange={(e) => f("name", e.target.value)}
              placeholder="요구사항명을 입력하세요" required
              className={inputBase} style={inputStyle} />
          </div>

          {/* 상세 요구사항 */}
          <div>
            <label className={labelCls} style={labelStyle}>상세 요구사항</label>
            <textarea value={form.detail} onChange={(e) => f("detail", e.target.value)}
              placeholder="상세 요구사항을 입력하세요" rows={4}
              className="w-full px-3.5 py-2.5 rounded-[10px] border text-[13px] outline-none resize-none"
              style={inputStyle} />
          </div>

          {/* 검토 사항 */}
          <div>
            <label className={labelCls} style={labelStyle}>검토 사항</label>
            <textarea value={form.review} onChange={(e) => f("review", e.target.value)}
              placeholder="검토 내용을 입력하세요" rows={3}
              className="w-full px-3.5 py-2.5 rounded-[10px] border text-[13px] outline-none resize-none"
              style={inputStyle} />
          </div>

          {/* 확정 사항 */}
          <div>
            <label className={labelCls} style={labelStyle}>확정 사항</label>
            <textarea value={form.confirmed} onChange={(e) => f("confirmed", e.target.value)}
              placeholder="확정된 내용을 입력하세요" rows={3}
              className="w-full px-3.5 py-2.5 rounded-[10px] border text-[13px] outline-none resize-none"
              style={inputStyle} />
          </div>

          {/* 관련 문서 */}
          <div>
            <label className={labelCls} style={labelStyle}>관련 문서</label>
            <div className="rounded-[10px] border p-3 flex flex-col gap-2" style={{ borderColor: "#e2e5ec" }}>
              {files.length > 0 && (
                <ul className="flex flex-col gap-1.5">
                  {files.map((file) => (
                    <li key={file.url} className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-[8px]"
                      style={{ background: "#f8f9fb" }}>
                      <a href={file.url} target="_blank" rel="noreferrer"
                        className="text-[12.5px] font-medium truncate hover:underline"
                        style={{ color: "#4338ca" }}>
                        📎 {file.name}
                      </a>
                      <button type="button" onClick={() => removeFile(file.url)}
                        className="shrink-0 text-[12px] font-bold"
                        style={{ color: "#9298a8" }}>✕</button>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex items-center justify-center gap-2 h-9 rounded-[9px] border text-[13px] font-semibold transition-colors disabled:opacity-60"
                style={{ borderColor: "#d1d5e0", color: "#6b7180", borderStyle: "dashed" }}>
                {uploading ? "업로드 중..." : "+ 파일 추가"}
              </button>
              <input ref={fileInputRef} type="file" multiple className="hidden"
                onChange={handleFileChange} />
            </div>
          </div>

          {/* 요청자 / 요청일자 / 처리기한 */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls} style={labelStyle}>요청자</label>
              <input value={form.requester} onChange={(e) => f("requester", e.target.value)}
                placeholder="요청자 이름"
                className={inputBase} style={inputStyle} />
            </div>
            <div>
              <label className={labelCls} style={labelStyle}>요청일자</label>
              <input type="date" value={form.requestDate} onChange={(e) => f("requestDate", e.target.value)}
                className={inputBase} style={inputStyle} />
            </div>
            <div>
              <label className={labelCls} style={labelStyle}>처리 기한</label>
              <input type="date" value={form.dueDate} onChange={(e) => f("dueDate", e.target.value)}
                className={inputBase} style={inputStyle} />
            </div>
          </div>

          {/* 접수자 / 완료 목표일자 / 진척률 */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls} style={labelStyle}>접수자</label>
              <input value={form.receiver} onChange={(e) => f("receiver", e.target.value)}
                placeholder="담당자 이름"
                className={inputBase} style={inputStyle} />
            </div>
            <div>
              <label className={labelCls} style={labelStyle}>완료 목표일자</label>
              <input type="date" value={form.targetDate} onChange={(e) => f("targetDate", e.target.value)}
                className={inputBase} style={inputStyle} />
            </div>
            <div>
              <label className={labelCls} style={labelStyle}>진척률 (%)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number" min={0} max={100}
                  value={form.progress}
                  onChange={(e) => {
                    const v = Math.min(100, Math.max(0, Number(e.target.value)));
                    setForm((p) => ({ ...p, progress: v }));
                  }}
                  className={inputBase}
                  style={inputStyle} />
                <span className="text-[13px]" style={{ color: "#9298a8" }}>%</span>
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
