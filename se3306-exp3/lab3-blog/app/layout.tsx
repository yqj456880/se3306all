// app/layout.tsx (应为完整代码)
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css"; // 全局样式在这里导入，路径正确

export const metadata: Metadata = {
  title: "我的博客",
  description: "用 Next.js 做的全栈博客",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <nav className="p-4 border-b flex gap-4">
          <Link href="/">首页</Link>
          <Link href="/about">关于</Link>
          <Link href="/new">写文章</Link>
        </nav>
        <main className="max-w-2xl mx-auto p-4">{children}</main>
        <footer className="text-center p-4 text-sm text-gray-500">
          © 2026 我的博客
        </footer>
      </body>
    </html>
  );
}