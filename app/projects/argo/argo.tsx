'use client';
import { useState } from 'react';
import { Case, Demo, Architecture, Section, Notes, Tabs, type Step, type Graph } from '../shared';
import { BookOpen, ArrowRight } from 'lucide-react';

const graphs: Graph[] = [
  {
    label: '辅导流程',
    nodes: [
      ['QQ Bot', 'QQ 收到消息后，通过账号和渠道绑定到 Argo。会话按渠道和用户隔离。'],
      ['Gateway', 'WSL2 Ubuntu 上用 systemd 用户服务托管 OpenClaw Gateway，异常退出后自动重启。'],
      ['恢复记忆', '启动时读取近期日记，主会话还会加载精选记忆。常设指令要求先汇报上次进度。'],
      ['选择工具', '检索个人学习资料时调用 FastMCP；需要图像、视频时，使用 Node.js 实现的媒体工具。'],
      ['引导学习', '先讲解概念，再用类比和微实验引导思考。根据反馈更新学习进度，避免直接给出完整代码。'],
    ],
  },
  {
    label: '记忆整合',
    nodes: [
      ['学习日记', '记录当天的学习内容、遇到的问题与决策，保留后续检索需要的上下文。'],
      ['Light', '每晚 22:00 通过 Gateway 的 Cron 启动 memory-core 的记忆整合，收集候选并去重。'],
      ['REM', '寻找日记中反复出现的主题和学习难点，为下一阶段提供线索。'],
      [
        'Deep',
        '结合相关性、频率、查询多样性、新鲜度、跨天重复和概念丰富度打分。综合分、召回次数、独立查询数都要达标。',
      ],
      ['下次会话', '符合条件的条目写入 MEMORY.md。近期进度仍可从日记恢复，更早的细节按需检索。'],
    ],
  },
  {
    label: 'MCP 协议',
    nodes: [
      ['启动进程', 'OpenClaw 通过 stdio 启动 Node.js 进程。媒体服务端直接实现 JSON-RPC 2.0 消息处理。'],
      ['initialize', '协商协议版本和能力，完成握手。'],
      ['tools/list', '返回三个工具的名称、描述与参数 JSON Schema，供 Agent 选择。'],
      ['tools/call', '校验并分发参数，分别处理图像生成、视频提交和视频状态查询。'],
      [
        '任务结果',
        '图像工具等待并返回 URL。视频工具先返回任务 ID，后续按 ID 查询状态，完成后再拿到结果。',
      ],
    ],
  },
];
function Lesson() {
  const [index, setIndex] = useState(0),
    [choice, choose] = useState(0),
    [days, wait] = useState(4);
  const [power, scale] = useState(2);
  const divisor = 2 ** power,
    dim = divisor ** 2,
    gap = 4 / divisor,
    weight = (100 / (1 + Math.exp(-gap))).toFixed(1);
  const stuck = choice === 0,
    problem = stuck ? '还不清楚缩放对注意力分布的影响' : '已理解分布变化，下一步推导方差';
  const feedback = (
    <div className="feedback">
      <small>选择你的实验反馈，后续内容会随之变化</small>
      <Tabs list={['还有点困惑', '我理解了']} current={choice} onChange={choose} />
    </div>
  );
  const reminder = days > 7 ? '询问是否调整学习节奏' : days > 3 ? '提醒继续学习' : '静默，不发消息';
  const steps: Step[] = [
    {
      label: '第一次学习',
      question: '为什么注意力分数要除以 √dₖ？',
      answer:
        '把注意力想成一次投票。分数差距太大，最高票就会拿走几乎所有权重。改变下方的维度，观察 [4, 8] 除以 √dₖ 后，softmax 给最高分的权重如何变化。',
      extra: (
        <div className="experiment">
          <label>
            维度 dₖ = {dim}　·　缩放因子 √dₖ = {divisor}
            <input
              type="range"
              min="1"
              max="4"
              value={power}
              onChange={(e) => scale(+e.target.value)}
              aria-label="调整注意力维度"
              aria-valuetext={'维度 ' + dim}
            />
          </label>
          <b>小实验 · 最高权重</b>
          {[
            ['原始分数 [4, 8]', 98.2],
            ['缩放后 ÷ ' + divisor, weight],
          ].map(([name, value]) => (
            <div key={name}>
              <span>{name}</span>
              <i>
                <em style={{ width: value + '%' }} />
              </i>
              {value}%
            </div>
          ))}
        </div>
      ),
      detail: feedback,
      process: [
        ['接收学习问题', 'QQ Bot → OpenClaw Gateway'],
        ['检索个人资料', 'knowledge_query · 注意力机制示例'],
        ['类比与微实验', '固定分数，比较缩放前后'],
        ['等待反馈', stuck ? '继续解释分布变化' : '进入方差推导'],
      ],
    },
    {
      label: '记录反馈',
      question: stuck ? '缩放之后，为什么最高权重降低了？' : '我明白了！缩放后两者的差距变小了。',
      answer: stuck
        ? '原来分数差为 4，缩放后差为 ' +
          gap +
          '。softmax 会把分差转换为指数比值，分差越小，两者的权重就越接近。下次我们从这个比值开始。'
        : '对。下次我们再看点积的方差为什么随维度增加，以及除以 √dₖ 如何抵消这种增长。',
      extra: feedback,
      process: [
        ['读取本轮反馈', stuck ? '还有困惑' : '已理解实验'],
        ['更新学习进度', problem],
        ['写入当日日记', 'memory/YYYY-MM-DD.md'],
        ['留下下一步', stuck ? '用指数比值解释分布' : '从独立变量求和开始'],
      ],
    },
    {
      label: '夜间整合',
      question: '22:00 · 哪些学习记录值得长期保留？',
      answer: '当日进度保留在日记里。反复出现、被不同问题多次召回且评分达标的学习偏好，才进入精选记忆。',
      extra: (
        <div className="memory">
          <p>
            <b>当日日记</b>　{problem}
          </p>
          <p>
            <b>精选记忆示例</b>　偏好先做小实验，再推导公式。
          </p>
        </div>
      ),
      process: [
        ['Cron · 22:00', '触发 OpenClaw 记忆整合'],
        ['Light · 去重', '收集近期日记与召回记录'],
        ['REM · 提炼', '识别反复出现的学习偏好'],
        ['Deep · 筛选', '按评分、召回次数与独立查询数筛选'],
      ],
    },
    {
      label: '第二天',
      question: '新会话 · 我们昨天学到哪里了？',
      answer: stuck
        ? '昨天你发现，缩放后最高权重从 98.2% 降到了 ' +
          weight +
          '%。你还想知道为什么。先算一下 exp(4) 和 exp(' +
          gap +
          ') 分别约为多少，再看看两张票的权重比。'
        : '昨天你已经理解了分差对 softmax 的影响。今天从方差开始，假设 ' +
          dim +
          ' 个相互独立、方差为 1 的乘积项相加，和的方差是多少？',
      extra: (
        <p className="hint">
          <BookOpen size={16} /> 依据昨日日记　{problem}
        </p>
      ),
      process: [
        ['建立新会话', '主会话 · 读取近期日记'],
        ['加载精选记忆', '优先采用微实验'],
        ['恢复进度', problem],
        ['调整辅导方式', stuck ? '复习昨天的卡点' : '推进到下一节'],
      ],
    },
    {
      label: '学习提醒',
      question: '距上次学习已经 ' + days + ' 天，助手会做什么？',
      answer:
        days > 7
          ? '最近时间紧吗？我们可以把一节课拆成几个五分钟的小实验。要不要调整一下学习节奏？'
          : days > 3
            ? '要继续上次的注意力实验吗？我们可以先花五分钟' +
              (stuck ? '回顾指数比值。' : '推导点积方差。')
            : '今天无需提醒。助手会在下一次进度检查时重新判断。',
      extra: (
        <label className="slider">
          未学习天数　<strong>{days} 天</strong>
          <input
            aria-label="未学习天数"
            type="range"
            min="0"
            max="14"
            value={days}
            onChange={(e) => wait(+e.target.value)}
          />
          <small>0–3 天静默　 ·　4–7 天提醒　 ·　8 天起询问调整</small>
        </label>
      ),
      process: [
        ['Heartbeat', '每 30 分钟唤醒'],
        ['进度巡检', '间隔满 24 小时后执行'],
        ['读取最近日记', '距今 ' + days + ' 天'],
        ['应用提醒规则', reminder],
      ],
    },
  ];
  return (
    <Demo
      name="Argo"
      steps={steps}
      index={index}
      setIndex={setIndex}
      reset={() => {
        setIndex(0);
        choose(0);
        wait(4);
        scale(2);
      }}
    />
  );
}
function Tools() {
  const [n, set] = useState(0);
  const calls = [
    ['initialize', 'tools/list', 'tools/call', '图像 URL'],
    ['initialize', 'tools/list', '提交视频任务', '任务 ID', '查询状态', '视频 URL'],
  ][n];
  return (
    <Section
      id="tools"
      title="手写 MCP 服务端"
      sub="用 Node.js 实现 JSON-RPC 2.0 协议。切换任务，比较两种返回方式。"
    >
      <Tabs list={['同步图像生成', '异步视频生成']} current={n} onChange={set} />
      <div className="calls">
        {calls.map((s, i) => (
          <div key={s}>
            {i > 0 && <ArrowRight size={17} />}
            <code>{s}</code>
          </div>
        ))}
      </div>
      <p>
        {n
          ? '视频生成需要更长时间。先把任务 ID 返回给 Agent，让对话继续，之后再查询进度和结果。'
          : '工具等待图像生成完成，再将可用的图像链接一次性返回给 Agent。'}
      </p>
      <Notes
        items={[
          [
            '部署与恢复',
            '用 systemd 用户服务托管 WSL2 上的 Gateway，设置异常重启。接入 QQ Bot，按渠道与用户隔离上下文。',
          ],
          [
            '长期记忆与主动提醒',
            '利用 OpenClaw 的记忆整合机制，配置每晚 Cron 和日间 Heartbeat 规则，分别处理经验提炼与学习提醒。',
          ],
        ]}
      />
    </Section>
  );
}
export default function Argo() {
  return (
    <Case id="argo">
      <Lesson />
      <Architecture graphs={graphs} />
      <Section
        id="retrieval"
        title="个人知识库"
        sub="实验代码、论文笔记、模型对比表和 OpenClaw 文档，按内容类型采用不同的切分策略。"
      >
        <div className="numbers">
          {[
            ['178', '资料条目'],
            ['384', '向量维度'],
            ['4', '资料类型'],
          ].map(([n, t]) => (
            <div key={t}>
              <strong>{n}</strong>
              {t}
            </div>
          ))}
        </div>
        <Notes
          items={[
            [
              '如何保留上下文？',
              '代码与表格整块保留，笔记和文档按章节切分。MiniLM 编码后写入 ChromaDB，FastMCP 封装的检索工具返回来源、章节和相关度。',
            ],
            [
              '为什么改用常驻 HTTP？',
              'stdio 新进程需要重新加载向量模型。改为独立常驻的 Streamable HTTP 服务后，模型可以复用，代价是需要持续占用内存。',
            ],
          ]}
        />
      </Section>
      <Tools />
    </Case>
  );
}
