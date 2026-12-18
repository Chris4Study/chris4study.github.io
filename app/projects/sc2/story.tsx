'use client';

import { useState } from 'react';
import {
  ArrowRight, BookOpen, ChevronRight, Database, ExternalLink, GitFork, MessagesSquare,
  MessageCircleQuestion, ShieldCheck, Sparkles,
} from 'lucide-react';
import { Section, Tabs } from '../shared';
import records from '../../replays.json';

export function Roadmap() {
  return (
    <div className="milestones" aria-label="项目进展">
      {[
        ['demo', '基础问答', '已实现'],
        ['analysis', '态势分析', '规划中'],
        ['distillation', '专项蒸馏', '研究设想'],
      ].map(([id, name, status], i) => (
        <a href={'#' + id} key={id}>
          <b>V{i + 1}</b>
          <span>{name}</span>
          <small>{status}</small>
        </a>
      ))}
    </div>
  );
}

const nodes = [
  [MessagesSquare, '读取问题', '会话状态', '保存本局回放、玩家、帧号和指标。追问「另一方呢？」只更新玩家，切换比赛时清除旧的时间条件。'],
  [GitFork, '选择路线', 'LangGraph', '先识别用户要查数、问含义，还是两者都要。LangGraph 根据识别结果和参数完整性选择下一步。'],
  [Database, '查询回放', 'get_stats', '我用 sc2reader 解析比赛事件。比较双方时，工具只读取两人都有记录的采样帧，返回数值、差值和原始事件序号。'],
  [BookOpen, '检索指标', 'search_notes', '用 BGE 检索字段说明，按已识别的指标选取对应条目。单独问含义时，无需提供比赛时刻。'],
  [MessageCircleQuestion, '请求补充', '等待用户', '若缺少必要条件，先保存原问题并追问。本轮到此结束，下一轮补齐参数后再查询。'],
  [Sparkles, '生成草稿', 'LangChain', '用 LangChain 把查询与检索组件组合成证据链。混合问题同时带上数值和字段说明，再由 Qwen3-1.7B 组织回答。'],
  [ShieldCheck, '核验回答', '证据回退', '程序逐项核对玩家、数值和来源。发现草稿与证据不符时，保留草稿供排查，向用户返回根据证据整理的答案。'],
] as const;

