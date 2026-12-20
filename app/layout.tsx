import './globals.css';
import './project.css';
import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: '吴添强 · AI Agent Developer',
  description:
    '上海大学人工智能硕士在读。探索星际争霸 II 回放分析系统与 Argo 个人学习辅导 Agent 的交互演示。',
  icons: { icon: '/w.svg' },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
