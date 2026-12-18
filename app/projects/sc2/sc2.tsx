'use client';
import { useState } from 'react';
import { Case, Demo, Section, Tabs, type Step } from '../shared';
import { Tags } from '../../common';
import { Flow, Roadmap, Outlook } from './story';
import './sc2.css';
import records from '../../replays.json';
import { ChevronDown, ShieldCheck, Play, Workflow, SlidersHorizontal } from 'lucide-react';

const replays: Record<string, Record<string, number[][]>> = records;
const metrics = ['矿物余额', '瓦斯余额', '活跃工人数'];
const field = ['minerals_current', 'vespene_current', 'workers_active_count'];
const definitions = [
  '这是当前可以花费的矿物，采集会增加余额，建造和生产会消耗余额。整局累计采集量是另一个指标。',
  '这是当前可花费的高能瓦斯余额，采集和消耗都会改变它。',
  '该字段记录活跃工人的数量，无法区分采矿、采气、建造或移动中的工人。',
];
function ReplayChart({
  records,
  metric,
  frame,
  onFrame,
}: {
  records: Record<string, number[][]>;
  metric: number;
  frame: string;
  onFrame: (s: string) => void;
}) {
  const ticks = Object.keys(records),
    index = ticks.indexOf(frame),
    rows = Object.values(records);
  const top = Math.max(1, ...rows.flatMap((pair) => pair.map((d) => d[metric])));
  const x = (i: number) => (600 * i) / (ticks.length - 1);
  const y = (i: number, p: number) => 76 - (rows[i][p][metric] / top) * 70;
  return (
    <div className="chart">
      <div className="row">
        <small>拖动选择采样帧</small>
        <div>
          {[0, 1].map((n) => (
            <span key={n}>
              P{n + 1} <strong>{rows[index][n][metric]}</strong>
            </span>
          ))}
        </div>
      </div>
      <div className="plot">
        <svg viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden>
          {[8, 42, 76].map((h) => (
            <path key={h} d={'M0 ' + h + ' h600'} stroke="#d7e2f2" strokeDasharray="4 5" />
          ))}
          {[0, 1].map((p) => (
            <polyline
              key={p}
              stroke={p ? '#00988e' : '#3464f5'}
              vectorEffect="non-scaling-stroke"
              fill="none"
              points={rows.map((_, i) => x(i) + ',' + y(i, p)).join(' ')}
            />
          ))}
          <line x1={x(index)} x2={x(index)} y1="0" y2="80" stroke="#324364" opacity=".6" />
        </svg>
        <input
          aria-label="拖动选择采样帧"
          aria-valuetext={'第 ' + frame + ' 帧'}
          type="range"
          min={0}
          max={ticks.length - 1}
          value={index}
          onChange={(e) => onFrame(ticks[+e.target.value])}
        />
      </div>
      <div className="row">
        <small>{ticks[0]}</small>
        <b>第 {frame} 帧</b>
        <small>{ticks.at(-1)}</small>
      </div>
    </div>
  );
}
function Replay({ index, setIndex }: { index: number; setIndex: (i: number) => void }) {
  const [key, setKey] = useState('C_91281'),
    [frame, setFrame] = useState('6720'),
    [m, metric] = useState(0);
  const frames = Object.keys(replays[key]),
    data = replays[key][frame],
    [a, b] = data;
  const label = metrics[m],
    info = definitions[m],
    diff = b[m] - a[m],
    doc = ['m_minerals', 'm_vespene', 'm_workers'][m];
  const both =
    '玩家 1 的' +
    label +
    '为 ' +
    a[m] +
    '，玩家 2 为 ' +
    b[m] +
    '。' +
    (diff === 0 ? '双方相同。' : '玩家 ' + (diff > 0 ? '2' : '1') + ' 多 ' + Math.abs(diff) + '。');
  const evidence = (players: number[], explain = false) => (
    <details className="evidence">
      <summary>
        <ShieldCheck size={17} />
        查看原始证据
        <ChevronDown />
      </summary>
      <code>
        {key} · game_loop = {frame}
      </code>
      {players.map((n) => (
        <code key={n}>
          P{n + 1}　{field[m]} = {data[n][m]}　 event_seq = {data[n][3]}
        </code>
      ))}
      {explain && (
        <code>
          {doc} · docs/fields.md　{info}
        </code>
      )}
    </details>
  );
  const lookup = ['查询回放', 'get_stats · 第 ' + frame + ' 帧'],
    retrieve = ['检索字段说明', 'search_notes · ' + doc],
    verify = ['核验数值与来源', '事件 #' + a[3] + ' 和 #' + b[3]];
  const steps: Step[] = [
    {
      label: '按帧查询',
      question: '第 ' + frame + ' 帧，玩家 1 的' + label + '是多少？',
      answer: <>玩家 1 的{label}为 <strong>{a[m]}</strong>。</>,
      process: [
        ['识别数值问题', '玩家 1 · ' + label],
        ['确定回放与时刻', key + ' · 第 ' + frame + ' 帧'],
        ['调用 get_stats', field[m] + ' = ' + a[m]],
        ['核验来源', 'PlayerStatsEvent #' + a[3]],
      ],
      detail: evidence([0]),
    },
    {
      label: '另一方呢？',
      question: '另一方呢？',
      answer: <>同一帧，玩家 2 的{label}为 <strong>{b[m]}</strong>。</>,
      extra: (
        <p className="hint">
          上一问中，玩家 1 的{label}为 {a[m]}。本轮沿用<b>回放、帧号和指标</b>，只切换玩家。
        </p>
      ),
      process: [
        ['读取上轮状态', key + ' · ' + frame + ' · ' + label],
        ['切换玩家', '玩家 1 → 玩家 2'],
        lookup,
        ['核验来源', 'PlayerStatsEvent #' + b[3]],
      ],
      detail: evidence([1]),
    },
    {
      label: '比较双方',
      question: '双方的' + label + '相差多少？这个指标是什么意思？',
      answer: both + info,
      process: [['识别混合问题', '比较数值 + 解释指标'], lookup, retrieve, verify],
      detail: evidence([0, 1], true),
    },
    {
      label: '缺少帧号',
      question: '新开会话，查一下双方的' + label + '。',
      answer: '你想查询哪一帧？我需要双方都有记录的时间点。',
      extra: <p className="hint">新会话没有上一轮的时间信息。系统先保存问题，等你补充帧号。</p>,
      process: [
        ['开始新会话', '不继承之前的时间点'],
        ['检查必要参数', '缺少 game_loop'],
        ['暂存原问题', key + ' · 双方 · ' + label],
        ['发起澄清', '等待用户输入，不猜测数据'],
      ],
    },
    {
      label: '补充帧号',
      question: '查第 ' + frame + ' 帧。',
      answer: both,
      process: [
        ['恢复待确认问题', '查询双方的' + label],
        ['补入时间参数', 'game_loop = ' + frame],
        lookup,
        verify,
      ],
      detail: evidence([0, 1]),
    },
  ];
  const reset = () => {
    setKey('C_91281');
    setFrame('6720');
    metric(0);
    setIndex(0);
  };
  return (
    <Demo name="SC2 Replay QA" steps={steps} index={index} setIndex={setIndex} reset={reset}>
      <details className="explore">
        <summary>
          <SlidersHorizontal size={16} /> 自由探索
          <small>{key} · {index === 3 ? '待补充帧号' : '第 ' + frame + ' 帧'}</small>
          <ChevronDown size={16} />
        </summary>
        <div className="filters">
          <label>
            回放
            <select
              value={key}
              onChange={(e) => {
                const k = e.target.value;
                setKey(k);
                setIndex(0);
                setFrame(k === 'D_91297' ? '6080' : '6720');
                metric(k === 'D_91297' ? 2 : 0);
              }}
            >
              {Object.keys(replays).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            采样帧
            <select value={frame} onChange={(e) => setFrame(e.target.value)}>
              {frames.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <label>
            指标
            <select value={m} onChange={(e) => metric(+e.target.value)}>
              {metrics.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
        <ReplayChart records={replays[key]} metric={m} frame={frame} onFrame={setFrame} />
      </details>
    </Demo>
  );
}
const models = [
  [
    'Base · 原始基座',
    '4-bit Qwen3-1.7B，不挂载适配器。',
    '游戏_loop: 6720，玩家2的矿物余额是：100000。矿物余额是指该时刻玩家当前可花费的矿物余额，不是整局累计采集量。数值会随采集与花费上下波动。',
    '草稿给出 100000，统计表对应的值为 285。',
  ],
  [
    'SFT · 模板微调',
    '105 条样本，用回放工具的真实值填入固定模板。',
    'game_loop 6720 玩家2 的矿物余额是该时刻玩家当前可花费的矿物余额，不是整局累计采集量。数值会随采集与花费上下波动。（依据说明编号 1，来源 event_seq 123456）。',
    '草稿遗漏余额，来源事件 123456 也与记录不符。',
  ],
  [
    'Distill · 教师示范',
    '从 105 条 DeepSeek 示范中筛选 104 条，训练第二组 LoRA。',
    '在 game_loop 6720，玩家2的矿物是 10000，来源事件序号 C_91281。矿物余额是该时刻玩家当前可花费的矿物余额，不是整局累计采集量。该数值会随采集与花费上下波动。',
    '草稿给出 10000，并把回放编号当作事件序号。',
  ],
];
function Models() {
  const [m, select] = useState(0);
  return (
    <Section
      id="models"
      title="工具查对了，模型会答错吗？"
      sub="会。一次测试中，工具查到的矿物余额是 285，模型却写成了 100,000。我在输出前逐项核对数值和出处，草稿有误时就用工具记录重新组织回答。"
    >
      <div className="results">
        <div><strong>124</strong>项测试通过</div>
        <div><strong>21</strong>道回归题 / 版</div>
        <div><strong>24</strong>轮对话 / 版</div>
      </div>
      <details className="review">
        <summary>查看三版模型的评测与草稿对比 <ChevronDown /></summary>
        <table>
          <caption>2026 年 12 月 · Mac 本地评测</caption>
          <thead>
            <tr><th>回答版本</th><th>系统通过</th><th>采用草稿</th><th>证据回退</th></tr>
          </thead>
          <tbody>
            <tr><th>原始基座</th><td>20 / 21 题</td><td>2 轮</td><td>18 轮</td></tr>
            <tr><th>模板 SFT</th><td>21 / 21 题</td><td>7 轮</td><td>13 轮</td></tr>
            <tr><th>教师示范蒸馏</th><td>21 / 21 题</td><td>3 轮</td><td>17 轮</td></tr>
          </tbody>
        </table>
        <p>每版 21 题含追问共 24 轮。除表中两种回答方式外，还有 3 轮由规则处理、1 轮请求澄清。通过题数包含核验和回退，不能单独衡量模型能力。这组结果还无法证明蒸馏优于模板微调。</p>
        <h3>早期回归样例 · 同一问题的三份草稿</h3>
        <p>回放 C_91281 第 6720 帧，玩家 2 的矿物余额是多少？这个指标是什么意思？</p>
        <Tabs current={m} onChange={select} list={models.map((x) => x[0])} />
        <div className="model">
          <p>{models[m][1]}</p>
          <div className="two">
            <div>
              <h4>原始草稿</h4>
              <p>{models[m][2]}</p>
            </div>
            <div>
              <h4>
                <ShieldCheck size={19} /> 核验后的答案
              </h4>
              <p>
                玩家 2 的矿物余额为 <strong>285</strong>，来源事件
                #3011。这是该时刻可花费的矿物，余额随采集与花费变化。
              </p>
            </div>
          </div>
          <p>{models[m][3]}系统根据回放和字段文档重新组织答案。</p>
        </div>
      </details>
    </Section>
  );
}

function Intro() {
  return (
    <>
      <h1>星际争霸 II 回放分析 Agent</h1>
      <p>复盘比赛时，直接问「双方差多少矿？」就能查到答案和出处。在这个课题组项目中，我用 LangGraph 管理追问，用 LangChain 串联回放查询、指标检索和回答生成。</p>
      <Tags list={['LangGraph', 'LangChain', 'RAG', 'Qwen3', 'LoRA']} />
      <div className="actions">
        <a className="btn primary" href="#demo"><Play />体验问答</a>
        <a className="btn" href="#architecture"><Workflow />查看架构</a>
      </div>
    </>
  );
}

export default function SC2() {
  const [index, setIndex] = useState(0);
  return (
    <Case id="sc2" intro={<Intro />}>
      <Roadmap />
      <Replay index={index} setIndex={setIndex} />
      <Flow key={index} step={index} />
      <Models />
      <Outlook />
    </Case>
  );
}
