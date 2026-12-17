'use client';
import { Header, Footer, Tags, projects, type Key } from './common';
import { useRef } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Download,
  GraduationCap,
  Trophy,
  Medal,
  BookOpen,
  CirclePlay,
  BriefcaseBusiness,
  Users,
  ChevronDown,
  CodeXml,
  Workflow,
  Database,
  BrainCircuit,
  Wrench,
  Sigma,
  Award,
  CalendarDays,
  Expand,
  X,
} from 'lucide-react';
const achievements = [
  ['1 / 33', '本科专业排名', GraduationCap],
  ['3.71 / 4.0', '本科 GPA', BookOpen],
  ['全国二等奖', '蓝桥杯软件类', Trophy],
  ['1 次', '上海市奖学金', Medal],
] as const;
const awards = [
  [
    '2025.06',
    '第十六届蓝桥杯大赛 · 软件类',
    '全国二等奖',
    '独立完成算法设计、编码和调试，以省赛前五的成绩晋级全国总决赛。',
  ],
  [
    '2025.07',
    '第七届码蹄杯程序设计大赛',
    '上海赛区银奖',
    '独立参赛，在限时环境下使用 Python、数据结构和算法解决编程问题。',
  ],
  [
    '2025.08',
    '全国大学生统计建模大赛',
    '上海三等奖',
    '作为主要成员参与消费品补贴政策与居民消费质量的实证研究，采集并清洗消费数据，建立 LSTM 模型进行时间序列预测。',
  ],
  ['2025.06', '上海海事大学统计建模大赛', '一等奖 · 第一名', '校级统计建模竞赛，取得第一名。'],
  ['2024.07', '第二十届上海海事大学数学建模竞赛', '一等奖 · 第一名', '校级数学建模竞赛，取得第一名。'],
];
const skills = [
  [CodeXml, '编程语言', 'Python · JavaScript · C · MATLAB', '#experience'],
  [Workflow, 'Agent 应用', 'LangGraph · LangChain · OpenClaw', '/projects/sc2/#architecture'],
  [Database, '知识检索', 'RAG · BGE · MiniLM · ChromaDB', '/projects/argo/#retrieval'],
  [BrainCircuit, '模型与训练', 'Qwen3 · LoRA · 4-bit 量化 · LSTM', '/projects/sc2/#models'],
  [Wrench, '工具与部署', 'Node.js · MCP · pytest · WSL2 · systemd', '/projects/argo/#tools'],
  [Sigma, '数学与算法', '数据结构 · 数学建模 · 时间序列分析', '#awards'],
] as const;
function Title({ cn, en }: { cn: string; en: string }) {
  return (
    <div className="title">
      <h2>{cn}</h2>
      <span>{en}</span>
    </div>
  );
}
function Project({ id }: { id: Key }) {
  const p = projects[id],
    url = '/projects/' + id + '/';
  return (
    <article className={'project ' + id}>
      <a className="cover" href={url} aria-label={p.name}>
        <img
          src={'/' + id + '.webp'}
          alt={id === 'argo' ? '正在看书的学习机器人' : '太空中的星际舰队'}
        />
        <span className="coverlabel">{id === 'sc2' ? '01  /  SC2' : '02  /  ARGO'}</span>
      </a>
      <div className="projectcopy">
        <h3>
          <a href={url}>
            {p.name}
            <ArrowUpRight />
          </a>
        </h3>
        <p>{p.desc}</p>
        <Tags list={p.stack} />
        <div className="row">
          <a href={url + '#demo'} className="watch">
            <CirclePlay />
            互动演示
          </a>
          <a href={url}>
            项目详情 <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </article>
  );
}
function Portrait() {
  const viewer = useRef<HTMLDialogElement>(null);
  return (
    <div className="portrait">
      <svg className="orbit" viewBox="0 0 500 400" aria-hidden="true">
        <circle cx="250" cy="200" r="177" fill="none" stroke="#bfd4fc" />
        <g transform="rotate(-24 250 200)">
          <ellipse cx="250" cy="200" rx="244" ry="97" fill="none" stroke="#8cb6fe" />
          <circle cx="494" cy="200" r="6" fill="#487fff" />
          <circle cx="14" cy="225" r="4" fill="#5aa1ff" />
        </g>
        <circle cx="125" cy="75" r="5" fill="#8ebaff" />
        <circle cx="357" cy="341" r="4" fill="#487fff" />
      </svg>
      <button className="portraitButton" aria-label="查看吴添强的完整照片" onClick={() => viewer.current?.showModal()}>
        <img src="/portrait.jpg" alt="吴添强手持书本站在校园中" fetchPriority="high" width="1280" height="1920" />
        <Expand aria-hidden="true" size={18} />
      </button>
      <dialog className="portraitViewer" ref={viewer} aria-label="吴添强的个人照片"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <img src="/portrait.jpg" alt="吴添强手持书本站在校园中" width="1280" height="1920" />
        <button aria-label="关闭照片" onClick={() => viewer.current?.close()}><X size={20} /></button>
      </dialog>
    </div>
  );
}
export default function Home() {
  return (
    <>
      <Header />
      <main id="home">
        <div className="intro">
          <div className="wrap hero">
            <div className="bio">
              <div className="status">
                <i />
                正在寻找 Agent 应用开发实习
              </div>
              <h1>
                你好，我是<span>吴添强</span>
              </h1>
              <div className="role">AI Agent Developer</div>
              <p>
                本科专业第一，获推免资格，现为上海大学人工智能硕士生。
                <br className="wide" />
                专注于智能体工作流、知识检索与大语言模型应用开发。
              </p>
              <div className="actions">
                <a className="btn primary" href="#projects">
                  查看项目 <ArrowDown />
                </a>
                <a className="btn" download="吴添强-Agent应用开发-简历.pdf" href="/resume.pdf">
                  <Download />
                  下载简历
                </a>
              </div>
              <div className="availability">
                <CalendarDays size={16} />
                2027 年 1 月到岗 <b /> 每周 5 天 <b /> 6 个月以上
              </div>
            </div>
            <Portrait />
          </div>
          <div className="wrap stats">
            {achievements.map(([value, label, Icon]) => (
              <div key={label}>
                <div className="medallion">
                  <Icon />
                </div>
                <div>
                  <strong>{value}</strong>
                  <small>{label}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
        <section id="projects" className="wrap block">
          <Title cn="精选项目" en="Selected Projects" />
          <div className="two">
            <Project id="sc2" />
            <Project id="argo" />
          </div>
        </section>
        <section id="experience" className="tinted">
          <div className="wrap block">
            <Title cn="个人经历" en="Experience" />
            <div className="timeline">
              <div>
                <span>
                  <GraduationCap />
                  2026.09 – 2029.06
                </span>
                <div>
                  <h3>上海大学</h3>
                  <em>人工智能 · 硕士研究生</em>
                  <p>推荐免试入学，关注大语言模型在专业问答与个性化学习中的应用。</p>
                </div>
              </div>
              <div>
                <span>
                  <BriefcaseBusiness />
                  2025.11 – 2026.01
                </span>
                <div>
                  <h3>上海成电福智科技有限公司</h3>
                  <em>数据与产品助理实习生</em>
                  <p>
                    在房屋安全管理系统项目中独立向客户汇报 2
                    次，确认需求、制作原型，参与评审与开发协作。参与清洗导入 5,000 余条数据，绘制 3,000
                    余个 GIS 图斑。
                  </p>
                  <p>调研社区矫正系统，梳理业务流程和功能缺口，绘制泳道图并撰写产品需求文档。</p>
                </div>
              </div>
              <div>
                <span>
                  <GraduationCap />
                  2022.10 – 2026.06
                </span>
                <div>
                  <h3>上海海事大学</h3>
                  <em>理学院 · 信息与计算科学 · 本科</em>
                  <p>专业排名 1 / 33，GPA 3.71 / 4.0，CET-6 508 分。获评上海市优秀毕业生。</p>
                  <p className="student">
                    <Users size={18} />
                    本科期间担任班长、团支部书记，负责师生沟通、班级事务与主题团日活动。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="awards" className="wrap block">
          <Title cn="竞赛荣誉" en="Awards" />
          <div className="awards">
            <div>
              {awards.map(([date, title, rank, desc], i) =>
                i < 3 ? (
                  <details key={title}>
                    <summary>
                      <time>{date}</time>
                      <strong>{title}</strong>
                      <b>{rank}</b>
                      <ChevronDown />
                    </summary>
                    <p>{desc}</p>
                  </details>
                ) : (
                  <div className="summary" key={title}>
                    <time>{date}</time>
                    <strong>{title}</strong>
                    <b>{rank}</b>
                  </div>
                ),
              )}
            </div>
            <aside>
              <Award />
              <h3>上海市优秀毕业生</h3>
              <p>获上海市奖学金 1 次、企业奖学金 3 项。</p>
              <p>2023、2024 年连续获得学年一等奖学金，获评校优秀学生。2025 年获评优秀团员。</p>
            </aside>
          </div>
        </section>
        <section id="skills" className="tinted">
          <div className="wrap block">
            <Title cn="技术能力" en="Skills" />
            <div className="skills">
              {skills.map(([Icon, name, text, url]) => (
                <a key={name} href={url}>
                  <Icon />
                  <h3>
                    {name}
                    <ArrowUpRight size={17} />
                  </h3>
                  <p>{text}</p>
                </a>
              ))}
            </div>
            <p className="certificate">
              <BookOpen size={17} />
              专业证书　人工智能训练师（高级）
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
