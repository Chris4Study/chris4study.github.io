# 吴添强 · AI Agent Developer

**[MacBook 使用指南](./MACBOOK.md)** · 首次配置、从 Windows 迁移、修改网站、推送发布与排错

Next.js App Router、React、TypeScript、Motion、Lucide，使用原生 CSS 和 SVG。页面预渲染到 out，所有字体均采用系统字体，渲染与交互不需要联网或模型密钥。

## GitHub Pages 自动发布

[个人主页](https://chris4study.github.io/) · [发布记录](https://github.com/Chris4Study/chris4study.github.io/actions/workflows/pages.yml)

在源码根目录修改文件，检查改动后推送到 main。下面以修改首页为例。

```sh
git status --short
git add app/page.tsx
git diff --cached --stat
git commit -m "更新个人经历"
git push origin main
```

这个仓库公开可见，只提交准备公开的文件。替换下载简历时提交 public/resume.pdf，替换首页照片时提交 public/portrait.jpg。不要提交原始简历、密钥或带有私人信息的资料。

每次推送到 main，GitHub Actions 都会在独立环境中安装锁定的依赖、构建和检查页面，再把 out 发布到 GitHub Pages。无需提交 out 或手动复制文件。构建或检查失败时不会进入发布步骤。可在 Actions 的 Deploy portfolio to GitHub Pages 工作流查看日志，或选择 Run workflow 对 main 手动重发。仓库 Settings → Pages 的 Source 应保持为 GitHub Actions。

## 打开与构建

本机已构建的版本可在项目根目录运行 `node preview.mjs`，再打开 [本机首页](http://127.0.0.1:4396/)。已有预览在运行时直接访问即可。可通过环境变量 PORT 切换端口。服务仅绑定 127.0.0.1。不要双击 out/index.html，资源路径相对于站点根目录。

在新环境中使用 Node.js 24 和 pnpm 11，依次运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run preview
```

开发时运行 `pnpm run dev`。部署时仅需将 `out` 中的内容或 `portfolio-site.zip` 解压后的内容放入静态站点的根目录，保留 _next 目录，启用目录默认首页 index.html。源码和临时文件不应一起发布。

## 演示

- [回放问答](http://127.0.0.1:4396/projects/sc2/#demo) 选择 C_91281，第 6720 帧，查询玩家 2 的 285 矿，再点「另一方呢？」。切换 D_91297 自动选中第 6080 帧和活跃工人数，点「比较双方」查看 33、20 及差值 13。拖动曲线只在共同采样帧间移动。
- [Argo](http://127.0.0.1:4396/projects/argo/#demo) 调整注意力维度，选择实验反馈，依次查看记录、夜间整合、次日辅导。把未学习天数设置为 3、4、8，观察三种不同提醒。
- 两个演示均可手动或自动播放。演示模式中方向键切换步骤，Esc 退出。焦点位于下拉框或滑块时，方向键控制当前输入。交互状态仅保留在当前页面。

## 内容维护与口径

- app/page.tsx 为主页，app/common.tsx 包含项目概览、导航和联系邮箱。项目时间取正式简历，SC2 归为课题组项目。获奖、推免及校园经历来自新旧简历。
- app/projects/shared.tsx 管理演示、流程节点及全屏交互。各项目的案例、技术文本分别在 app/projects/sc2/sc2.tsx 和 app/projects/argo/argo.tsx。
- app/replays.json 只收录 SC2sys 的 data/processed 下 A、B、C、D 四局统计表中的共同采样帧，每帧按玩家 1、2 排列，每位玩家的数组依次为矿物、瓦斯、活跃工人数、事件序号。共 461 个采样帧。字段定义来自 knowledge/notes.jsonl 与 docs/fields.md。没有收录玩家昵称或回放原文件。
- SC2 的三版草稿与回归结果取自 results/intent_regression/acceptance_final.jsonl。15 题是每版的意图回归，115 项 pytest 是正式简历中的阶段记录。页面在浏览器内读取数据、组合示例问题与答案，不在线加载模型。
- Argo 为按项目笔记设计的预设教学情境，包含即时计算的 softmax 小实验。未调用真实 QQ、知识库、记忆服务或第三方 API。
- public/resume.pdf 为公开版，不含手机号、出生年月和照片，使用与网站一致的联系邮箱。模板为 tools/resume.html。原始项目图在 public/diagrams，项目封面在 public 中，未使用的原稿和生成提示词仅保留在本地。
- 可选维护脚本需要本地可解析的 playwright 和 Chrome。运行 `node tools/pdf.cjs` 更新简历后重新构建。启动预览后运行 `node tools/verify.cjs` 执行六种宽度的浏览器检查，截图写入 tmp。
