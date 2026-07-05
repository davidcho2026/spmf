"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { label: "대시보드", href: "", comingSoon: true },
  { label: "WBS", href: "/wbs" },
  { label: "요구사항 정의서", href: "/requirements-def", tooltip: "제안요청서에 기재된 요구사항을 관리하는 화면입니다." },
  { label: "IA 정의서", href: "/requirements", tooltip: "Information Architecture" },
  { label: "업무 TASK", href: "/tasks" },
  { label: "산출물 관리", href: "", comingSoon: true },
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

            if (item.comingSoon) {
              return (
                <div key={item.label} className="relative group">
                  <span
                    className="flex items-center h-[34px] px-[15px] rounded-[9px] text-[13.5px] font-semibold transition-colors cursor-not-allowed select-none"
                    style={{ background: "transparent", color: "#c0c5d0" }}
                  >
                    {item.label}
                  </span>
                  <div
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50"
                    style={{ background: "#1e2330", color: "#ffffff" }}
                  >
                    준비중입니다
                    <div
                      className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-0 h-0"
                      style={{
                        borderLeft: "6px solid transparent",
                        borderRight: "6px solid transparent",
                        borderBottom: "6px solid #1e2330",
                      }}
                    />
                  </div>
                </div>
              );
            }

            return (
              <div key={item.label} className="relative group">
                <Link
                  href={href}
                  className="flex items-center h-[34px] px-[15px] rounded-[9px] text-[13.5px] font-semibold no-underline transition-colors"
                  style={{
                    background: active ? "#eef0fe" : "transparent",
                    color: active ? "#4338ca" : "#5a6172",
                  }}
                >
                  {item.label}
                </Link>
                {item.tooltip && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 top-full mt-2 px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50"
                    style={{ background: "#1e2330", color: "#ffffff" }}
                  >
                    {item.tooltip}
                    <div
                      className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-0 h-0"
                      style={{
                        borderLeft: "6px solid transparent",
                        borderRight: "6px solid transparent",
                        borderBottom: "6px solid #1e2330",
                      }}
                    />
                  </div>
                )}
              </div>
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
