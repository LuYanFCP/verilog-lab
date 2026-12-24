/**
 * GateForge — Original SVG concept diagrams for interspersed knowledge lessons.
 */

import { getLang } from '../i18n.js';

function t(zh, en) {
  return getLang() === 'en' ? en : zh;
}

function frame(inner, height = 168) {
  return `
    <svg viewBox="0 0 640 ${height}" class="lesson-diagram-svg" role="img">
      <defs>
        <pattern id="ld-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="#d8dee6" />
        </pattern>
        <filter id="ld-shadow" x="-10%" y="-10%" width="120%" height="124%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-color="#0f172a" flood-opacity="0.06"/>
        </filter>
      </defs>
      <rect x="0" y="0" width="640" height="${height}" rx="8" fill="#f8fafc"/>
      <rect x="0" y="0" width="640" height="${height}" rx="8" fill="url(#ld-dots)"/>
      ${inner}
    </svg>
  `;
}

export function renderLessonDiagram(type) {
  switch (type) {
    case 'verilog_basics':
      return frame(`
        <!-- Software sequential side -->
        <rect x="20" y="18" width="276" height="132" rx="8" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" filter="url(#ld-shadow)"/>
        <text x="36" y="40" fill="#64748b" font-family="var(--font-sans)" font-size="11.5" font-weight="700">${t('软件思维：顺序执行', 'Software: Sequential')}</text>
        <rect x="36" y="54" width="68" height="32" rx="5" fill="#f1f5f9" stroke="#cbd5e1"/>
        <text x="70" y="74" text-anchor="middle" fill="#334155" font-family="var(--font-mono)" font-size="10.5">Step 1</text>
        <path d="M108 70 H126" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr)"/>
        <rect x="128" y="54" width="68" height="32" rx="5" fill="#f1f5f9" stroke="#cbd5e1"/>
        <text x="162" y="74" text-anchor="middle" fill="#334155" font-family="var(--font-mono)" font-size="10.5">Step 2</text>
        <path d="M200 70 H218" stroke="#94a3b8" stroke-width="2"/>
        <rect x="220" y="54" width="62" height="32" rx="5" fill="#f1f5f9" stroke="#cbd5e1"/>
        <text x="251" y="74" text-anchor="middle" fill="#334155" font-family="var(--font-mono)" font-size="10.5">Step 3</text>
        <text x="36" y="120" fill="#64748b" font-family="var(--font-sans)" font-size="11">${t('一次只执行一行指令', 'Runs one instruction at a time')}</text>

        <!-- Hardware concurrent side -->
        <rect x="318" y="18" width="302" height="132" rx="8" fill="#ffffff" stroke="#bbf7d0" stroke-width="1.6" filter="url(#ld-shadow)"/>
        <text x="334" y="40" fill="#15803d" font-family="var(--font-sans)" font-size="11.5" font-weight="700">${t('Verilog 硬件思维：全部并发', 'Verilog Hardware: Concurrent')}</text>
        <line x1="336" y1="64" x2="598" y2="64" stroke="#22c55e" stroke-width="2.4"/>
        <rect x="412" y="52" width="110" height="24" rx="5" fill="#f0fdf4" stroke="#22c55e"/>
        <text x="467" y="68" text-anchor="middle" fill="#15803d" font-family="var(--font-mono)" font-size="10.5" font-weight="600">assign y = ~a</text>

        <line x1="336" y1="100" x2="598" y2="100" stroke="#2563eb" stroke-width="3"/>
        <rect x="412" y="88" width="110" height="24" rx="5" fill="#eff6ff" stroke="#2563eb"/>
        <text x="467" y="104" text-anchor="middle" fill="#1d4ed8" font-family="var(--font-mono)" font-size="10.5" font-weight="600">assign z = a &amp; b</text>
        <text x="334" y="136" fill="#166534" font-family="var(--font-sans)" font-size="11">${t('所有导线与逻辑门在同一瞬间同时工作', 'Every wire and gate updates simultaneously')}</text>
      `);

    case 'binary_arith':
      return frame(`
        <text x="24" y="30" fill="#475569" font-family="var(--font-sans)" font-size="11.5" font-weight="700">${t('行波进位链：低位进位依次传递到高位', 'Ripple-Carry Chain: Low-Bit Carry Propagates Upward')}</text>
        ${[0, 1, 2, 3].map((i) => {
          const x = 52 + i * 142;
          return `
            <g filter="url(#ld-shadow)">
              <rect x="${x}" y="58" width="92" height="62" rx="8" fill="#ffffff" stroke="#475569" stroke-width="1.6"/>
              <text x="${x + 46}" y="84" text-anchor="middle" fill="#1e293b" font-family="var(--font-mono)" font-size="12" font-weight="700">FA ${i}</text>
              <text x="${x + 46}" y="104" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="10">a[${i}] + b[${i}]</text>
            </g>
            <line x1="${x + 46}" y1="120" x2="${x + 46}" y2="146" stroke="#16a34a" stroke-width="2.2"/>
            <text x="${x + 46}" y="158" text-anchor="middle" fill="#15803d" font-family="var(--font-mono)" font-size="10" font-weight="600">sum[${i}]</text>
            ${i < 3 ? `<line x1="${x + 92}" y1="89" x2="${x + 142}" y2="89" stroke="#d97706" stroke-width="2.4"/><text x="${x + 117}" y="82" text-anchor="middle" fill="#d97706" font-family="var(--font-mono)" font-size="9.5" font-weight="700">c${i + 1}</text>` : ''}
          `;
        }).join('')}
        <line x1="16" y1="89" x2="52" y2="89" stroke="#d97706" stroke-width="2.4"/>
        <text x="30" y="81" text-anchor="middle" fill="#d97706" font-family="var(--font-mono)" font-size="9.5" font-weight="700">cin</text>
        <line x1="570" y1="89" x2="620" y2="89" stroke="#d97706" stroke-width="2.4"/>
        <text x="598" y="81" text-anchor="middle" fill="#d97706" font-family="var(--font-mono)" font-size="9.5" font-weight="700">cout</text>
      `);

    case 'clock_seq':
      return frame(`
        <text x="24" y="28" fill="#475569" font-family="var(--font-sans)" font-size="11.5" font-weight="700">${t('时钟上升沿采样 (posedge clk)：仅在箭头处锁存 D 到 Q', 'Rising-Edge Sampling (posedge clk): Q Captures D Only at ↑')}</text>
        <!-- Vertical edge guides -->
        ${[150, 310, 470].map((x) => `
          <line x1="${x}" y1="38" x2="${x}" y2="152" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="4 3"/>
          <text x="${x}" y="48" text-anchor="middle" fill="#d97706" font-family="var(--font-mono)" font-size="11" font-weight="700">↑</text>
        `).join('')}
        <!-- clk -->
        <text x="26" y="72" fill="#d97706" font-family="var(--font-mono)" font-size="11" font-weight="700">clk</text>
        <path d="M70 78 H150 V56 H230 V78 H310 V56 H390 V78 H470 V56 H550 V78 H610" fill="none" stroke="#d97706" stroke-width="2.2"/>
        <!-- d -->
        <text x="26" y="110" fill="#2563eb" font-family="var(--font-mono)" font-size="11" font-weight="700">d</text>
        <path d="M70 116 H120 V94 H260 V116 H440 V94 H520 V116 H610" fill="none" stroke="#2563eb" stroke-width="2.2"/>
        <!-- q -->
        <text x="26" y="146" fill="#16a34a" font-family="var(--font-mono)" font-size="11" font-weight="700">q</text>
        <path d="M70 150 H150 V128 H310 V150 H470 V128 H610" fill="none" stroke="#16a34a" stroke-width="2.5"/>
      `);

    case 'cpu_arch':
      return frame(`
        <text x="24" y="28" fill="#475569" font-family="var(--font-sans)" font-size="11.5" font-weight="700">${t('6502 风格指令心跳：取指 → 译码 → 执行 → 更新标志', '6502-Style Heartbeat: Fetch → Decode → Execute → Flags')}</text>
        <g filter="url(#ld-shadow)">
          <rect x="24" y="54" width="124" height="72" rx="8" fill="#ffffff" stroke="#2563eb" stroke-width="1.6"/>
          <text x="86" y="84" text-anchor="middle" fill="#1d4ed8" font-family="var(--font-mono)" font-size="12" font-weight="700">1. FETCH</text>
          <text x="86" y="104" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="10">ROM[PC] → op</text>

          <rect x="182" y="54" width="128" height="72" rx="8" fill="#ffffff" stroke="#d97706" stroke-width="1.6"/>
          <text x="246" y="84" text-anchor="middle" fill="#b45309" font-family="var(--font-mono)" font-size="12" font-weight="700">2. DECODE</text>
          <text x="246" y="104" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="10">op → ctrl wires</text>

          <rect x="344" y="54" width="128" height="72" rx="8" fill="#ffffff" stroke="#16a34a" stroke-width="1.6"/>
          <text x="408" y="84" text-anchor="middle" fill="#15803d" font-family="var(--font-mono)" font-size="12" font-weight="700">3. EXECUTE</text>
          <text x="408" y="104" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="10">ALU + A/X/Y</text>

          <rect x="506" y="54" width="110" height="72" rx="8" fill="#ffffff" stroke="#475569" stroke-width="1.6"/>
          <text x="561" y="84" text-anchor="middle" fill="#1e293b" font-family="var(--font-mono)" font-size="12" font-weight="700">4. FLAGS</text>
          <text x="561" y="104" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="10">N · Z · C · V</text>
        </g>
        <line x1="148" y1="90" x2="182" y2="90" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="310" y1="90" x2="344" y2="90" stroke="#94a3b8" stroke-width="2.2"/>
        <line x1="472" y1="90" x2="506" y2="90" stroke="#94a3b8" stroke-width="2.2"/>
        <path d="M561 126 V150 H86 V126" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4 3"/>
      `);

    case 'memmap_vram':
      return frame(`
        <text x="24" y="30" fill="#475569" font-family="var(--font-sans)" font-size="11.5" font-weight="700">${t('64 KB 内存映射空间（写入 $0200–$02FF 直接点亮像素）', '64 KB Memory Map (Writes to $0200–$02FF Drive Pixels Directly)')}</text>
        <g filter="url(#ld-shadow)">
          <rect x="24" y="54" width="108" height="58" rx="6" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.5"/>
          <text x="78" y="79" text-anchor="middle" fill="#1d4ed8" font-family="var(--font-mono)" font-size="10.5" font-weight="700">Zero Page</text>
          <text x="78" y="97" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="9.5">$0000–$00FD</text>

          <rect x="140" y="54" width="76" height="58" rx="6" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.5"/>
          <text x="178" y="79" text-anchor="middle" fill="#b45309" font-family="var(--font-mono)" font-size="10.5" font-weight="700">RNG</text>
          <text x="178" y="97" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="9.5">$00FE</text>

          <rect x="224" y="54" width="96" height="58" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>
          <text x="272" y="79" text-anchor="middle" fill="#334155" font-family="var(--font-mono)" font-size="10.5" font-weight="700">Stack</text>
          <text x="272" y="97" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="9.5">$0100–$01FF</text>

          <rect x="328" y="54" width="144" height="58" rx="6" fill="#f0fdf4" stroke="#22c55e" stroke-width="1.8"/>
          <text x="400" y="79" text-anchor="middle" fill="#15803d" font-family="var(--font-mono)" font-size="11" font-weight="700">16×16 VRAM</text>
          <text x="400" y="97" text-anchor="middle" fill="#166534" font-family="var(--font-mono)" font-size="9.5">$0200–$02FF</text>

          <rect x="480" y="54" width="136" height="58" rx="6" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5"/>
          <text x="548" y="79" text-anchor="middle" fill="#1e293b" font-family="var(--font-mono)" font-size="10.5" font-weight="700">Program ROM</text>
          <text x="548" y="97" text-anchor="middle" fill="#64748b" font-family="var(--font-mono)" font-size="9.5">$0600–$FFFF</text>
        </g>
        <text x="400" y="142" text-anchor="middle" fill="#15803d" font-family="var(--font-mono)" font-size="10.5" font-weight="600">STA $0200,X  →  Pixel(X % 16, X / 16)</text>
      `);

    default:
      return '';
  }
}
