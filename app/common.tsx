'use client';
import { useEffect, useState } from 'react';
import { ArrowUp, Check, Copy, Mail, Menu, X } from 'lucide-react';
const nav = [
  ['home', '首页'],
  ['projects', '精选项目'],
  ['experience', '个人经历'],
  ['awards', '竞赛荣誉'],
  ['skills', '技术能力'],
];
export function Header({ project = false }: { project?: boolean }) {
  const [active, set] = useState(project ? 'projects' : 'home'),
    [open, toggle] = useState(false);
  useEffect(() => {
    if (project) return;
    const update = () => {
      const current = nav
        .filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? 9999) < 160)
        .pop();
      set(current?.[0] || 'home');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [project]);
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="/#home" onClick={() => toggle(false)}>
          <img alt="" src="/w.svg" />
          吴添强
        </a>
        <nav className={open ? 'open' : ''}>
          {nav.map(([id, n]) => (
            <a
              key={id}
              href={'/#' + id}
              aria-current={id === active ? 'location' : undefined}
              onClick={() => toggle(false)}
            >
              {n}
            </a>
          ))}
        </nav>
        <a className="contact" href="#contact" onClick={() => toggle(false)}>
          <Mail size={17} />
          联系我
        </a>
        <button
          className="menu"
          aria-label="切换导航"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export const email = 'wutianqiangc@163.com';
export function Footer() {
  const [copied, change] = useState(false);
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="row">
          <div>
            <h2>联系我</h2>
            <p>2027 年 1 月可到岗，每周 5 天，可实习 6 个月以上。</p>
          </div>
          <div className="actions">
            <a href={'mailto:' + email} className="btn primary">
              <Mail />
              {email}
            </a>
            <button
              aria-label="复制邮箱"
              title="复制邮箱"
              className="btn"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(email);
                  change(true);
                  setTimeout(() => change(false), 1800);
                } catch {
                  prompt('复制邮箱', email);
                }
              }}
            >
              {copied ? <Check /> : <Copy />}
            </button>
          </div>
        </div>
        <div className="row legal">
          © 2026 吴添强{' '}
          <a href="#home">
            回到顶部 <ArrowUp size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
export const projects = {
  sc2: {
    name: '星际争霸 II 回放分析系统',
    en: 'SC2 REPLAY QA',
    time: '2026.10 – 2026.12',
    desc: '用自然语言查询比赛回放，追问另一位玩家的数据，并核对每个数字的来源。',
    stack: ['LangGraph', 'LangChain', 'Qwen3', 'LoRA'],
  },
  argo: {
    name: 'Argo 个人学习辅导 Agent',
    en: 'ARGO LEARNING AGENT',
    time: '2026.05 – 2026.07',
    desc: '让学习助手记住上次的进度和卡点，结合个人笔记，用小实验引导下一次学习。',
    stack: ['OpenClaw', 'Node.js', 'MCP', 'ChromaDB'],
  },
};
export type Key = keyof typeof projects;
export function Tags({ list }: { list: string[] }) {
  return (
    <div className="tags">
      {list.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
