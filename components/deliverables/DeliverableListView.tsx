"use client";

import { useRef, useState } from "react";

export type DeliverableItem = {
  id: string;
  projectId: string;
  sortOrder: number;
  name: string;
  description?: string | null;
  templateFile?: string | null;
  outputFile?: string | null;
  outputLink?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

type FileEntry = { name: string; url: string };

function parseFile(raw?: string | null): FileEntry | null {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

const COL_GRID = "40px 60px 0.6fr 0.6fr 2.2fr 0.6fr 0.6fr";
const HEADERS  = ["", "순번", "산출물명", "샘플서식 다운로드", "산출물 설명", "산출물 파일", "링크"];

const cellBase: React.CSSProperties = {
  borderRight: "1px solid #e8eaf0",
  display: "flex",
  alignItems: "center",
  padding: "0 12px",
  minHeight: 52,
  boxSizing: "border-box",
};
const cellLast: React.CSSProperties = { ...cellBase, borderRight: "none" };

function FileCell({
  file,
  editing,
  onUpload,
  onRemove,
  placeholder,
}: {
  file: FileEntry | null;
  editing: boolean;
  onUpload: (f: FileEntry) => void;
  onRemove: () => void;
  placeholder: string;
}) {
  const [uploading, setUploading] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("files", f);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const data = await res.json();
      onUpload(data.files[0]);
    }
    setUploading(false);
    e.target.value = "";
  }

  if (!editing) {
    if (!file) return <span style={{ color: "#c0c5d0", fontSize: 12 }}>-</span>;
    return (
      <a href={file.url} download={file.name}
        className="flex items-center text-[12.5px] font-semibold hover:underline truncate max-w-full"
        style={{ color: "#4338ca" }}
        onClick={(e) => e.stopPropagation()}>
        <span className="truncate">{file.name}</span>
      </a>
    );
  }

  return (
    <div className="flex flex-col gap-1 w-full">
      {file ? (
        <div className="flex items-center gap-1.5">
          <a href={file.url} download={file.name}
            className="text-[12px] font-semibold truncate flex-1 hover:underline"
            style={{ color: "#4338ca" }}
            onClick={(e) => e.stopPropagation()}>
            {file.name}
          </a>
          <button type="button" onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="text-[11px] shrink-0" style={{ color: "#e11d48" }}>✕</button>
        </div>
      ) : (
        <button type="button"
          onClick={(e) => { e.stopPropagation(); ref.current?.click(); }}
          className="text-[12px] font-semibold px-2.5 py-1 rounded-[7px] border w-full text-left"
          style={{ borderColor: "#d1d5e0", color: "#6b7180", borderStyle: "dashed" }}>
          {uploading ? "업로드 중..." : placeholder}
        </button>
      )}
      <input ref={ref} type="file" className="hidden" onChange={handleChange} />
    </div>
  );
}

