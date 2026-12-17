# 在 MacBook 上维护个人网站

[线上主页](https://chris4study.github.io/) · [源码仓库](https://github.com/Chris4Study/chris4study.github.io) · [部署记录](https://github.com/Chris4Study/chris4study.github.io/actions/workflows/pages.yml)

**第一次使用**，按 [配置环境](#配置环境) → [克隆项目](#克隆项目) → [本地预览](#本地预览) 操作。已经配置好时，直接看 [日常修改与发布](#日常修改与发布)。

网站已由 GitHub Pages 托管。换电脑后保留原有网址和部署配置，Windows 电脑可以关机。以下命令在 macOS 的「终端」中使用默认的 zsh 执行。按顺序逐段运行，遇到报错先看[常见问题](#常见问题)。

## 配置环境

### 1. 安装开发工具

先运行 `brew --version`。如果找不到 `brew`，请按 [Homebrew 官网](https://brew.sh/) 安装，执行安装结束时 **Next steps** 中的环境配置命令，再重新打开终端。

安装 Git、GitHub CLI 和 Node.js 24。已有对应工具时可跳过。下面的路径通过 Homebrew 查询，适用于 Apple 芯片和 Intel Mac。

```zsh
brew install git gh node@24
```

如果已有 Node.js 24 和 pnpm 11.25.0，可直接检查版本。否则把工具目录加入搜索路径，安装与[自动部署工作流](./.github/workflows/pages.yml)一致的 pnpm 版本。以下配置只需执行一次。

```zsh
echo 'export PATH="$HOME/.local/bin:$(brew --prefix node@24)/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
npm install --global --prefix "$HOME/.local" pnpm@11.25.0
```

检查版本，确认 Node.js 显示 `v24.x.x`，pnpm 显示 `11.25.0`。

```zsh
node -v
pnpm -v
git --version
gh --version
```

### 2. 登录 GitHub

先运行 `gh auth status`。如果已经登录 **Chris4Study**，跳过第一条登录命令。否则在浏览器中使用该账号完成授权。

```zsh
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git --hostname github.com
gh auth status
```

确认当前生效的账号是 `Chris4Study`。登录授权只在本机操作，不要将令牌或验证码写进项目。参考 [GitHub CLI 登录](https://cli.github.com/manual/gh_auth_login)和 [Git 凭据配置](https://cli.github.com/manual/gh_auth_setup-git)。

## 克隆项目

首次迁移时，在 MacBook 上获取源码、提交历史和自动部署配置。若目录里已有克隆的仓库，直接进入该目录，跳过 `git clone`。

```zsh
mkdir -p ~/Projects
cd ~/Projects
git clone https://github.com/Chris4Study/chris4study.github.io.git
cd chris4study.github.io
git remote -v
git status -sb
```

确认 `origin` 指向上面的仓库，当前分支是 `main`。以下提交身份只对该仓库生效，使用 GitHub 的隐私邮箱，与网站上展示的求职邮箱相互独立。

```zsh
git config --local user.name "Chris4Study"
git config --local user.email "183987908+Chris4Study@users.noreply.github.com"
pnpm install --frozen-lockfile
```

在 VS Code 或 Codex 中选择「打开文件夹」，按 `⌘⇧G` 输入 `~/Projects/chris4study.github.io`，打开整个项目。

| Windows 上的内容 | 迁移方式 |
| --- | --- |
| 网站源码、照片、公开简历、演示数据、架构图、部署工作流 | 已随仓库下载 |
| `node_modules`、`.next`、`out`、`tmp` | 在 Mac 上重新安装或生成，无需复制 |
| 封面设计原稿和提示词 | 可选。将 Windows 上的 `portfolio-artwork.zip` 单独传到 Mac，解压后把 `assets` 文件夹放到项目根目录。该目录已被 Git 忽略 |
| 原始简历、私人笔记、完整回放和后端项目 | 如需保存，请单独备份到仓库外。运行网站无需这些资料、模型权重或 API 密钥 |

## 本地预览

```zsh
cd ~/Projects/chris4study.github.io
pnpm run dev
```

打开 [本地首页](http://localhost:3000/)。如果端口已被占用，按终端显示的 **Local** 地址访问。保存源码后，浏览器会自动刷新。按 `Control + C` 停止服务。

首次迁移建议验证一次正式构建。停止开发服务后运行以下命令。

```zsh
pnpm run build && node tools/check-export.mjs && pnpm run preview
```

看到 `Portfolio ready` 后，打开 [静态预览](http://127.0.0.1:4396/)。检查头像放大、简历下载、[SC2 多轮追问](http://127.0.0.1:4396/projects/sc2/#demo)和 [Argo 次日辅导](http://127.0.0.1:4396/projects/argo/#demo)。预览完成后按 `Control + C`。

## 日常修改与发布

### 1. 开始前同步

如果 Windows 和 Mac 交替使用，换电脑前先在原电脑提交并推送。换到另一台后，先检查工作区。

```zsh
cd ~/Projects/chris4study.github.io
git status -sb
```

确认在 `main` 分支且没有未提交的修改，再同步并启动预览。若有未提交的改动，先确认是否要保留并提交。

```zsh
git pull --ff-only && pnpm install --frozen-lockfile && pnpm run dev
```

### 2. 找到要改的文件

| 修改内容 | 文件 |
| --- | --- |
| 自我介绍、教育、实习、竞赛、荣誉、技能 | [app/page.tsx](./app/page.tsx) |
| 联系邮箱、导航、项目卡片文案 | [app/common.tsx](./app/common.tsx) |
| 首页和项目页样式 | [app/globals.css](./app/globals.css)、[app/project.css](./app/project.css) |
| SC2 项目、回放数据 | [sc2.tsx](./app/projects/sc2/sc2.tsx)、[replays.json](./app/replays.json) |
| Argo 项目 | [argo.tsx](./app/projects/argo/argo.tsx) |
| 两个演示共用的按钮、流程与全屏模式 | [shared.tsx](./app/projects/shared.tsx) |
| 个人照片 | 替换 `public/portrait.jpg`，保留文件名和格式 |
| 下载简历 | 替换 `public/resume.pdf`，或[从模板生成](#可选工具) |

改邮箱时，网站链接和复制按钮共用 `app/common.tsx` 的 `email`。简历需要另外更新。GitHub Actions 直接发布 `public/resume.pdf`，不会根据模板自动重做 PDF。

### 3. 检查并推送

在浏览器确认修改后，按 `Control + C` 停止开发服务。以下示例只提交首页，修改其他文件时将 `git add` 后的路径替换为实际文件。公开仓库中的源码和 `public` 资源都可以被下载。

```zsh
git status --short
git diff -- app/page.tsx
git add -- app/page.tsx
git diff --cached --stat
```

确认暂存区只有本次要发布的文件，再执行提交和推送。

```zsh
git commit -m "更新个人经历"
git push origin main
```

### 4. 确认上线

1. 打开 [GitHub Actions 发布记录](https://github.com/Chris4Study/chris4study.github.io/actions/workflows/pages.yml)，找到刚才的提交。
2. 等待 `build` 和 `deploy` 都显示绿色对勾。构建或页面检查失败时，发布任务不会执行。
3. 打开 [公网首页](https://chris4study.github.io/) 核对改动。也可以直接访问 [SC2](https://chris4study.github.io/projects/sc2/#demo)、[Argo](https://chris4study.github.io/projects/argo/#demo) 或[线上简历](https://chris4study.github.io/resume.pdf)。

只需推送源码到 `main`。不用提交 `out`，不用上传 ZIP，也不用重新配置 Pages。

## 可选工具

仅在需要生成简历或运行浏览器自动检查时使用。先安装 Google Chrome。仓库未直接依赖 Playwright，以下命令将它安装到用户目录，避免修改项目锁文件。

```zsh
npm install --prefix "$HOME/.local/share/portfolio-tools" playwright
```

**重新生成简历**。在项目根目录修改 [tools/resume.html](./tools/resume.html) 后执行以下命令。脚本会覆盖 `public/resume.pdf`，若有手工制作的版本请先备份。

```zsh
NODE_PATH="$HOME/.local/share/portfolio-tools/node_modules" node tools/pdf.cjs
open public/resume.pdf
```

Mac 与 Windows 的中文字体可能不同。检查分页、换行和邮箱，确认后用 `git add -- tools/resume.html public/resume.pdf` 同时暂存模板和 PDF，再按上面的步骤提交、推送。

**浏览器自动检查**。保持静态预览运行在 4396 端口，在另一个终端窗口执行。

```zsh
cd ~/Projects/chris4study.github.io
NODE_PATH="$HOME/.local/share/portfolio-tools/node_modules" node tools/verify.cjs
```

脚本检查六种屏幕宽度，截图保存在 `tmp/`。若改了按钮文字或示例数据，也要检查测试脚本中的对应预期。

## 常见问题

| 现象 | 处理方法 |
| --- | --- |
| 找不到 `brew`、`node` 或 `pnpm` | 重新打开终端，运行 `which brew node pnpm`。先确认 Homebrew 的 Next steps 已完成，再检查 `~/.zshrc` 的 PATH |
| 克隆时提示目录已存在 | 进入原目录执行 `git remote -v`，确认仓库地址。若是未关联 Git 的 ZIP 解压目录，另选空目录克隆并保留旧文件 |
| 推送提示权限不足 | 执行 `gh auth status` 和 `git remote -v`，确认账号及目标仓库。必要时重新执行登录和 `gh auth setup-git --hostname github.com` |
| 拉取或推送提示分支分叉 | 执行 `git fetch origin` 和 `git log --oneline --left-right HEAD...origin/main` 查看两端提交。保留本地工作，确认差异后再合并，不要强制推送 |
| 公网仍显示旧内容 | 核对 `git log -1 --oneline` 和 Actions 最新提交。若发布成功，使用无痕窗口复查。若失败，打开失败步骤查看日志 |
| 需要手动重发 | 在 Actions 打开 **Deploy portfolio to GitHub Pages**，选择 **Run workflow** 和 `main` 分支 |