export function Flow({ step }: { step: number }) {
  const waiting = step === 3;
  const active = waiting ? [0, 1, 4] : step === 2 ? [0, 1, 2, 3, 5, 6] : [0, 1, 2, 5, 6];
  const [selected, select] = useState([2, 0, 3, 4, 0][step]);
  const next = active[active.indexOf(selected) + 1] ?? active[0];
  const context = ['按帧查数', '继承上轮条件', '比较数值并解释指标', '缺少时间条件', '补齐条件后继续查询'][step];
  function node(n: number) {
    const [Icon, title, label] = nodes[n];
    return (
      <button className={active.includes(n) ? 'used' : ''} aria-pressed={selected === n} onClick={() => select(n)}>
        <Icon size={19} />
        <span>{title}<small>{label}</small></span>
      </button>
    );
  }
  return (
    <Section id="architecture" title="一次提问会调用哪些工具？"
      sub="LangGraph 根据问题决定下一步，LangChain 把所需的工具和回答模型串起来。蓝色节点标出本轮路径，点击可查看实现细节。">
      <div className="graph">
        <div className="row routeCaption">
          <span>第 {step + 1} 轮 · {context}</span>
          <a href="#demo">切换对话 <ArrowRight size={15} /></a>
        </div>
        <div className="flowMap">
          {node(0)}<ChevronRight />{node(1)}<ChevronRight />
          <div>{node(2)}{node(3)}{node(4)}</div>
          <ChevronRight />{node(5)}<ChevronRight />{node(6)}
        </div>
        <div className="explain" aria-live="polite">
          <h3>{nodes[selected][1]} · {nodes[selected][2]}</h3>
          <p>{nodes[selected][3]}</p>
          <div className="row">
            <a href="/diagrams/system.png" target="_blank" rel="noreferrer">
              查看完整架构图 <ExternalLink size={15} />
            </a>
            <button onClick={() => select(next)}>
              {next === 0 ? '回到起点' : '下一节点'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </Section>
  );
}

const samples = Object.entries(records.C_91281)
  .filter(([f]) => +f >= 4480 && +f <= 6720)
  .map(([f, pair]) => ({ frame: +f, workers: [pair[0][2], pair[1][2]] }));

function Trend({ view }: { view: number }) {
  const x = (f: number) => 40 + (f - 4480) / 2240 * 472;
  const y = (v: number) => 184 - (v - 20) * 10;
  const colors = ['#245ff4', '#008779'];
  return (
    <div className="trend">
      <h3>活跃工人数</h3>
      <div className="legend">
        {colors.map((color, i) => (
          <span key={color} style={{ color }}>玩家 {i + 1}　<b>22 → {samples.at(-1)!.workers[i]}</b></span>
        ))}
      </div>
      <svg viewBox="0 0 550 230" role="img" aria-label="第 4480 到 6720 帧，玩家 1 活跃工人数从 22 升至 35，最后为 34，玩家 2 从 22 升至 25。">
        {view > 0 && <rect x={view === 1 ? 40 : x(5440)} width={view === 1 ? x(5440) - 40 : 512 - x(5440)}
          y="16" height="168" rx="6" fill="#e6efff" />}
        {[20, 25, 30, 35].map((v) => (
          <g key={v}>
            <line x1="40" x2="512" y1={y(v)} y2={y(v)} stroke="#cbd9eb" strokeDasharray="5 5" />
            <text x="29" y={y(v) + 5} textAnchor="end">{v}</text>
          </g>
        ))}
        {[4480, 5440, 6720].map((f) => (
          <text key={f} x={x(f)} y="214" textAnchor="middle">{f}</text>
        ))}
        {colors.map((color, i) => (
          <g key={color} stroke={color} fill="white">
            <polyline points={samples.map((s) => x(s.frame) + ',' + y(s.workers[i])).join(' ')}
              fill="none" strokeWidth="3.5" strokeLinejoin="round" strokeDasharray={i ? '8 5' : undefined} />
            {samples.map((s) => (
              <circle key={s.frame} cx={x(s.frame)} cy={y(s.workers[i])} r="4" strokeWidth="2.5">
                <title>{'第 ' + s.frame + ' 帧 · 玩家 ' + (i + 1) + ' · ' + s.workers[i] + ' 人'}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>
      <small>回放 C_91281 · 横轴为比赛帧号，圆点为双方共同采样时刻</small>
    </div>
  );
}

const scenarios = [
  ['区间统计', '两人的工人数量怎样变化？', '第 4480 帧，双方各有 22 名活跃工人。到第 6720 帧，玩家 1 净增 12 人，玩家 2 净增 3 人。', '工人增长更快，能说明经济发展更好吗？'],
  ['经济分析', '谁在更快地扩充经济？', '第 4480 至 5440 帧，玩家 1 的活跃工人数从 22 增至 35，玩家 2 从 22 增至 23。玩家 1 更有可能在优先扩充经济。', '活跃工人也可能在建造或移动。判断实际收入还要看采集速率和资源消耗。'],
  ['态势推理', '玩家 1 准备进攻了吗？', '第 5440 至 6720 帧，玩家 1 的活跃工人数在 33 至 35 人间波动。回放还记录了 4 个蟑螂作战单位生成，说明玩家正在补充兵力。', '增兵也可能是为了防守。还要结合部队去向和交战位置，才能判断是否有进攻迹象。'],
];

export function Outlook() {
  const [view, select] = useState(0);
  return (
    <>
      <section id="analysis" className="part">
        <div className="phase">V2　态势分析 <span>规划中</span></div>
        <h2>多 20 矿，经济就更好吗？</h2>
        <p className="sub">回到示例比赛的第 6720 帧。玩家 2 有 285 矿，玩家 1 有 265 矿。余额只反映这一刻能花多少钱。要了解双方如何发展，还得往前看一段时间。</p>
        <div className="graph outlook">
          <Trend view={view} />
          <div className="reading">
            <Tabs list={scenarios.map((s) => s[0])} current={view} onChange={select} />
            <div aria-live="polite">
              <h3>{scenarios[view][1]}</h3>
              <p>{scenarios[view][2]}</p>
              <p>{scenarios[view][3]}</p>
            </div>
            <small>交互原型 · 真实回放数据，分析为预设示例</small>
          </div>
        </div>
      </section>
      <section id="distillation" className="part">
        <div className="phase">V3　专项蒸馏 <span>研究设想</span></div>
        <h2>小模型如何分析资源分配？</h2>
        <p className="sub">查余额时，工具已经给出了答案。下一步我想研究更难的问题，例如，玩家手里留下大量矿物，是在为扩张做准备，还是生产能力跟不上采集速度？</p>
        <ol className="study">
          <li><h3>构建专项样本</h3><p>对齐采集速率、资源余额、生产队列和建筑事件，整理出可核验的比赛片段。</p></li>
          <li><h3>训练小模型</h3><p>由教师模型给出分析示范，人工核对依据和结论，再用 LoRA 微调 Qwen3。</p></li>
          <li><h3>用新比赛验证</h3><p>按整场比赛划分训练与测试数据，对比基座、模板微调和蒸馏模型的事实准确率与无依据推断比例。</p></li>
        </ol>
      </section>
    </>
  );
}
