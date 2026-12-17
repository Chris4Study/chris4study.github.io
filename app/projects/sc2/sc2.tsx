'use client';
import { useState } from 'react';
import { Case, Demo, Architecture, Section, Notes, Tabs, type Step, type Graph } from '../shared';
import records from '../../replays.json';
import { ChevronDown, ShieldCheck } from 'lucide-react';

const replays: Record<string, Record<string, number[][]>> = records;
const metrics = ['矿物余额', '瓦斯余额', '活跃工人数'];
const field = ['minerals_current', 'vespene_current', 'workers_active_count'];
const definitions = [
  '这是当前可以花费的矿物，采集会增加余额，建造和生产会消耗余额。整局累计采集量是另一个指标。',
  '这是当前可花费的高能瓦斯余额，采集和消耗都会改变它。',
  '该字段记录活跃工人的数量，无法区分采矿、采气、建造或移动中的工人。',
];
const graphs: Graph[] = [
  {
    label: '系统总览',
    file: 'system',
    nodes: [
      [
        '解析回放',
        'sc2reader 解析 .SC2Replay 的 PlayerStatsEvent。保留帧号和来源事件序号，只在双方都有记录的共同采样帧上比较。',
      ],
      ['会话与路由', 'LangGraph 维护回放、玩家和帧号，先检查信息是否完整，再分流给对应工具。'],
      ['工具取证', 'LangChain 从统计表取数，BGE 从指标知识库检索定义。混合问题通过 LCEL 串联两种证据。'],
      ['模型生成', '共享一个 4-bit Qwen3-1.7B 基座。固定问题、证据与提示，切换 LoRA 适配器生成回答。'],
      [
        '核验输出',
        '程序核对数值和出处。草稿与证据不符时，直接按可追溯的证据回答，同时保留草稿以便分析。',
      ],
    ],
  },
  {
    label: '问答路由',
    file: 'routes',
    nodes: [
      ['识别意图', '规则和模型共同提取回放、帧号、玩家、指标及是否需要比较或解释。'],
      ['补全条件', '同一局追问可继承帧号和指标。切换回放时清空旧条件，缺少必要参数就先追问。'],
      ['选择分支', '纯数值调用 get_stats，纯解释调用 search_notes，混合问题依次使用两者。'],
      ['检查证据', '数值保留事件序号，定义保留说明编号。检查调用预算与证据完整性，不对缺失的数据插值。'],
      ['统一回答', '三条路线共享回答链，输出后更新会话状态，下一轮追问只修改用户明确改变的条件。'],
    ],
  },
  {
    label: '统一回答链',
    file: 'answer',
    nodes: [
      ['组装证据', '按问题类型组织事实表和文档片段，保留每一项的出处。'],
      ['构造提示', '问题与本轮证据一起送入提示模板。调用前检查证据是否充分、是否超出预算。'],
      ['切换模型', '基座、模板 LoRA、教师示范 LoRA 共享相同的证据与生成参数。'],
      ['解析草稿', '整理模型输出，保留原始草稿与生成记录，便于对比模型的表达与事实差异。'],
      ['证据回退', '按玩家、帧号、字段检查事实及来源事件，对没有依据的答案回退至工具记录。'],
    ],
  },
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
function Replay() {
  const [index, setIndex] = useState(0),
    [key, setKey] = useState('C_91281'),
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
  const lookup = ['查询回放', key + ' · 第 ' + frame + ' 帧'],
    retrieve = ['检索字段说明', 'BGE → ' + doc],
    verify = ['核验数值与来源', '事件 #' + a[3] + ' 和 #' + b[3]];
  const steps: Step[] = [
    {
      label: '按帧查询',
      question: '第 ' + frame + ' 帧，玩家 2 的' + label + '是多少？',
      answer: '玩家 2 的' + label + '为 ' + b[m] + '。',
      process: [
        ['识别数值问题', '玩家 2 · ' + label],
        lookup,
        ['调用 get_stats', field[m] + ' = ' + b[m]],
        ['核验来源', 'PlayerStatsEvent #' + b[3]],
      ],
      detail: evidence([1]),
    },
    {
      label: '另一方呢？',
      question: '另一方呢？',
      answer: '同一帧，玩家 1 的' + label + '为 ' + a[m] + '。',
      extra: (
        <p className="hint">
          上一问　玩家 2 的{label}为 {b[m]}。本轮沿用回放、帧号和指标。
        </p>
      ),
      process: [
        ['读取上轮状态', key + ' · ' + frame + ' · ' + label],
        ['仅切换玩家', '玩家 2 → 玩家 1'],
        lookup,
        ['核验来源', 'PlayerStatsEvent #' + a[3]],
      ],
      detail: evidence([0]),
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
      question: '新开一轮，查一下双方的' + label + '。',
      answer: '你想查询哪一帧？请提供双方都有记录的 game_loop。',
      extra: <p className="hint">本轮清空时间条件。选择上方采样帧，再点「补充帧号」。</p>,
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
      title="模型草稿与证据核验"
      sub="来自同一道回归题的三份原始草稿。固定回放 C_91281，查询第 6720 帧玩家 2 的矿物余额并解释含义。"
    >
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
      <Notes
        items={[
          [
            '自动化测试',
            '简历记录的项目阶段通过 115 项 pytest 测试，覆盖路由、回放查询、上下文继承与异常处理。',
          ],
          [
            '系统回归 · 3 × 15 题',
            '在意图回归记录中，三个版本各通过 15/15 题。这里评估包含核验和回退的完整流程，模型草稿仍可能出错。',
          ],
        ]}
      />
    </Section>
  );
}
export default function SC2() {
  return (
    <Case id="sc2">
      <Replay />
      <Architecture graphs={graphs} />
      <Models />
    </Case>
  );
}
