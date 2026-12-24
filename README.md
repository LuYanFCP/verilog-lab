# 门炉 · GateForge

> Forge an 8-bit CPU from a single NAND spark.
> 从一颗与非门出发，亲手锻造出兼容 6502 指令集的复古 8 位机 CPU。

一个原创的**纯静态 Verilog 交互式学习网站**，支持**中英文实时切换**。在浏览器端完成真实的 Verilog 子集编译、仿真、动态原理图观察与时序波形分析，并驱动一块 16×16 内存映射像素画布。

## 原创与版权声明

- 受经典“从基础逻辑门逐层构建计算机”教学路线启发，但**全部文案、关卡名称、UI 设计、SVG 原理图、测试用例与示例程序均为原创**。
- 本项目与任何商业游戏平台或教学游戏品牌无关联，不包含任何商业 ROM 或受版权保护的素材。

## 核心特性

- **纯静态零后端**：构建产物位于 `dist/`，开箱即用适配 Cloudflare Pages、GitHub Pages 等静态托管平台。
- **中英文双语切换**：顶部栏一键切换 `中文 / EN`，自动持久化至 `localStorage`。全部代码注释统一为英文。
- **内置 Verilog 子集仿真引擎**（`src/sim/verilog.js`）：支持 `module`、向量位宽 `[msb:lsb]`、`assign`、`always @(*)`、`always @(posedge clk)`、非阻塞赋值 `<=`、`if/else`、`case`、子模块实例化与 `nand_gate` 原语。
- **15 关渐进式路线**（`src/curriculum/levels.js`）：
  - **I · 原初之门 / First Gates**：反相脉冲、双路汇流、任一通行、相异为真、信号分流器
  - **II · 算术工坊 / Arithmetic Forge**：双位求和、连锁进位、八位行波加法器、微型算术单元
  - **III · 记忆与节拍 / Memory & Rhythm**：边沿触发器、八位寄存器、程序计数器
  - **IV · 译码与状态 / Decode & Flags**：指令译码器、状态标志机
  - **V · 复古像素机 / Retro Pixel Engine**：兼容 6502 核心 + 16×16 内存映射像素画布 + 4 套原创汇编演示
- **动态 SVG 原理图与时序波形图**：支持手动探针切换电平、单拍时钟步进、单比特阶梯波与多比特总线菱形波形。

## 部署到 Cloudflare Pages

仓库已内置 [wrangler.jsonc](./wrangler.jsonc)、[public/_headers](./public/_headers) 与 [public/_redirects](./public/_redirects)：

### 方式一：Git 自动部署（推荐）
1. 在 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → 连接 `LuYanFCP/verilog-lab`。
2. 构建配置：
   - **Framework preset**：`Vite`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variable**：`NODE_VERSION=22`
3. 保存并部署即可获得 `*.pages.dev` 域名。

### 方式二：CLI 手动部署
```bash
npm run build
npx wrangler pages deploy dist --project-name=gateforge
```

### 方式三：GitHub Actions 自动部署
仓库已内置 [.github/workflows/deploy.yml](./.github/workflows/deploy.yml)。在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 中添加以下两个 Secret：
- `CLOUDFLARE_API_TOKEN`（权限：Account → Cloudflare Pages → Edit）
- `CLOUDFLARE_ACCOUNT_ID`（Cloudflare 控制台右侧栏可见）

推送到 `main` 分支后，会自动执行回归测试 `npm run test:sim`、构建 `dist/` 并通过 `cloudflare/wrangler-action@v3` 发布到 Cloudflare Pages。

## 本地开发与测试

```bash
npm install
npm run test:sim   # 运行全部 14 个 Verilog 关卡与 4 个 6502 演示的回归测试
npm run dev        # 启动本地开发服务器
npm run build      # 构建纯静态产物到 dist/
```
