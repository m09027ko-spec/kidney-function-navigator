"use client";

import Link from "next/link";

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-blue-600 font-bold text-lg">腎機能指標ナビ</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-gray-600">
          <Link href="/purpose" className="hover:text-blue-600 transition-colors">
            用途から見る
          </Link>
          <Link href="/input" className="hover:text-blue-600 transition-colors">
            新規計算
          </Link>
          <Link href="/formula" className="hover:text-blue-600 transition-colors">
            計算式
          </Link>
        </nav>
      </div>
    </header>
  );
}