export function DeliverableListView({
  items,
  editingId,
  draft,
  setDraft,
  onStartEdit,
  onCancel,
  onSave,
  onDelete,
}: {
  items: DeliverableItem[];
  projectId: string;
  editingId: string | null;
  draft: DeliverableItem | null;
  setDraft: React.Dispatch<React.SetStateAction<DeliverableItem | null>>;
  onStartEdit: (item: DeliverableItem) => void;
  onCancel: () => void;
  onSave: (item: DeliverableItem) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="px-7 pb-8">
      <div className="bg-white border rounded-[15px] overflow-hidden" style={{ borderColor: "#ebedf2" }}>

        {/* 헤더 */}
        <div className="hidden md:grid text-[11.5px] font-bold border-b"
          style={{ gridTemplateColumns: COL_GRID, background: "#f8f9fb", borderColor: "#eef0f4", color: "#1a1e2b" }}>
          {HEADERS.map((h, i, arr) => (
            <div key={i} className="flex items-center justify-center py-3 px-3 text-center"
              style={{ borderRight: i < arr.length - 1 ? "1px solid #e8eaf0" : "none" }}>
              {h}
            </div>
          ))}
        </div>

        {/* 목록 */}
        {items.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: "#9298a8" }}>
            항목 추가 버튼을 눌러 산출물을 등록하세요.
          </div>
        ) : (
          items.map((item, index) => {
            const isEditing = editingId === item.id;
            const rowDraft = isEditing && draft ? draft : item;
            const templateFile = parseFile(rowDraft.templateFile);
            const outputFile   = parseFile(rowDraft.outputFile);

            return (
              <div
                key={item.id}
                onClick={() => { if (!isEditing) onStartEdit(item); }}
                className="hidden md:grid transition-colors"
                style={{
                  gridTemplateColumns: COL_GRID,
                  borderBottom: "1px solid #f2f3f7",
                  alignItems: "center",
                  background: isEditing ? "#fafbff" : undefined,
                  cursor: isEditing ? "default" : "pointer",
                }}
              >
                {/* 체크박스 */}
                <div style={{ ...cellBase, justifyContent: "center" }}>
                  <input
                    type="checkbox"
                    checked={isEditing}
                    onChange={(e) => {
                      e.stopPropagation();
                      if (isEditing) onCancel();
                      else onStartEdit(item);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-4 h-4 rounded cursor-pointer accent-indigo-600"
                  />
                </div>

                {/* 순번 */}
                <div style={{ ...cellBase, justifyContent: "center", color: "#9298a8", fontSize: 13, fontWeight: 600 }}>
                  {index + 1}
                </div>

                {/* 산출물명 */}
                <div style={{ ...cellBase, padding: isEditing ? "10px 12px" : "0 12px" }}>
                  {isEditing ? (
                    <input
                      autoFocus
                      value={rowDraft.name}
                      onChange={(e) => setDraft((p) => p ? { ...p, name: e.target.value } : p)}
                      placeholder="산출물명을 입력하세요"
                      className="w-full h-9 px-3 rounded-[8px] border text-[13px] outline-none"
                      style={{ borderColor: "#d1d5e0", color: "#242a38" }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span style={{ fontWeight: 600, fontSize: 13.5, color: item.name ? "#1a1e2b" : "#c0c5d0" }}>
                      {item.name || "미입력"}
                    </span>
                  )}
                </div>

                {/* 샘플서식 다운로드 */}
                <div style={{ ...cellBase, padding: isEditing ? "10px 12px" : "0 12px" }}>
                  <FileCell
                    file={templateFile}
                    editing={isEditing}
                    onUpload={(f) => setDraft((p) => p ? { ...p, templateFile: JSON.stringify(f) } : p)}
                    onRemove={() => setDraft((p) => p ? { ...p, templateFile: null } : p)}
                    placeholder="+ 서식 파일 업로드"
                  />
                </div>

                {/* 산출물 설명 */}
                <div style={{ ...cellBase, padding: isEditing ? "10px 12px" : "0 12px" }}>
                  {isEditing ? (
                    <input
                      value={rowDraft.description ?? ""}
                      onChange={(e) => setDraft((p) => p ? { ...p, description: e.target.value } : p)}
                      placeholder="산출물에 대한 설명을 입력하세요"
                      className="w-full h-9 px-3 rounded-[8px] border text-[13px] outline-none"
                      style={{ borderColor: "#d1d5e0", color: "#4b5162" }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span style={{ fontSize: 13, color: item.description ? "#6b7180" : "#c0c5d0" }}>
                      {item.description || "-"}
                    </span>
                  )}
                </div>

                {/* 산출물 파일 */}
                <div style={{ ...cellBase, padding: isEditing ? "10px 12px" : "0 12px" }}>
                  <FileCell
                    file={outputFile}
                    editing={isEditing}
                    onUpload={(f) => setDraft((p) => p ? { ...p, outputFile: JSON.stringify(f) } : p)}
                    onRemove={() => setDraft((p) => p ? { ...p, outputFile: null } : p)}
                    placeholder="+ 파일 첨부"
                  />
                </div>

                {/* 링크 */}
                <div style={{ ...cellLast, padding: isEditing ? "10px 12px" : "0 12px" }}>
                  {isEditing ? (
                    <input
                      value={rowDraft.outputLink ?? ""}
                      onChange={(e) => setDraft((p) => p ? { ...p, outputLink: e.target.value } : p)}
                      placeholder="https://"
                      type="url"
                      className="w-full h-9 px-3 rounded-[8px] border text-[13px] outline-none"
                      style={{ borderColor: "#d1d5e0", color: "#4b5162" }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : rowDraft.outputLink ? (
                    <a
                      href={rowDraft.outputLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-[12.5px] font-semibold hover:underline truncate max-w-full"
                      style={{ color: "#4338ca" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>🔗</span>
                      <span className="truncate">{rowDraft.outputLink.replace(/^https?:\/\//, "")}</span>
                    </a>
                  ) : (
                    <span style={{ color: "#c0c5d0", fontSize: 12 }}>-</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
