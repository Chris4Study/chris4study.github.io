'use client';
import { Header, Footer, projects, Tags, type Key } from '../common';
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  ChevronsRight,
  ChevronRight,
  ChevronLeft,
  Check,
  Bot,
  Workflow,
  ExternalLink,
  Play,
  Pause,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export function Case({
  id, children, intro,
}: { id: Key; children: ReactNode; intro?: ReactNode }) {
  const p = projects[id],
    other = id === 'sc2' ? 'argo' : 'sc2';
  return (
    <>
      <Header project />
      <main className={'case ' + id} id="home">
        <div className="caseTop">
          <div className="wrap">
            <a href="/#projects" className="back">
              <ArrowLeft size={16} />
              返回精选项目
            </a>
            <div className="caseIntro">
              <div>
                <small>
                  {p.en}　 /　 {p.time}
                </small>
                {intro ?? (
                  <>
                    <h1>{p.name}</h1>
                    <p>{id === 'argo'
                      ? '换个会话，学习进度就丢了。为了解决这个问题，我基于 OpenClaw 开发了个人学习助手，让它记住卡点，先引导实验，再根据反馈继续讲解。'
                      : p.desc}</p>
                    <Tags list={p.stack} />
                  </>
                )}
              </div>
              <img src={'/' + id + '.webp'} alt="" />
            </div>
          </div>
        </div>
        <div className="wrap">
          {children}
          <a className="nextCase row" href={'/projects/' + other + '/'}>
            <div>
              <small>另一个项目</small>
              <h3>{projects[other].name}</h3>
            </div>
            <ArrowRight />
          </a>
        </div>
      </main>
      <Footer />
    </>
  );
}
export function Section({
  id,
  title,
  sub,
  children,
}: {
  id: string;
  title: string;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="part">
      <h2>{title}</h2>
      {sub && <p className="sub">{sub}</p>}
      {children}
    </section>
  );
}
export function Tabs({
  list,
  current,
  onChange,
}: {
  list: string[];
  current: number;
  onChange: (i: number) => void;
}) {
  return (
    <div className="choices">
      {list.map((s, i) => (
        <button key={s} aria-pressed={current === i} onClick={() => onChange(i)}>
          {s}
        </button>
      ))}
    </div>
  );
}
export type Step = {
  label: string;
  question: string;
  answer: ReactNode;
  process: string[][];
  detail?: ReactNode;
  extra?: ReactNode;
};
export function Demo({
  name,
  steps,
  index,
  setIndex,
  reset,
  children,
}: {
  name: string;
  steps: Step[];
  index: number;
  setIndex: (i: number) => void;
  reset: () => void;
  children?: ReactNode;
}) {
  const [full, expand] = useState(false),
    [playing, play] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const step = steps[index],
    last = index === steps.length - 1;
  const go = (i: number) => {
    play(false);
    setIndex(i);
  };
  useEffect(() => {
    if (!playing) return;
    if (last) {
      play(false);
      return;
    }
    const timer = setTimeout(() => setIndex(index + 1), 5600);
    return () => clearTimeout(timer);
  }, [index, playing, last, setIndex]);
  useEffect(() => {
    if (!full) return;
    const node = root.current!;
    const siblings: HTMLElement[] = [];
    for (
      let child: HTMLElement | null = node;
      child && child !== document.body;
      child = child.parentElement
    ) {
      for (const el of child.parentElement!.children)
        if (el !== child && el instanceof HTMLElement && !el.inert) {
          siblings.push(el);
          el.inert = true;
        }
    }
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        expand(false);
        play(false);
      }
      if ((e.target as HTMLElement)?.matches('select,input')) return;
      if (e.key === 'ArrowRight' && index < steps.length - 1) go(index + 1);
      if (e.key === 'ArrowLeft' && index > 0) go(index - 1);
    };
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = '';
      siblings.forEach((el) => (el.inert = false));
      window.removeEventListener('keydown', key);
    };
  }, [full, index]);
  return (
    <div
      ref={root}
      id="demo"
      className={'demo' + (full ? ' full' : '')}
      role={full ? 'dialog' : undefined}
      aria-modal={full || undefined}
      aria-label={name + ' 互动演示'}
    >
      <div className="demoInner">
        <div className="row demoTitle">
          <div>
            <h2>{name === 'Argo' ? '互动演示' : '回放问答'}</h2>
            <small>{name === 'Argo' ? '预设学习情境 · 模拟对话' : '真实回放数据 · 预设对话'}</small>
          </div>
          <button
            className="btn"
            ref={toggle}
            onClick={() => {
              expand(!full);
              toggle.current?.focus();
            }}
          >
            {full ? <Minimize2 /> : <Maximize2 />}
            {full ? '退出演示' : '演示模式'}
          </button>
        </div>
        <div className="shell">
          <Tabs list={steps.map((s) => s.label)} current={index} onChange={go} />
          <div className="workspace">
            <div className="chat" onChangeCapture={() => play(false)} onClickCapture={() => play(false)}>
              {children}
              <div aria-live="polite" key={index} className="exchange">
                <div className="question">{step.question}</div>
                <div className="agent">
                  <Bot size={19} />
                  {name}
                </div>
                <div className="answer">{step.answer}</div>
                {step.extra}
                {step.detail}
              </div>
            </div>
            <div className="trace">
              <h4>
                <Workflow size={18} />
                执行流程
              </h4>
              <ol key={index}>
                {step.process.map(([title, body], n) => (
                  <li style={{ animationDelay: n * 180 + 'ms' }} key={title}>
                    <i>
                      <Check size={13} />
                    </i>
                    <b>{title}</b>
                    <p>{body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="row controls">
            <div>
              <button
                title="重新演示"
                aria-label="重新演示"
                onClick={() => {
                  play(false);
                  reset();
                }}
              >
                <RotateCcw />
              </button>
              <button
                className="auto"
                onClick={() => {
                  if (last) setIndex(0);
                  play(!playing);
                }}
              >
                {playing ? <Pause /> : <Play />}
                {playing ? '暂停' : '自动播放'}
              </button>
            </div>
            <div>
              <button disabled={!index} aria-label="上一步" onClick={() => go(index - 1)}>
                <ChevronLeft />
              </button>
              <span>
                {index + 1} / {steps.length}
              </span>
              <button
                className="btn primary"
                onClick={() => {
                  if (last) {
                    play(false);
                    reset();
                  } else go(index + 1);
                }}
              >
                {last ? '从头体验' : steps[index + 1].label}
                {last ? <RotateCcw /> : <ChevronRight />}
              </button>
            </div>
          </div>
        </div>
        {full && <small className="shortcut">← → 切换步骤　 ·　Esc 退出</small>}
      </div>
    </div>
  );
}
export type Graph = { label: string; file?: string; nodes: string[][] };
export function Architecture({ graphs }: { graphs: Graph[] }) {
  const [g, choose] = useState(0),
    [i, select] = useState(0);
  const { nodes, file } = graphs[g];
  return (
    <Section
      id="architecture"
      title="系统架构"
      sub="切换流程，选择节点查看每一步的输入、输出和设计取舍。"
    >
      <Tabs
        list={graphs.map((x) => x.label)}
        current={g}
        onChange={(n) => {
          choose(n);
          select(0);
        }}
      />
      <div className="graph">
        <div className="path">
          {nodes.map(([name], n) => (
            <div key={name} className={n <= i ? 'visited' : ''}>
              <button aria-pressed={i === n} onClick={() => select(n)}>
                <small>0{n + 1}</small>
                {name}
              </button>
              {n < nodes.length - 1 && <ChevronsRight />}
            </div>
          ))}
        </div>
        <div className="explain" aria-live="polite">
          <h3>{nodes[i][0]}</h3>
          <p>{nodes[i][1]}</p>
          <div className="row">
            {file ? (
              <a href={'/diagrams/' + file + '.png'} target="_blank" rel="noreferrer">
                查看完整架构图 <ExternalLink size={15} />
              </a>
            ) : (
              <span />
            )}
            <button onClick={() => select((i + 1) % nodes.length)}>
              {i === nodes.length - 1 ? '回到起点' : '下一节点'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </Section>
  );
}
export function Notes({ items }: { items: string[][] }) {
  return (
    <div className="notes">
      {items.map(([title, text]) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}
