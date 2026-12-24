// Lightweight bilingual (Chinese / English) i18n helper for GateForge.

const STORAGE_LANG_KEY = 'gateforge_lang_v1';

let currentLang = 'zh';
try {
  const saved = localStorage.getItem(STORAGE_LANG_KEY);
  if (saved === 'zh' || saved === 'en') {
    currentLang = saved;
  }
} catch {
  // Ignore storage restrictions (e.g. Node test runner or private mode).
}

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'zh';
  try {
    localStorage.setItem(STORAGE_LANG_KEY, currentLang);
  } catch {
    // Ignore storage restrictions.
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
    document.title = currentLang === 'en' ? UI_TEXT.en.docTitle : UI_TEXT.zh.docTitle;
  }
  return currentLang;
}

/**
 * Pick a localized string from a `{ zh, en }` object or plain string.
 */
export function pick(value, lang = currentLang) {
  if (value && typeof value === 'object' && ('zh' in value || 'en' in value)) {
    return value[lang] ?? value.zh ?? value.en ?? '';
  }
  return value ?? '';
}

export const UI_TEXT = {
  zh: {
    docTitle: '门炉 GateForge — 原创 Verilog 交互式数字电路实验室',
    brandName: '门炉',
    brandSub: 'GATEFORGE · VERILOG LAB',
    menuToggle: '关卡',
    menuAria: '展开关卡目录',
    sidebarAria: '关卡路线',
    progress: (done, total) => `进度 ${done} / ${total}`,
    passedAria: '已通关',
    pendingAria: '未通关',
    levelPrefix: '关卡',
    hintBtn: (shown, total) => `查看提示 (${shown}/${total})`,
    hintLabel: (idx) => `提示 ${idx}：`,
    solutionBtn: '参考解法',
    resetBtn: '重置',
    briefTitle: '任务说明与端口规范',
    modeSeq: '时序逻辑',
    modeComb: '组合逻辑',
    goalLabel: '设计目标：',
    syntaxBadge: 'Verilog 语法要点',
    thPort: '端口',
    thDir: '方向',
    thWidth: '位宽',
    thDesc: '说明',
    schematicTitle: '动态原理图与手动探针',
    schematicAria: (title) => `${title} 原理图`,
    tickClk: '单拍时钟 ↑',
    runSim: '运行仿真测试',
    editorAria: 'Verilog 代码编辑器',
    shortcutHint: 'Ctrl / Cmd + Enter 运行仿真 · Tab 缩进',
    supportHint: '支持 assign / always / nand_gate 实例化',
    reportTitle: '仿真报告',
    tabTable: '测试向量',
    tabWave: '时序波形图',
    idleBanner: '编辑右侧 Verilog 模块，点击「运行仿真测试」验证你的设计。',
    simError: (msg) => `仿真错误：${msg}`,
    allPassed: (p, t) => `全部通过 (${p} / ${t}) — 设计验证成功。`,
    nextLevel: '前往下一关 →',
    partialFail: (p, t) => `未完全通过 (${p} / ${t})，请检查下方失败用例或波形图。`,
    thCase: '用例',
    thInput: '输入',
    thOutput: '期望 / 实际输出',
    thStatus: '状态',
    expectedTag: (v) => `期望 ${v}`,
    waveformEmpty: '点击「运行仿真测试」后，此处将绘制所有输入/输出信号的时序波形图。',
    waveformAria: '仿真时序波形图',
    cpuCanvasTitle: '16×16 内存映射像素画布 (0x0200–0x02FF)',
    cpuRunning: '运行中',
    cpuHalted: '已停机 (BRK)',
    cpuPaused: '已暂停',
    cpuRun: '运行',
    cpuPause: '暂停',
    cpuStep: '单步',
    cpuReset: '重置并重载',
    cpuAsmTitle: (title) => `原创 6502 兼容汇编编辑器 — ${title}`,
    cpuAssemble: '汇编并载入',
    cpuAsmAria: '6502 汇编编辑器',
    vramTitle: '显存实时转储 (0x0200–0x023F)',
    guideBadge: '导学',
    guideReadMins: (m) => `知识讲解 · 约 ${m} 分钟`,
    guideDiagramTitle: '概念图解',
    guideContinue: '我已理解，开始下一关实战 →',
    inspectRowHint: '点击任意用例行，可在左侧动态原理图中实时查看该用例的导线电平。',
    chipLibLabel: '可复用已通关芯片：',
    prevLevel: '← 上一关',
    nextLevelShort: '下一关 →',
    resetProgressBtn: '清空本地进度',
    resetProgressConfirm: '确定要清空所有已保存的代码和通关进度吗？此操作无法撤销。',
  },
  en: {
    docTitle: 'GateForge — Original Interactive Verilog & Digital Logic Lab',
    brandName: 'GateForge',
    brandSub: 'VERILOG LAB',
    menuToggle: 'Levels',
    menuAria: 'Toggle level directory',
    sidebarAria: 'Curriculum roadmap',
    progress: (done, total) => `Progress ${done} / ${total}`,
    passedAria: 'Completed',
    pendingAria: 'Not completed',
    levelPrefix: 'Level',
    hintBtn: (shown, total) => `Hint (${shown}/${total})`,
    hintLabel: (idx) => `Hint ${idx}: `,
    solutionBtn: 'Solution',
    resetBtn: 'Reset',
    briefTitle: 'Brief & Port Specification',
    modeSeq: 'Sequential',
    modeComb: 'Combinational',
    goalLabel: 'Goal: ',
    syntaxBadge: 'Verilog Syntax Focus',
    thPort: 'Port',
    thDir: 'Dir',
    thWidth: 'Width',
    thDesc: 'Description',
    schematicTitle: 'Live Schematic & Manual Probes',
    schematicAria: (title) => `${title} schematic`,
    tickClk: 'Clock Pulse ↑',
    runSim: 'Run Simulation',
    editorAria: 'Verilog code editor',
    shortcutHint: 'Ctrl / Cmd + Enter to run · Tab to indent',
    supportHint: 'Supports assign / always / nand_gate instances',
    reportTitle: 'Simulation Report',
    tabTable: 'Test Vectors',
    tabWave: 'Timing Waveform',
    idleBanner: 'Edit the Verilog module above and click "Run Simulation" to verify your design.',
    simError: (msg) => `Simulation error: ${msg}`,
    allPassed: (p, t) => `All tests passed (${p} / ${t}) — design verified.`,
    nextLevel: 'Next Level →',
    partialFail: (p, t) => `Some tests failed (${p} / ${t}). Check the failed cases or waveform below.`,
    thCase: 'Case',
    thInput: 'Inputs',
    thOutput: 'Actual / Expected',
    thStatus: 'Status',
    expectedTag: (v) => `exp ${v}`,
    waveformEmpty: 'Click "Run Simulation" to plot timing waveforms for all input and output signals.',
    waveformAria: 'Simulation timing waveform',
    cpuCanvasTitle: '16×16 Memory-Mapped Pixel Canvas (0x0200–0x02FF)',
    cpuRunning: 'Running',
    cpuHalted: 'Halted (BRK)',
    cpuPaused: 'Paused',
    cpuRun: 'Run',
    cpuPause: 'Pause',
    cpuStep: 'Step',
    cpuReset: 'Reset & Reload',
    cpuAsmTitle: (title) => `Original 6502-Compatible Assembly — ${title}`,
    cpuAssemble: 'Assemble & Load',
    cpuAsmAria: '6502 assembly editor',
    vramTitle: 'Live VRAM Dump (0x0200–0x023F)',
    guideBadge: 'READ',
    guideReadMins: (m) => `Concept Guide · ~${m} min read`,
    guideDiagramTitle: 'Concept Diagram',
    guideContinue: 'Got it — Start Hands-on Lab →',
    inspectRowHint: 'Click any test row to inspect its live wire values on the schematic.',
    chipLibLabel: 'Reusable chips: ',
    prevLevel: '← Prev',
    nextLevelShort: 'Next →',
    resetProgressBtn: 'Reset Progress',
    resetProgressConfirm: 'Clear all saved code and completion progress? This cannot be undone.',
  },
};

export function tr() {
  return UI_TEXT[currentLang] || UI_TEXT.zh;
}
