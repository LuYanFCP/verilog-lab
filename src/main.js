import './styles/main.css';
import { CHAPTERS, LEVELS, getLevelById } from './curriculum/levels.js';
import { compileDesign, parseVerilog, verifyModuleInterface } from './sim/verilog.js';
import { Cpu6502, PIXEL_DEMOS, PIXEL_PALETTE, assemble6502 } from './sim/cpu6502.js';
import { renderSchematic } from './components/schematics.js';
import { renderWaveform } from './components/waveform.js';
import { renderLessonDiagram } from './components/lessonDiagrams.js';
import { mountCodeEditor } from './components/codeEditor.js';
import { getLang, setLang, pick, tr } from './i18n.js';

// ── LocalStorage Keys ─────────────────────────────────────────────────────────

const STORAGE_CODE_KEY = 'gateforge_code_v1';
const STORAGE_DONE_KEY = 'gateforge_done_v1';
const STORAGE_ACTIVE_KEY = 'gateforge_active_v1';
const STORAGE_FONT_KEY = 'gateforge_font_v1';

const CODE_FONTS = [
  { id: 'jetbrains', label: 'JetBrains Mono', stack: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace" },
  { id: 'firacode', label: 'Fira Code', stack: "'Fira Code', ui-monospace, SFMono-Regular, Menlo, monospace" },
  { id: 'ibmplex', label: 'IBM Plex Mono', stack: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace" },
  { id: 'sourcecode', label: 'Source Code Pro', stack: "'Source Code Pro', ui-monospace, SFMono-Regular, Menlo, monospace" },
];

function applyMonoFont(fontId) {
  const font = CODE_FONTS.find((f) => f.id === fontId) || CODE_FONTS[0];
  document.documentElement.style.setProperty('--font-mono', font.stack);
  return font.id;
}

function renderFontSelect(activeFontId) {
  return `
    <select class="font-select" data-font-select aria-label="Code font">
      ${CODE_FONTS.map((f) => `<option value="${f.id}" ${f.id === activeFontId ? 'selected' : ''}>${f.label}</option>`).join('')}
    </select>
  `;
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

// ── Application State ─────────────────────────────────────────────────────────

const state = {
  activeId: localStorage.getItem(STORAGE_ACTIVE_KEY) || LEVELS[0].id,
  savedCode: loadJson(STORAGE_CODE_KEY, {}),
  completed: new Set(loadJson(STORAGE_DONE_KEY, [])),
  hintCount: 0,
  resultTab: 'table', // 'table' | 'wave'
  lastResult: null, // { ok, error, cases, traces, passedCount, totalCount }
  probeInputs: {},
  probeValues: {},
  probeSeqSim: null,
  sidebarOpen: false,

  // 6502 pixel canvas workbench state
  cpu: new Cpu6502(),
  cpuDemoId: PIXEL_DEMOS[0].id,
  cpuAsm: PIXEL_DEMOS[0].asm,
  cpuRunning: false,
  cpuError: '',
  cpuTimer: null,
  cpuSpeed: 160, // instructions executed per animation frame

  // Active CodeMirror 6 instance
  activeEditor: null,
  editorCursor: { line: 1, col: 1 },
  codeFont: localStorage.getItem(STORAGE_FONT_KEY) || 'jetbrains',
  errorLine: null,
  selectedCaseIdx: -1,
};

const appEl = document.getElementById('app');

function formatInlineCode(text) {
  return String(text || '')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function fmtVal(val, width) {
  if (width === 1) return String(val & 1);
  return '0x' + (val >>> 0).toString(16).toUpperCase().padStart(Math.ceil(width / 4), '0');
}

function getLevelCode(level) {
  if (state.savedCode[level.id] !== undefined) return state.savedCode[level.id];
  return level.starterCode || '';
}

function initProbeForLevel(level) {
  state.probeInputs = {};
  state.probeValues = {};
  state.probeSeqSim = null;
  if (level.kind !== 'verilog') return;
  for (const p of level.ports) {
    if (p.dir === 'input' && p.name !== level.clkName) {
      state.probeInputs[p.name] = 0;
    }
    state.probeValues[p.name] = 0;
  }
  evaluateProbe(level, false);
}

function getUnlockedLibrary(currentLevel) {
  const chunks = [];
  const names = [];
  for (const prev of LEVELS) {
    if (prev.id === currentLevel.id) break;
    if (prev.kind !== 'verilog') continue;
    if (!state.completed.has(prev.id)) continue;
    const candidate = state.savedCode[prev.id] || prev.solution;
    try {
      const mods = parseVerilog(candidate);
      if (mods.some((m) => m.name === prev.moduleName)) {
        chunks.push(candidate);
        names.push(prev.moduleName);
        continue;
      }
    } catch {
      // Fall back to canonical solution if the user left a syntax error in a prior level.
    }
    if (prev.solution) {
      chunks.push(prev.solution);
      names.push(prev.moduleName);
    }
  }
  return { source: chunks.join('\n\n'), names };
}

function extractErrorLine(err) {
  if (err && typeof err.line === 'number' && err.line > 0) return err.line;
  const text = String(err?.message || err || '');
  const m = text.match(/(?:第\s*(\d+)\s*行|line\s+(\d+))/i);
  if (m) return parseInt(m[1] || m[2], 10) || null;
  return null;
}

function evaluateProbe(level, tickClock = false) {
  if (level.kind !== 'verilog') return;
  try {
    const code = getLevelCode(level);
    const { source: librarySource } = getUnlockedLibrary(level);
    if (level.mode === 'seq') {
      if (!state.probeSeqSim || !tickClock) {
        const sim = compileDesign(code, { topModule: level.moduleName, librarySource });
        const check = verifyModuleInterface(sim, level.moduleName, level.ports);
        if (!check.ok) return;
        sim.reset();
        state.probeSeqSim = sim;
      }
      if (tickClock) {
        const out = state.probeSeqSim.tick(level.clkName, state.probeInputs);
        state.probeValues = { ...out, ...state.probeInputs, [level.clkName]: 1 };
      } else {
        state.probeSeqSim.setInputs({ ...state.probeInputs, [level.clkName]: 0 });
        state.probeSeqSim.stabilize();
        state.probeValues = state.probeSeqSim.readAll();
      }
    } else {
      const sim = compileDesign(code, { topModule: level.moduleName, librarySource });
      const check = verifyModuleInterface(sim, level.moduleName, level.ports);
      if (!check.ok) return;
      state.probeValues = sim.evalComb(state.probeInputs);
    }
  } catch {
    // Keep the previous probe snapshot while the user is mid-edit with a syntax error.
  }
}

function stopCpuLoop() {
  if (state.cpuTimer) {
    cancelAnimationFrame(state.cpuTimer);
    state.cpuTimer = null;
  }
  state.cpuRunning = false;
}

function loadCpuDemo(demoId, autoStart = false) {
  const demo = PIXEL_DEMOS.find((d) => d.id === demoId) || PIXEL_DEMOS[0];
  state.cpuDemoId = demo.id;
  state.cpuAsm = demo.asm;
  assembleAndLoadCpu(autoStart);
}

function assembleAndLoadCpu(autoStart = false) {
  stopCpuLoop();
  state.cpuError = '';
  state.errorLine = null;
  try {
    const bytes = assemble6502(state.cpuAsm, 0x0600);
    state.cpu.loadProgram(bytes, 0x0600);
    if (autoStart) {
      startCpuLoop();
    }
  } catch (err) {
    state.cpuError = err.message || String(err);
    state.errorLine = extractErrorLine(err);
  }
}

function startCpuLoop() {
  if (state.cpuRunning) return;
  if (state.cpu.halted) {
    assembleAndLoadCpu(false);
    if (state.cpuError) return;
  }
  state.cpuRunning = true;
  const loop = () => {
    if (!state.cpuRunning) return;
    for (let i = 0; i < state.cpuSpeed; i++) {
      if (!state.cpu.step()) {
        state.cpuRunning = false;
        break;
      }
    }
    paintCpuTelemetry();
    if (state.cpuRunning) {
      state.cpuTimer = requestAnimationFrame(loop);
    } else {
      render();
    }
  };
  state.cpuTimer = requestAnimationFrame(loop);
}

function applyTestCaseToSchematic(level, testCase) {
  if (!testCase) return;
  state.probeValues = { ...testCase.actual };
  for (const [k, v] of Object.entries(testCase.inputs)) {
    if (k !== level.clkName) state.probeInputs[k] = v;
  }
}

function runLevelTests(level) {
  const code = getLevelCode(level);
  const { source: librarySource } = getUnlockedLibrary(level);
  state.errorLine = null;
  state.selectedCaseIdx = -1;
  try {
    const sim = compileDesign(code, { topModule: level.moduleName, librarySource });
    const iface = verifyModuleInterface(sim, level.moduleName, level.ports);
    if (!iface.ok) {
      state.lastResult = {
        ok: false,
        error: iface.error,
        cases: [],
        traces: [],
        passedCount: 0,
        totalCount: level.tests.length,
      };
      render();
      return;
    }

    sim.reset();
    const cases = [];
    const traces = [];
    let passedCount = 0;

    for (const tc of level.tests) {
      const actual =
        level.mode === 'seq'
          ? sim.tick(level.clkName, tc.inputs)
          : sim.evalComb(tc.inputs);

      let ok = true;
      for (const [portName, expVal] of Object.entries(tc.expected)) {
        if (actual[portName] !== expVal) {
          ok = false;
        }
      }

      if (ok) passedCount++;
      cases.push({ label: tc.label, inputs: tc.inputs, expected: tc.expected, actual, ok });
      traces.push({ values: { ...actual }, passed: ok });
    }

    const allOk = passedCount === level.tests.length;
    state.lastResult = {
      ok: allOk,
      error: '',
      cases,
      traces,
      passedCount,
      totalCount: level.tests.length,
    };

    // Focus the schematic on the first failing case (or last case if all passed)
    if (cases.length > 0) {
      const firstFail = cases.findIndex((c) => !c.ok);
      const focusIdx = firstFail >= 0 ? firstFail : cases.length - 1;
      state.selectedCaseIdx = focusIdx;
      applyTestCaseToSchematic(level, cases[focusIdx]);
    }

    if (allOk) {
      state.completed.add(level.id);
      saveJson(STORAGE_DONE_KEY, [...state.completed]);
    }
  } catch (err) {
    state.errorLine = extractErrorLine(err);
    state.lastResult = {
      ok: false,
      error: err.message || String(err),
      cases: [],
      traces: [],
      passedCount: 0,
      totalCount: level.tests.length,
    };
  }
  render();
}

function selectLevel(id) {
  stopCpuLoop();
  state.activeId = id;
  state.hintCount = 0;
  state.lastResult = null;
  state.errorLine = null;
  state.selectedCaseIdx = -1;
  state.resultTab = 'table';
  state.sidebarOpen = false;
  localStorage.setItem(STORAGE_ACTIVE_KEY, id);
  const level = getLevelById(id);
  if (level.kind === 'cpu6502') {
    state.completed.add(level.id);
    saveJson(STORAGE_DONE_KEY, [...state.completed]);
    assembleAndLoadCpu(true);
  } else if (level.kind === 'verilog') {
    initProbeForLevel(level);
  }
  render();
}

function paintCpuTelemetry() {
  const canvas = document.getElementById('pixel-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const cell = 18;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const colorIdx = state.cpu.mem[0x0200 + y * 16 + x] & 0x0f;
        ctx.fillStyle = PIXEL_PALETTE[colorIdx];
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }
  const setTxt = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };
  const h2 = (n) => '$' + (n & 0xff).toString(16).toUpperCase().padStart(2, '0');
  const h4 = (n) => '$' + (n & 0xffff).toString(16).toUpperCase().padStart(4, '0');
  setTxt('reg-a', h2(state.cpu.a));
  setTxt('reg-x', h2(state.cpu.x));
  setTxt('reg-y', h2(state.cpu.y));
  setTxt('reg-sp', h2(state.cpu.sp));
  setTxt('reg-pc', h4(state.cpu.pc));
  setTxt('reg-p', state.cpu.getFlagsString());
  setTxt('reg-cyc', String(state.cpu.cycles));
  setTxt('reg-op', state.cpu.lastOp);

  const dumpEl = document.getElementById('vram-dump');
  if (dumpEl) {
    const lines = [];
    for (let row = 0; row < 4; row++) {
      const base = 0x0200 + row * 16;
      const bytes = [];
      for (let col = 0; col < 16; col++) {
        bytes.push(state.cpu.mem[base + col].toString(16).toUpperCase().padStart(2, '0'));
      }
      lines.push(`${base.toString(16).toUpperCase().padStart(4, '0')}: ${bytes.join(' ')}`);
    }
    dumpEl.textContent = lines.join('\n');
  }
}

// ── View Rendering ────────────────────────────────────────────────────────────

function renderTopbar() {
  const t = tr();
  const lang = getLang();
  const doneCount = state.completed.size;
  const totalCount = LEVELS.length;
  const pct = Math.round((doneCount / totalCount) * 100);
  const activeIdx = LEVELS.findIndex((l) => l.id === state.activeId);
  const hasPrev = activeIdx > 0;
  const hasNext = activeIdx >= 0 && activeIdx < LEVELS.length - 1;

  return `
    <header class="topbar">
      <div class="brand">
        <button class="menu-toggle" id="btn-menu-toggle" aria-label="${t.menuAria}">${t.menuToggle}</button>
        <div class="brand-mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="6" y="6" width="12" height="12" rx="2" stroke="#2cbb5d" stroke-width="2"/>
            <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" stroke="#ffa116" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="12" cy="12" r="2" fill="#1a1a1a"/>
          </svg>
        </div>
        <div class="brand-text">
          <span class="brand-name">${t.brandName}</span>
          <span class="brand-sub">${t.brandSub}</span>
        </div>
      </div>
      <div class="topbar-right">
        <div class="nav-group">
          <button class="btn btn-ghost btn-nav" id="btn-nav-prev" ${hasPrev ? '' : 'disabled'}>${t.prevLevel}</button>
          <button class="btn btn-ghost btn-nav" id="btn-nav-next" ${hasNext ? '' : 'disabled'}>${t.nextLevelShort}</button>
        </div>
        <div class="progress-pill">
          <span>${t.progress(doneCount, totalCount)}</span>
          <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="lang-switch" role="group" aria-label="Language switch">
          <button class="lang-btn ${lang === 'zh' ? 'active' : ''}" data-lang="zh">中文</button>
          <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
        </div>
      </div>
    </header>
  `;
}

function renderSidebar() {
  const t = tr();
  return `
    <aside class="sidebar ${state.sidebarOpen ? 'open' : ''}" aria-label="${t.sidebarAria}">
      ${CHAPTERS.map((ch) => {
        const chLevels = LEVELS.filter((l) => l.chapter === ch.id);
        const chDone = chLevels.filter((l) => state.completed.has(l.id)).length;
        const chComplete = chDone === chLevels.length && chLevels.length > 0;
        return `
          <div class="chapter-block">
            <div class="chapter-header">
              <span class="chapter-index">${ch.index}</span>
              <span class="chapter-title">${pick(ch.title)}</span>
              <span class="chapter-count ${chComplete ? 'complete' : ''}">${chDone}/${chLevels.length}</span>
            </div>
            ${chLevels
              .map((l) => {
                const isActive = l.id === state.activeId;
                const isDone = state.completed.has(l.id);
                const isGuide = l.kind === 'lesson';
                return `
                  <button class="level-item ${isActive ? 'active' : ''}" data-level-id="${l.id}">
                    <span class="level-num ${isGuide ? 'guide-tag' : ''}">${isGuide ? t.guideBadge : l.number}</span>
                    <span class="level-meta">
                      <span class="level-name">${pick(l.title)}</span>
                      <span class="level-sub">${pick(l.subtitle)}</span>
                    </span>
                    <span class="level-status ${isDone ? 'done' : ''}" aria-label="${isDone ? t.passedAria : t.pendingAria}">✓</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        `;
      }).join('')}
      <div class="sidebar-footer">
        <button class="reset-progress-btn" id="btn-reset-progress">${t.resetProgressBtn}</button>
      </div>
    </aside>
  `;
}

function renderVerilogWorkspace(level, chapter) {
  const t = tr();
  const idx = LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel = LEVELS[idx + 1];

  const probeInputsHtml = level.ports
    .filter((p) => p.dir === 'input' && p.name !== level.clkName)
    .map((p) => {
      const val = state.probeInputs[p.name] ?? 0;
      if (p.width === 1) {
        return `
          <span class="probe-chip">
            <span>${p.name}</span>
            <button class="probe-btn ${val ? 'high' : ''}" data-probe-toggle="${p.name}">${val ? '1' : '0'}</button>
          </span>
        `;
      }
      return `
        <span class="probe-chip">
          <span>${p.name}</span>
          <input class="probe-input" type="text" data-probe-input="${p.name}" data-probe-width="${p.width}" value="0x${val.toString(16).toUpperCase()}" />
        </span>
      `;
    })
    .join('');

  const hintsHtml = level.hints
    .slice(0, state.hintCount)
    .map((h, i) => `<div class="hint-item"><strong>${t.hintLabel(i + 1)}</strong>${formatInlineCode(pick(h))}</div>`)
    .join('');

  // Simulation result banner and table / waveform view
  let bannerHtml = `<div class="status-banner idle"><span>${t.idleBanner}</span></div>`;
  let detailHtml = '';

  if (state.lastResult) {
    if (state.lastResult.error) {
      bannerHtml = `<div class="status-banner fail"><span>${t.simError(state.lastResult.error)}</span></div>`;
    } else if (state.lastResult.ok) {
      bannerHtml = `
        <div class="status-banner pass">
          <span>${t.allPassed(state.lastResult.passedCount, state.lastResult.totalCount)}</span>
          ${nextLevel ? `<button class="btn btn-primary" id="btn-next-level">${t.nextLevel}</button>` : ''}
        </div>
      `;
    } else {
      bannerHtml = `<div class="status-banner fail"><span>${t.partialFail(state.lastResult.passedCount, state.lastResult.totalCount)}</span></div>`;
    }

    if (state.lastResult.cases.length > 0) {
      if (state.resultTab === 'table') {
        detailHtml = `
          <div style="overflow-x:auto">
            <table class="test-table">
              <thead>
                <tr>
                  <th>${t.thCase}</th>
                  <th>${t.thInput}</th>
                  <th>${t.thOutput}</th>
                  <th>${t.thStatus}</th>
                </tr>
              </thead>
              <tbody>
                ${state.lastResult.cases
                  .map((c, cIdx) => {
                    const inStr = Object.entries(c.inputs)
                      .map(([k, v]) => {
                        const pm = level.ports.find((p) => p.name === k);
                        return `${k}=${fmtVal(v, pm ? pm.width : 1)}`;
                      })
                      .join(', ');
                    const outStr = Object.entries(c.expected)
                      .map(([k, exp]) => {
                        const pm = level.ports.find((p) => p.name === k);
                        const w = pm ? pm.width : 1;
                        const got = c.actual[k];
                        return got === exp
                          ? `${k}=${fmtVal(got, w)}`
                          : `${k}=${fmtVal(got, w)} (${t.expectedTag(fmtVal(exp, w))})`;
                      })
                      .join(', ');
                    const selClass = cIdx === state.selectedCaseIdx ? 'row-selected' : '';
                    return `
                      <tr class="${c.ok ? 'row-pass' : 'row-fail'} ${selClass}" data-case-idx="${cIdx}">
                        <td>${pick(c.label)}</td>
                        <td>${inStr}</td>
                        <td>${outStr}</td>
                        <td class="row-state">${c.ok ? 'PASS' : 'FAIL'}</td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
          <div class="inspect-hint">${t.inspectRowHint}</div>
        `;
      } else {
        detailHtml = renderWaveform(level.ports, state.lastResult.traces);
      }
    }
  } else if (state.resultTab === 'wave') {
    detailHtml = renderWaveform(level.ports, []);
  }

  const { names: unlockedChips } = getUnlockedLibrary(level);
  const chipLibHtml =
    unlockedChips.length > 0
      ? `
        <div class="chip-lib-bar">
          <span>${t.chipLibLabel}</span>
          ${unlockedChips.map((n) => `<span class="chip-lib-pill">${n}</span>`).join('')}
        </div>
      `
      : '';

  return `
    <div class="level-hero">
      <div>
        <div class="level-eyebrow">${chapter.index} · ${pick(chapter.title)} · ${t.levelPrefix} ${level.number}</div>
        <h1>${pick(level.title)}<span class="level-hero-sub">${pick(level.subtitle)}</span></h1>
      </div>
      <div class="hero-actions">
        ${level.hints && state.hintCount < level.hints.length ? `<button class="btn btn-ghost" id="btn-hint">${t.hintBtn(state.hintCount, level.hints.length)}</button>` : ''}
        <button class="btn btn-ghost" id="btn-solution">${t.solutionBtn}</button>
        <button class="btn btn-ghost" id="btn-reset-code">${t.resetBtn}</button>
      </div>
    </div>

    <div class="bench-grid">
      <div class="stack-col">
        <section class="panel">
          <div class="panel-head">
            <span class="panel-title">${t.briefTitle}</span>
            <span class="shortcut-hint">${level.mode === 'seq' ? t.modeSeq : t.modeComb}</span>
          </div>
          <div class="panel-body">
            <p class="brief-text">${formatInlineCode(pick(level.brief))}</p>
            <div class="goal-box"><strong>${t.goalLabel}</strong>${formatInlineCode(pick(level.goal))}</div>
            ${
              level.syntaxFocus
                ? `
              <div class="syntax-box">
                <div class="syntax-head">
                  <span class="syntax-tag">${t.syntaxBadge}</span>
                  <span class="syntax-title">${pick(level.syntaxFocus.title)}</span>
                </div>
                <p class="syntax-summary">${formatInlineCode(pick(level.syntaxFocus.summary))}</p>
                <pre class="syntax-snippet">${level.syntaxFocus.snippet}</pre>
              </div>
            `
                : ''
            }
            <table class="port-table">
              <thead>
                <tr><th>${t.thPort}</th><th>${t.thDir}</th><th>${t.thWidth}</th><th>${t.thDesc}</th></tr>
              </thead>
              <tbody>
                ${level.ports
                  .map(
                    (p) => `
                    <tr>
                      <td class="port-name">${p.name}</td>
                      <td><span class="port-dir ${p.dir}">${p.dir}</span></td>
                      <td style="font-family:var(--font-mono)">${p.width}b</td>
                      <td>${pick(p.desc)}</td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>
            ${hintsHtml ? `<div class="hints-area">${hintsHtml}</div>` : ''}
          </div>
        </section>

        <section class="panel">
          <div class="panel-head">
            <span class="panel-title">${t.schematicTitle}</span>
            ${level.mode === 'seq' ? `<button class="btn btn-amber" id="btn-tick-clk">${t.tickClk}</button>` : ''}
          </div>
          <div class="panel-body">
            <div class="schematic-wrap" id="schematic-wrap">
              ${renderSchematic(level, state.probeValues)}
            </div>
            <div class="probe-bar">
              ${probeInputsHtml}
            </div>
          </div>
        </section>
      </div>

      <div class="stack-col">
        <section class="panel">
          <div class="vscode-tabbar">
            <div class="vscode-tab">
              <span class="vscode-tab-dot"></span>
              <span>${level.moduleName}.v</span>
            </div>
            <button class="btn btn-primary" id="btn-run-sim">${t.runSim}</button>
          </div>
          <div id="verilog-editor-mount" class="cm-mount" aria-label="${t.editorAria}"></div>
          <div class="vscode-statusbar">
            <span class="statusbar-group">
              <span id="editor-cursor">Ln ${state.editorCursor.line}, Col ${state.editorCursor.col}</span>
              <span>Spaces: 2</span>
              <span>UTF-8</span>
            </span>
            <span class="statusbar-group">
              <span>${t.shortcutHint}</span>
              ${renderFontSelect(state.codeFont)}
              <span>Verilog</span>
            </span>
          </div>
          ${chipLibHtml}
        </section>

        <section class="panel">
          <div class="panel-head">
            <span class="panel-title">${t.reportTitle}</span>
            <div class="tabs">
              <button class="tab-btn ${state.resultTab === 'table' ? 'active' : ''}" data-tab="table">${t.tabTable}</button>
              <button class="tab-btn ${state.resultTab === 'wave' ? 'active' : ''}" data-tab="wave">${t.tabWave}</button>
            </div>
          </div>
          <div class="panel-body">
            ${bannerHtml}
            ${detailHtml}
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderCpuWorkspace(level, chapter) {
  const t = tr();
  const demo = PIXEL_DEMOS.find((d) => d.id === state.cpuDemoId) || PIXEL_DEMOS[0];
  const cpuStatus = state.cpuRunning ? t.cpuRunning : state.cpu.halted ? t.cpuHalted : t.cpuPaused;
  return `
    <div class="level-hero">
      <div>
        <div class="level-eyebrow">${chapter.index} · ${pick(chapter.title)} · ${t.levelPrefix} ${level.number}</div>
        <h1>${pick(level.title)}<span class="level-hero-sub">${pick(level.subtitle)}</span></h1>
      </div>
      <div class="demo-tabs">
        ${PIXEL_DEMOS.map(
          (d) => `<button class="demo-btn ${d.id === state.cpuDemoId ? 'active' : ''}" data-demo-id="${d.id}">${pick(d.title)}</button>`
        ).join('')}
      </div>
    </div>

    <div class="cpu-grid">
      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">${t.cpuCanvasTitle}</span>
          <span class="shortcut-hint">${cpuStatus}</span>
        </div>
        <div class="panel-body">
          <p class="brief-text">${formatInlineCode(pick(level.brief))}</p>
          <div class="canvas-frame">
            <canvas id="pixel-canvas" class="pixel-canvas" width="288" height="288"></canvas>
            <div class="cpu-controls">
              <button class="btn btn-primary" id="btn-cpu-toggle">${state.cpuRunning ? t.cpuPause : t.cpuRun}</button>
              <button class="btn" id="btn-cpu-step">${t.cpuStep}</button>
              <button class="btn btn-ghost" id="btn-cpu-reset">${t.cpuReset}</button>
            </div>
            <div class="reg-grid">
              <div class="reg-cell"><span class="reg-label">A</span><span class="reg-val" id="reg-a">$00</span></div>
              <div class="reg-cell"><span class="reg-label">X</span><span class="reg-val" id="reg-x">$00</span></div>
              <div class="reg-cell"><span class="reg-label">Y</span><span class="reg-val" id="reg-y">$00</span></div>
              <div class="reg-cell"><span class="reg-label">SP</span><span class="reg-val" id="reg-sp">$FD</span></div>
              <div class="reg-cell"><span class="reg-label">PC</span><span class="reg-val" id="reg-pc">$0600</span></div>
              <div class="reg-cell"><span class="reg-label">CYC</span><span class="reg-val" id="reg-cyc">0</span></div>
            </div>
            <div class="reg-grid" style="grid-template-columns: 1.3fr 1fr;">
              <div class="reg-cell"><span class="reg-label">FLAGS</span><span class="reg-val" id="reg-p">nv-bdiZC</span></div>
              <div class="reg-cell"><span class="reg-label">LAST</span><span class="reg-val" id="reg-op">RESET</span></div>
            </div>
          </div>
        </div>
      </section>

      <div class="stack-col">
        <section class="panel">
          <div class="vscode-tabbar">
            <div class="vscode-tab">
              <span class="vscode-tab-dot asm"></span>
              <span>${demo.id}.asm</span>
            </div>
            <button class="btn btn-amber" id="btn-cpu-asm">${t.cpuAssemble}</button>
          </div>
          <div id="cpu-asm-mount" class="cm-mount" aria-label="${t.cpuAsmAria}"></div>
          <div class="vscode-statusbar">
            <span class="statusbar-group">
              <span id="editor-cursor">Ln ${state.editorCursor.line}, Col ${state.editorCursor.col}</span>
              <span>Spaces: 2</span>
              <span>UTF-8</span>
            </span>
            <span class="statusbar-group">
              <span>${pick(demo.desc)}</span>
              ${renderFontSelect(state.codeFont)}
              <span>6502 ASM</span>
            </span>
          </div>
          ${state.cpuError ? `<div class="panel-body"><div class="status-banner fail" style="margin:0">${state.cpuError}</div></div>` : ''}
        </section>

        <section class="panel">
          <div class="panel-head">
            <span class="panel-title">${t.vramTitle}</span>
          </div>
          <div class="panel-body">
            <div class="mem-dump" id="vram-dump"></div>
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderLessonWorkspace(level, chapter) {
  const t = tr();
  const idx = LEVELS.findIndex((l) => l.id === level.id);
  const nextLevel = LEVELS[idx + 1];

  const sectionsHtml = (level.sections || [])
    .map((sec) => {
      const codeHtml = sec.code ? `<pre class="lesson-code">${sec.code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>` : '';
      const tableHtml = sec.table
        ? `
          <div style="overflow-x:auto; margin-top:10px;">
            <table class="port-table">
              <thead>
                <tr>${pick(sec.table.headers).map((h) => `<th>${h}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${sec.table.rows
                  .map((r) => `<tr>${pick(r).map((cell) => `<td>${formatInlineCode(cell)}</td>`).join('')}</tr>`)
                  .join('')}
              </tbody>
            </table>
          </div>
        `
        : '';
      const tipHtml = sec.tip ? `<div class="lesson-tip">${formatInlineCode(pick(sec.tip))}</div>` : '';
      return `
        <section class="panel lesson-section">
          <h2>${pick(sec.heading)}</h2>
          <p>${formatInlineCode(pick(sec.body))}</p>
          ${codeHtml}
          ${tableHtml}
          ${tipHtml}
        </section>
      `;
    })
    .join('');

  return `
    <div class="level-hero">
      <div>
        <div class="level-eyebrow">${chapter.index} · ${pick(chapter.title)} · ${t.guideReadMins(level.readMins || 2)}</div>
        <h1>${pick(level.title)}<span class="level-hero-sub">${pick(level.subtitle)}</span></h1>
      </div>
      ${nextLevel ? `<button class="btn btn-primary" id="btn-lesson-continue-top">${t.guideContinue}</button>` : ''}
    </div>

    <div class="lesson-wrap">
      <section class="panel">
        <div class="panel-body">
          <p class="lesson-intro">${formatInlineCode(pick(level.intro))}</p>
        </div>
      </section>

      ${
        level.diagramType
          ? `
        <section class="panel">
          <div class="panel-head">
            <span class="panel-title">${t.guideDiagramTitle}</span>
          </div>
          <div class="panel-body" style="padding: 8px;">
            ${renderLessonDiagram(level.diagramType)}
          </div>
        </section>
      `
          : ''
      }

      ${sectionsHtml}

      ${
        nextLevel
          ? `
        <div class="lesson-cta">
          <button class="btn btn-primary" id="btn-lesson-continue">${t.guideContinue}</button>
        </div>
      `
          : ''
      }
    </div>
  `;
}

function render() {
  if (state.activeEditor) {
    state.activeEditor.destroy();
    state.activeEditor = null;
  }

  const level = getLevelById(state.activeId);
  const chapter = CHAPTERS.find((c) => c.id === level.chapter) || CHAPTERS[0];

  const mainView =
    level.kind === 'lesson'
      ? renderLessonWorkspace(level, chapter)
      : level.kind === 'cpu6502'
        ? renderCpuWorkspace(level, chapter)
        : renderVerilogWorkspace(level, chapter);

  appEl.innerHTML = `
    ${renderTopbar()}
    <div class="shell">
      ${renderSidebar()}
      <main class="workspace">
        ${mainView}
      </main>
    </div>
  `;

  bindEvents(level);

  if (level.kind === 'cpu6502') {
    paintCpuTelemetry();
  }
}

function bindEvents(level) {
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLang = btn.dataset.lang;
      if (nextLang !== getLang()) {
        setLang(nextLang);
        render();
      }
    });
  });

  document.querySelectorAll('[data-font-select]').forEach((sel) => {
    sel.addEventListener('change', () => {
      state.codeFont = applyMonoFont(sel.value);
      try {
        localStorage.setItem(STORAGE_FONT_KEY, state.codeFont);
      } catch {
        // Ignore storage restrictions.
      }
    });
  });

  const menuBtn = document.getElementById('btn-menu-toggle');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      state.sidebarOpen = !state.sidebarOpen;
      render();
    });
  }

  document.getElementById('btn-nav-prev')?.addEventListener('click', () => {
    const idx = LEVELS.findIndex((l) => l.id === state.activeId);
    if (idx > 0) selectLevel(LEVELS[idx - 1].id);
  });

  document.getElementById('btn-nav-next')?.addEventListener('click', () => {
    const idx = LEVELS.findIndex((l) => l.id === state.activeId);
    if (idx >= 0 && idx < LEVELS.length - 1) selectLevel(LEVELS[idx + 1].id);
  });

  document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
    if (!window.confirm(tr().resetProgressConfirm)) return;
    state.savedCode = {};
    state.completed = new Set();
    try {
      localStorage.removeItem(STORAGE_CODE_KEY);
      localStorage.removeItem(STORAGE_DONE_KEY);
      localStorage.removeItem(STORAGE_ACTIVE_KEY);
    } catch {
      // Ignore storage restrictions.
    }
    selectLevel(LEVELS[0].id);
  });

  document.querySelectorAll('[data-level-id]').forEach((btn) => {
    btn.addEventListener('click', () => selectLevel(btn.dataset.levelId));
  });

  if (level.kind === 'lesson') {
    const goNext = () => {
      state.completed.add(level.id);
      saveJson(STORAGE_DONE_KEY, [...state.completed]);
      const idx = LEVELS.findIndex((l) => l.id === level.id);
      if (LEVELS[idx + 1]) selectLevel(LEVELS[idx + 1].id);
      else render();
    };
    document.getElementById('btn-lesson-continue')?.addEventListener('click', goNext);
    document.getElementById('btn-lesson-continue-top')?.addEventListener('click', goNext);
    return;
  }

  if (level.kind === 'verilog') {
    const mountEl = document.getElementById('verilog-editor-mount');
    if (mountEl) {
      state.activeEditor = mountCodeEditor({
        container: mountEl,
        value: getLevelCode(level),
        language: 'verilog',
        minHeight: 300,
        errorLine: state.errorLine,
        onChange: (nextCode) => {
          state.errorLine = null;
          state.savedCode[level.id] = nextCode;
          saveJson(STORAGE_CODE_KEY, state.savedCode);
          if (level.mode === 'comb') {
            evaluateProbe(level, false);
            const wrap = document.getElementById('schematic-wrap');
            if (wrap) wrap.innerHTML = renderSchematic(level, state.probeValues);
          }
        },
        onRun: () => runLevelTests(level),
        onCursorChange: (pos) => {
          state.editorCursor = pos;
          const el = document.getElementById('editor-cursor');
          if (el) el.textContent = `Ln ${pos.line}, Col ${pos.col}`;
        },
      });
    }

    document.getElementById('btn-run-sim')?.addEventListener('click', () => runLevelTests(level));
    document.getElementById('btn-hint')?.addEventListener('click', () => {
      state.hintCount = Math.min(level.hints.length, state.hintCount + 1);
      render();
    });
    document.getElementById('btn-solution')?.addEventListener('click', () => {
      state.savedCode[level.id] = level.solution;
      saveJson(STORAGE_CODE_KEY, state.savedCode);
      state.errorLine = null;
      initProbeForLevel(level);
      render();
    });
    document.getElementById('btn-reset-code')?.addEventListener('click', () => {
      delete state.savedCode[level.id];
      saveJson(STORAGE_CODE_KEY, state.savedCode);
      state.lastResult = null;
      state.errorLine = null;
      state.selectedCaseIdx = -1;
      initProbeForLevel(level);
      render();
    });
    document.getElementById('btn-next-level')?.addEventListener('click', () => {
      const idx = LEVELS.findIndex((l) => l.id === level.id);
      if (LEVELS[idx + 1]) selectLevel(LEVELS[idx + 1].id);
    });
    document.getElementById('btn-tick-clk')?.addEventListener('click', () => {
      evaluateProbe(level, true);
      const wrap = document.getElementById('schematic-wrap');
      if (wrap) wrap.innerHTML = renderSchematic(level, state.probeValues);
    });

    document.querySelectorAll('[data-probe-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.probeToggle;
        state.probeInputs[name] = state.probeInputs[name] ? 0 : 1;
        state.selectedCaseIdx = -1;
        evaluateProbe(level, false);
        render();
      });
    });

    document.querySelectorAll('[data-probe-input]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const name = inp.dataset.probeInput;
        const w = parseInt(inp.dataset.probeWidth, 10) || 8;
        const raw = inp.value.trim();
        const parsed = raw.startsWith('0x') || raw.startsWith('0X')
          ? parseInt(raw.slice(2), 16)
          : parseInt(raw, 10);
        if (!Number.isNaN(parsed)) {
          state.probeInputs[name] = parsed & ((1 << w) - 1);
          state.selectedCaseIdx = -1;
          evaluateProbe(level, false);
          render();
        }
      });
    });

    document.querySelectorAll('[data-case-idx]').forEach((row) => {
      row.addEventListener('click', () => {
        const idx = parseInt(row.dataset.caseIdx, 10);
        if (state.lastResult && state.lastResult.cases[idx]) {
          state.selectedCaseIdx = idx;
          applyTestCaseToSchematic(level, state.lastResult.cases[idx]);
          render();
        }
      });
    });

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.resultTab = btn.dataset.tab;
        render();
      });
    });
  } else {
    // 6502 pixel canvas workbench event bindings
    const asmMount = document.getElementById('cpu-asm-mount');
    if (asmMount) {
      state.activeEditor = mountCodeEditor({
        container: asmMount,
        value: state.cpuAsm,
        language: 'asm6502',
        minHeight: 260,
        errorLine: state.errorLine,
        onChange: (nextAsm) => {
          state.errorLine = null;
          state.cpuAsm = nextAsm;
        },
        onRun: () => {
          assembleAndLoadCpu(true);
          render();
        },
        onCursorChange: (pos) => {
          state.editorCursor = pos;
          const el = document.getElementById('editor-cursor');
          if (el) el.textContent = `Ln ${pos.line}, Col ${pos.col}`;
        },
      });
    }

    document.querySelectorAll('[data-demo-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadCpuDemo(btn.dataset.demoId, true);
        render();
      });
    });

    document.getElementById('btn-cpu-toggle')?.addEventListener('click', () => {
      if (state.cpuRunning) {
        stopCpuLoop();
      } else {
        startCpuLoop();
      }
      render();
    });

    document.getElementById('btn-cpu-step')?.addEventListener('click', () => {
      stopCpuLoop();
      state.cpu.step();
      paintCpuTelemetry();
    });

    document.getElementById('btn-cpu-reset')?.addEventListener('click', () => {
      assembleAndLoadCpu(false);
      render();
    });

    document.getElementById('btn-cpu-asm')?.addEventListener('click', () => {
      assembleAndLoadCpu(true);
      render();
    });
  }
}

// ── Bootstrap Application ─────────────────────────────────────────────────────

setLang(getLang());
state.codeFont = applyMonoFont(state.codeFont);
const initialLevel = getLevelById(state.activeId);
if (initialLevel.kind === 'cpu6502') {
  assembleAndLoadCpu(true);
} else {
  initProbeForLevel(initialLevel);
}
render();
