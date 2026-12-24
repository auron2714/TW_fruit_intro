"use client";

import { useState } from "react";

const NAV_LINKS = [
  { href: "/#fruits", label: "旬果選集", sub: "FRUITS" },
  { href: "/#terroir", label: "產地風土", sub: "TERROIR" },
  { href: "/#calendar", label: "四季曆", sub: "CALENDAR" },
  { href: "/game", label: "小遊戲", sub: "GAME" },
  { href: "/#footer", label: "關於本誌", sub: "ABOUT" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#d8d1c5] bg-[#f6f2ea]/95 backdrop-blur">
      {/* Subtle Magazine Top Strip */}
      <div className="hidden border-b border-[#d8d1c5]/70 sm:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-1.5 text-[10px] tracking-[0.26em] text-[#6e675d]">
          <span>ISSUE 014 · 台灣四季水果特集</span>
          <span>TAIWAN FRUIT JOURNAL · EST. 2026</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Brand Masthead */}
        <a href="/#top" className="group flex items-baseline gap-3">
          <span className="font-serif text-2xl font-semibold tracking-[0.2em] text-[#252320] transition group-hover:text-[#b95d42]">
            果物誌
          </span>
          <span className="hidden h-3.5 w-px bg-[#d8d1c5] sm:inline-block" />
          <span className="hidden text-[11px] tracking-[0.28em] text-[#6e675d] sm:inline-block">
            KUDAMONO
          </span>
        </a>

        {/* Desktop Nav */}
        <nav
          className="hidden items-center gap-8 md:flex"
          aria-label="主導覽列"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group flex flex-col items-center gap-0.5 text-[#252320] transition hover:text-[#b95d42]"
            >
              <span className="text-xs tracking-[0.2em]">{link.label}</span>
              <span className="text-[9px] tracking-[0.2em] text-[#6e675d] transition group-hover:text-[#b95d42]">
                {link.sub}
              </span>
            </a>
          ))}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "關閉選單" : "開啟選單"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-1.5 border border-[#d8d1c5] text-[#252320] transition hover:border-[#252320] md:hidden"
        >
          <span
            className={`h-px w-4 bg-[#252320] transition ${
              menuOpen ? "translate-y-[3.5px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-px w-4 bg-[#252320] transition ${
              menuOpen ? "-translate-y-[3.5px] -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <nav
          className="border-t border-[#d8d1c5] bg-[#fbf9f4] px-6 py-4 md:hidden"
          aria-label="手機版導覽列"
        >
          <ul className="divide-y divide-[#d8d1c5]">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-3.5 text-sm tracking-[0.18em] text-[#252320] transition hover:text-[#b95d42]"
                >
                  <span>{link.label}</span>
                  <span className="text-[10px] tracking-[0.22em] text-[#6e675d]">
                    {link.sub}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
