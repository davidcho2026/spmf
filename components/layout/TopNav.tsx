"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { label: "대시보드", href: "" },
  { label: "WBS", href: "/wbs" },
  { label: "요구사항 정의서", href: "/requirements-def" },
  { label: "요구사항 명세서", href: "/requirements" },
  { label: "업무 TASK", href: "/tasks" },
];

export function TopNav({ projectName, projectId }: { projectName: string; projectId: string }) {
  const pathname = usePathname();

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{ background: "#ffffff", borderColor: "#eaecf1" }}
    >
      <div className="flex items-center gap-7 h-[60px] px-7">
        {/* 로고 */}
        <Link href={`/projects/${projectId}`} className="flex items-center gap-2.5 shrink-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-extrabold text-sm"
            style={{ background: "linear-gradient(135deg,#6366f1,#4338ca)" }}
          >
            P
          </div>
          <span className="font-extrabold text-[15px] tracking-tight" style={{ color: "#1e2330" }}>
            PLANORA
          </span>
        </Link>

        {/* 네비게이션 */}
        <nav className="flex items-center gap-1 h-full">
          {NAV_ITEMS.map((item) => {
            const href = `/projects/${projectId}${item.href}`;
            const active = item.href === ""
              ? pathname === `/projects/${projectId}`
              : pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={item.label}
                href={href}
                className="flex items-center h-[34px] px-[15px] rounded-[9px] text-[13.5px] font-semibold no-underline transition-colors"
                style={{
                  background: active ? "#eef0fe" : "transparent",
                  color: active ? "#4338ca" : "#5a6172",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 우측 액션 */}
        <div className="ml-auto flex items-center gap-3.5">
          <button
            className="w-[34px] h-[34px] rounded-[9px] flex items-center justify-center text-[15px]"
            style={{ background: "#f1f3f7", color: "#7a8194" }}
          >
            🔍
          </button>
          <button
            className="w-[34px] h-[34px] rounded-[9px] flex items-center justify-center text-[15px]"
            style={{ background: "#f1f3f7", color: "#7a8194" }}
          >
            🔔
          </button>
          <div
            className="w-[34px] h-[34px] rounded-full flex items-center justify-center font-bold text-[13px] text-white"
            style={{ background: "linear-gradient(135deg,#4f46e5,#7c3aed)" }}
          >
            김
          </div>
        </div>
      </div>
    </header>
  );
}
