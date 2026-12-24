/**
 * GateForge — Crisp EDA-grade interactive SVG schematic renderer (Light theme).
 * Renders bespoke, textbook-style circuit diagrams with live signal coloring,
 * bus width ticks, junction dots, and status indicators.
 */

import { pick, tr } from '../i18n.js';

const C_LOW = '#cbd5e1';
const C_HIGH = '#16a34a';
const C_CTRL = '#d97706';
const C_BUS = '#2563eb';
const C_STROKE = '#475569';
const C_TEXT = '#1e293b';
const C_MUTED = '#64748b';

function wireColor(val, kind = 'data') {
  if (!val) return C_LOW;
  if (kind === 'ctrl') return C_CTRL;
  if (kind === 'bus') return C_BUS;
  return C_HIGH;
}

function fmtHex(val, width) {
  const digits = Math.ceil(width / 4);
  return '0x' + (val >>> 0).toString(16).toUpperCase().padStart(digits, '0');
}

function pinPill(x, y, name, val, width = 1, kind = 'data', align = 'left') {
  const active = Boolean(val);
  const valText = width === 1 ? String(val & 1) : fmtHex(val, width);
  const accent = kind === 'ctrl' ? C_CTRL : kind === 'bus' ? C_BUS : C_HIGH;
  const bg = active ? (kind === 'ctrl' ? '#fffbeb' : kind === 'bus' ? '#eff6ff' : '#f0fdf4') : '#ffffff';
  const border = active ? accent : '#cbd5e1';
  const valColor = active ? accent : '#64748b';

  const nameW = name.length * 6.8 + 10;
  const valW = valText.length * 6.8 + 10;
  const totalW = nameW + valW + 4;
  const x0 = align === 'left' ? x - totalW : align === 'center' ? x - totalW / 2 : x;

  return `
    <g filter="url(#gf-shadow-sm)">
      <rect x="${x0}" y="${y - 12}" width="${totalW}" height="24" rx="5" fill="${bg}" stroke="${border}" stroke-width="1.25" />
      <text x="${x0 + 6}" y="${y + 4}" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="10.5" font-weight="600">${name}</text>
      <line x1="${x0 + nameW}" y1="${y - 8}" x2="${x0 + nameW}" y2="${y + 8}" stroke="${border}" stroke-opacity="0.55" stroke-width="1"/>
      <text x="${x0 + nameW + valW / 2 + 2}" y="${y + 4}" text-anchor="middle" fill="${valColor}" font-family="var(--font-mono)" font-size="10.5" font-weight="700">${valText}</text>
    </g>
  `;
}

function busTick(x, y, bits) {
  return `
    <line x1="${x - 4}" y1="${y + 5}" x2="${x + 4}" y2="${y - 5}" stroke="${C_MUTED}" stroke-width="1.3"/>
    <text x="${x}" y="${y - 8}" text-anchor="middle" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="9" font-weight="600">${bits}</text>
  `;
}

function ledChip(x, y, label, on) {
  const fill = on ? '#22c55e' : '#e2e8f0';
  const ring = on ? '#15803d' : '#94a3b8';
  const txt = on ? '#ffffff' : '#64748b';
  return `
    <g>
      <circle cx="${x}" cy="${y}" r="12" fill="${fill}" stroke="${ring}" stroke-width="1.5"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" fill="${txt}" font-family="var(--font-mono)" font-size="11" font-weight="700">${label}</text>
    </g>
  `;
}

function svgShell(label, body, height = 200) {
  return `
    <svg viewBox="0 0 460 ${height}" class="schematic-svg" role="img" aria-label="${label}">
      <defs>
        <pattern id="gf-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="#d8dee6" />
        </pattern>
        <filter id="gf-shadow" x="-12%" y="-12%" width="124%" height="128%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0f172a" flood-opacity="0.08"/>
        </filter>
        <filter id="gf-shadow-sm" x="-10%" y="-10%" width="120%" height="124%">
          <feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="#0f172a" flood-opacity="0.06"/>
        </filter>
      </defs>
      <rect x="0" y="0" width="460" height="${height}" rx="8" fill="#f8fafc"/>
      <rect x="0" y="0" width="460" height="${height}" rx="8" fill="url(#gf-dots)"/>
      ${body}
    </svg>
  `;
}

export function renderSchematic(level, values = {}) {
  const v = (k) => values[k] ?? 0;
  const label = tr().schematicAria(pick(level.title));

  switch (level.schematicType) {
    case 'wire_pass': {
      const i1 = v('in_sig') & 1;
      const o1 = v('out_sig') & 1;
      const bi = v('bus_in');
      const bo = v('bus_out');
      return svgShell(label, `
        <!-- 1-bit wire -->
        <line x1="112" y1="64" x2="348" y2="64" stroke="${wireColor(i1)}" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="196" y="49" width="68" height="30" rx="6" fill="#ffffff" stroke="${C_STROKE}" stroke-width="1.5" filter="url(#gf-shadow)"/>
        <text x="230" y="68" text-anchor="middle" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="10" font-weight="600">assign</text>
        ${pinPill(108, 64, 'in_sig', i1, 1, 'data', 'left')}
        ${pinPill(352, 64, 'out_sig', o1, 1, 'data', 'right')}

        <!-- 4-bit bus -->
        <line x1="112" y1="136" x2="348" y2="136" stroke="${wireColor(bi, 'bus')}" stroke-width="4" stroke-linecap="round"/>
        ${busTick(152, 136, '4')}
        ${busTick(308, 136, '4')}
        <rect x="190" y="121" width="80" height="30" rx="6" fill="#ffffff" stroke="${C_STROKE}" stroke-width="1.5" filter="url(#gf-shadow)"/>
        <text x="230" y="140" text-anchor="middle" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="10" font-weight="600">bus [3:0]</text>
        ${pinPill(108, 136, 'bus_in', bi, 4, 'bus', 'left')}
        ${pinPill(352, 136, 'bus_out', bo, 4, 'bus', 'right')}
      `);
    }

    case 'bus_const': {
      const data = v('data');
      const vcc = v('vcc') & 1;
      const magic = v('magic');
      const flipped = v('flipped');
      return svgShell(label, `
        <!-- Constant VCC -->
        <line x1="210" y1="42" x2="338" y2="42" stroke="${wireColor(vcc)}" stroke-width="2.5"/>
        <rect x="148" y="28" width="62" height="28" rx="6" fill="#ffffff" stroke="${C_HIGH}" stroke-width="1.5" filter="url(#gf-shadow)"/>
        <text x="179" y="46" text-anchor="middle" fill="${C_HIGH}" font-family="var(--font-mono)" font-size="11" font-weight="700">1'b1</text>
        ${pinPill(342, 42, 'vcc', vcc, 1, 'data', 'right')}

        <!-- Constant 8'hA5 -->
        <line x1="210" y1="100" x2="338" y2="100" stroke="${wireColor(magic, 'bus')}" stroke-width="3.6"/>
        ${busTick(272, 100, '8')}
        <rect x="148" y="86" width="62" height="28" rx="6" fill="#ffffff" stroke="${C_BUS}" stroke-width="1.5" filter="url(#gf-shadow)"/>
        <text x="179" y="104" text-anchor="middle" fill="${C_BUS}" font-family="var(--font-mono)" font-size="11" font-weight="700">8'hA5</text>
        ${pinPill(342, 100, 'magic', magic, 8, 'bus', 'right')}

        <!-- Data XOR 0xFF -->
        <line x1="112" y1="158" x2="188" y2="158" stroke="${wireColor(data, 'bus')}" stroke-width="3.6"/>
        ${busTick(146, 158, '8')}
        <rect x="188" y="142" width="84" height="32" rx="6" fill="#ffffff" stroke="${C_STROKE}" stroke-width="1.6" filter="url(#gf-shadow)"/>
        <text x="230" y="162" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="11" font-weight="700">^ 8'hFF</text>
        <line x1="272" y1="158" x2="338" y2="158" stroke="${wireColor(flipped, 'bus')}" stroke-width="3.6"/>
        ${busTick(304, 158, '8')}
        ${pinPill(108, 158, 'data', data, 8, 'bus', 'left')}
        ${pinPill(342, 158, 'flipped', flipped, 8, 'bus', 'right')}
      `);
    }

    case 'bus_slice': {
      const b = v('byte_in');
      const hi = v('hi');
      const lo = v('lo');
      const sw = v('swapped');
      return svgShell(label, `
        <!-- Input trunk -->
        <line x1="116" y1="100" x2="176" y2="100" stroke="${wireColor(b, 'bus')}" stroke-width="4"/>
        ${busTick(146, 100, '8')}
        <circle cx="176" cy="100" r="4" fill="${wireColor(b, 'bus')}"/>

        <!-- Upper [7:4] branch -->
        <path d="M176 100 V46 H334" fill="none" stroke="${wireColor(hi, 'bus')}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="206" y="34" width="54" height="24" rx="5" fill="#ffffff" stroke="${C_STROKE}" stroke-width="1.4" filter="url(#gf-shadow-sm)"/>
        <text x="233" y="50" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="10" font-weight="600">[7:4]</text>

        <!-- Lower [3:0] branch -->
        <path d="M176 100 V154 H334" fill="none" stroke="${wireColor(lo, 'ctrl')}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="206" y="142" width="54" height="24" rx="5" fill="#ffffff" stroke="${C_STROKE}" stroke-width="1.4" filter="url(#gf-shadow-sm)"/>
        <text x="233" y="158" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="10" font-weight="600">[3:0]</text>

        <!-- Swapped concat box -->
        <path d="M276 46 V92 H286 M276 154 V108 H286" fill="none" stroke="${C_MUTED}" stroke-width="1.8" stroke-dasharray="3 2"/>
        <rect x="278" y="84" width="56" height="32" rx="6" fill="#ffffff" stroke="${C_STROKE}" stroke-width="1.6" filter="url(#gf-shadow)"/>
        <text x="306" y="104" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="10" font-weight="700">{lo,hi}</text>

        ${pinPill(112, 100, 'byte_in', b, 8, 'bus', 'left')}
        ${pinPill(338, 46, 'hi', hi, 4, 'bus', 'right')}
        ${pinPill(338, 100, 'swapped', sw, 8, 'bus', 'right')}
        ${pinPill(338, 154, 'lo', lo, 4, 'ctrl', 'right')}
      `);
    }

    case 'inv_gate': {
      const a = v('a') & 1;
      const y = v('y') & 1;
      return svgShell(label, `
        <line x1="108" y1="100" x2="174" y2="100" stroke="${wireColor(a)}" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="164" cy="100" r="4" fill="${wireColor(a)}"/>
        <path d="M164 100 V78 H196 M164 100 V122 H196" fill="none" stroke="${wireColor(a)}" stroke-width="2.5" stroke-linejoin="round"/>
        <g filter="url(#gf-shadow)">
          <path d="M196 66 H232 A34 34 0 0 1 232 134 H196 Z" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <circle cx="274" cy="100" r="7" fill="#ffffff" stroke="${wireColor(y)}" stroke-width="2.2"/>
        </g>
        <text x="226" y="104" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="11.5" font-weight="700">NAND</text>
        <line x1="281" y1="100" x2="352" y2="100" stroke="${wireColor(y)}" stroke-width="2.8" stroke-linecap="round"/>
        ${pinPill(104, 100, 'a', a, 1, 'data', 'left')}
        ${pinPill(356, 100, 'y', y, 1, 'data', 'right')}
      `);
    }

    case 'and_gate': {
      const a = v('a') & 1;
      const b = v('b') & 1;
      const n = (a & b) ^ 1;
      const y = v('y') & 1;
      return svgShell(label, `
        <line x1="96" y1="74" x2="150" y2="74" stroke="${wireColor(a)}" stroke-width="2.6"/>
        <line x1="96" y1="126" x2="150" y2="126" stroke="${wireColor(b)}" stroke-width="2.6"/>
        <g filter="url(#gf-shadow)">
          <path d="M150 62 H182 A38 38 0 0 1 182 138 H150 Z" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <circle cx="227" cy="100" r="6.5" fill="#ffffff" stroke="${wireColor(n, 'ctrl')}" stroke-width="2.2"/>
        </g>
        <text x="178" y="104" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="10.5" font-weight="700">NAND</text>
        <line x1="234" y1="100" x2="274" y2="100" stroke="${wireColor(n, 'ctrl')}" stroke-width="2.5"/>
        <text x="254" y="88" text-anchor="middle" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="10" font-weight="600">n:${n}</text>
        <g filter="url(#gf-shadow)">
          <polygon points="274,76 274,124 316,100" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="323" cy="100" r="6.5" fill="#ffffff" stroke="${wireColor(y)}" stroke-width="2.2"/>
        </g>
        <line x1="330" y1="100" x2="366" y2="100" stroke="${wireColor(y)}" stroke-width="2.6"/>
        ${pinPill(92, 74, 'a', a, 1, 'data', 'left')}
        ${pinPill(92, 126, 'b', b, 1, 'data', 'left')}
        ${pinPill(370, 100, 'y', y, 1, 'data', 'right')}
      `);
    }

    case 'or_gate': {
      const a = v('a') & 1;
      const b = v('b') & 1;
      const y = v('y') & 1;
      return svgShell(label, `
        <line x1="108" y1="76" x2="188" y2="76" stroke="${wireColor(a)}" stroke-width="2.8"/>
        <line x1="108" y1="124" x2="188" y2="124" stroke="${wireColor(b)}" stroke-width="2.8"/>
        <g filter="url(#gf-shadow)">
          <path d="M174 60 Q198 100 174 140 Q242 138 282 100 Q242 62 174 60 Z" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2" stroke-linejoin="round"/>
        </g>
        <text x="224" y="105" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="12" font-weight="700">OR</text>
        <line x1="282" y1="100" x2="352" y2="100" stroke="${wireColor(y)}" stroke-width="2.8"/>
        ${pinPill(104, 76, 'a', a, 1, 'data', 'left')}
        ${pinPill(104, 124, 'b', b, 1, 'data', 'left')}
        ${pinPill(356, 100, 'y', y, 1, 'data', 'right')}
      `);
    }

    case 'xor_gate': {
      const a = v('a') & 1;
      const b = v('b') & 1;
      const y = v('y') & 1;
      return svgShell(label, `
        <line x1="108" y1="76" x2="184" y2="76" stroke="${wireColor(a)}" stroke-width="2.8"/>
        <line x1="108" y1="124" x2="184" y2="124" stroke="${wireColor(b)}" stroke-width="2.8"/>
        <path d="M162 60 Q186 100 162 140" fill="none" stroke="${C_STROKE}" stroke-width="2" stroke-linecap="round"/>
        <g filter="url(#gf-shadow)">
          <path d="M176 60 Q200 100 176 140 Q244 138 284 100 Q244 62 176 60 Z" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2" stroke-linejoin="round"/>
        </g>
        <text x="226" y="105" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="12" font-weight="700">XOR</text>
        <line x1="284" y1="100" x2="352" y2="100" stroke="${wireColor(y)}" stroke-width="2.8"/>
        ${pinPill(104, 76, 'a', a, 1, 'data', 'left')}
        ${pinPill(104, 124, 'b', b, 1, 'data', 'left')}
        ${pinPill(356, 100, 'y', y, 1, 'data', 'right')}
      `);
    }

    case 'mux2_1': {
      const a = v('a') & 1;
      const b = v('b') & 1;
      const sel = v('sel') & 1;
      const y = v('y') & 1;
      return svgShell(label, `
        <line x1="110" y1="68" x2="188" y2="68" stroke="${wireColor(a)}" stroke-width="2.8"/>
        <line x1="110" y1="116" x2="188" y2="116" stroke="${wireColor(b)}" stroke-width="2.8"/>
        <line x1="230" y1="164" x2="230" y2="136" stroke="${wireColor(sel, 'ctrl')}" stroke-width="2.5"/>
        <g filter="url(#gf-shadow)">
          <polygon points="188,42 272,60 272,124 188,142" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2" stroke-linejoin="round"/>
        </g>
        <line x1="196" y1="${sel ? 116 : 68}" x2="264" y2="92" stroke="${wireColor(y)}" stroke-width="2.4" stroke-dasharray="5 3"/>
        <text x="202" y="72" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="10" font-weight="700">0</text>
        <text x="202" y="120" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="10" font-weight="700">1</text>
        <text x="236" y="96" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="11.5" font-weight="700">MUX</text>
        <line x1="272" y1="92" x2="352" y2="92" stroke="${wireColor(y)}" stroke-width="2.8"/>
        ${pinPill(106, 68, 'a', a, 1, 'data', 'left')}
        ${pinPill(106, 116, 'b', b, 1, 'data', 'left')}
        ${pinPill(230, 178, 'sel', sel, 1, 'ctrl', 'center')}
        ${pinPill(356, 92, 'y', y, 1, 'data', 'right')}
      `);
    }

    case 'mux4_8': {
      const d0 = v('d0'), d1 = v('d1'), d2 = v('d2'), d3 = v('d3');
      const sel = v('sel') & 3;
      const y = v('y');
      const ys = [44, 78, 112, 146];
      return svgShell(label, `
        ${[d0, d1, d2, d3].map((val, i) => `
          <line x1="108" y1="${ys[i]}" x2="188" y2="${ys[i]}" stroke="${wireColor(val, 'bus')}" stroke-width="3"/>
          ${pinPill(104, ys[i], `d${i}`, val, 8, 'bus', 'left')}
        `).join('')}
        <line x1="230" y1="184" x2="230" y2="156" stroke="${wireColor(sel, 'ctrl')}" stroke-width="2.6"/>
        <g filter="url(#gf-shadow)">
          <polygon points="188,26 274,48 274,142 188,164" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2" stroke-linejoin="round"/>
        </g>
        <line x1="196" y1="${ys[sel]}" x2="266" y2="95" stroke="${wireColor(y, 'bus')}" stroke-width="2.4" stroke-dasharray="5 3"/>
        ${ys.map((yy, i) => `<text x="200" y="${yy + 4}" fill="${sel === i ? C_BUS : C_MUTED}" font-family="var(--font-mono)" font-size="9.5" font-weight="700">${i}</text>`).join('')}
        <text x="238" y="99" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="11.5" font-weight="700">4:1</text>
        <line x1="274" y1="95" x2="348" y2="95" stroke="${wireColor(y, 'bus')}" stroke-width="3.6"/>
        ${busTick(310, 95, '8')}
        ${pinPill(230, 198, 'sel', sel, 2, 'ctrl', 'center')}
        ${pinPill(352, 95, 'y', y, 8, 'bus', 'right')}
      `, 220);
    }

    case 'half_adder': {
      const a = v('a') & 1, b = v('b') & 1;
      const sum = v('sum') & 1, carry = v('carry') & 1;
      return svgShell(label, `
        <!-- Input lines & junctions -->
        <line x1="94" y1="58" x2="196" y2="58" stroke="${wireColor(a)}" stroke-width="2.4"/>
        <circle cx="136" cy="58" r="3.5" fill="${wireColor(a)}"/>
        <path d="M136 58 V128 H196" fill="none" stroke="${wireColor(a)}" stroke-width="2.2" stroke-linejoin="round"/>

        <line x1="94" y1="154" x2="196" y2="154" stroke="${wireColor(b)}" stroke-width="2.4"/>
        <circle cx="154" cy="154" r="3.5" fill="${wireColor(b)}"/>
        <path d="M154 154 V84 H196" fill="none" stroke="${wireColor(b)}" stroke-width="2.2" stroke-linejoin="round"/>

        <!-- XOR gate (sum) -->
        <path d="M186 46 Q202 71 186 96" fill="none" stroke="${C_STROKE}" stroke-width="1.8"/>
        <g filter="url(#gf-shadow)">
          <path d="M196 46 Q212 71 196 96 Q244 95 270 71 Q244 47 196 46 Z" fill="#ffffff" stroke="${C_STROKE}" stroke-width="1.9"/>
        </g>
        <text x="230" y="75" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="10" font-weight="700">XOR</text>
        <line x1="270" y1="71" x2="346" y2="71" stroke="${wireColor(sum)}" stroke-width="2.6"/>

        <!-- AND gate (carry) -->
        <g filter="url(#gf-shadow)">
          <path d="M196 116 H232 A25 25 0 0 1 232 166 H196 Z" fill="#ffffff" stroke="${C_STROKE}" stroke-width="1.9"/>
        </g>
        <text x="224" y="145" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="10" font-weight="700">AND</text>
        <line x1="257" y1="141" x2="346" y2="141" stroke="${wireColor(carry)}" stroke-width="2.6"/>

        ${pinPill(90, 58, 'a', a, 1, 'data', 'left')}
        ${pinPill(90, 154, 'b', b, 1, 'data', 'left')}
        ${pinPill(350, 71, 'sum', sum, 1, 'data', 'right')}
        ${pinPill(350, 141, 'carry', carry, 1, 'data', 'right')}
      `);
    }

    case 'full_adder': {
      const a = v('a') & 1, b = v('b') & 1, cin = v('cin') & 1;
      const sum = v('sum') & 1, cout = v('cout') & 1;
      return svgShell(label, `
        <line x1="108" y1="62" x2="180" y2="62" stroke="${wireColor(a)}" stroke-width="2.6"/>
        <line x1="108" y1="104" x2="180" y2="104" stroke="${wireColor(b)}" stroke-width="2.6"/>
        <line x1="108" y1="146" x2="180" y2="146" stroke="${wireColor(cin, 'ctrl')}" stroke-width="2.6"/>
        <g filter="url(#gf-shadow)">
          <rect x="180" y="42" width="104" height="122" rx="10" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <circle cx="232" cy="92" r="18" fill="#f1f5f9" stroke="${C_STROKE}" stroke-width="1.5"/>
          <text x="232" y="98" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="18" font-weight="700">+</text>
          <text x="232" y="132" text-anchor="middle" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="10" font-weight="600">FULL ADDER</text>
        </g>
        <line x1="284" y1="78" x2="348" y2="78" stroke="${wireColor(sum)}" stroke-width="2.6"/>
        <line x1="284" y1="128" x2="348" y2="128" stroke="${wireColor(cout, 'ctrl')}" stroke-width="2.6"/>
        ${pinPill(104, 62, 'a', a, 1, 'data', 'left')}
        ${pinPill(104, 104, 'b', b, 1, 'data', 'left')}
        ${pinPill(104, 146, 'cin', cin, 1, 'ctrl', 'left')}
        ${pinPill(352, 78, 'sum', sum, 1, 'data', 'right')}
        ${pinPill(352, 128, 'cout', cout, 1, 'ctrl', 'right')}
      `);
    }

    case 'adder8': {
      const a = v('a'), b = v('b'), cin = v('cin') & 1;
      const sum = v('sum'), cout = v('cout') & 1;
      return svgShell(label, `
        <line x1="112" y1="62" x2="180" y2="62" stroke="${wireColor(a, 'bus')}" stroke-width="3.6"/>
        ${busTick(146, 62, '8')}
        <line x1="112" y1="110" x2="180" y2="110" stroke="${wireColor(b, 'bus')}" stroke-width="3.6"/>
        ${busTick(146, 110, '8')}
        <line x1="112" y1="152" x2="180" y2="152" stroke="${wireColor(cin, 'ctrl')}" stroke-width="2.4"/>
        <g filter="url(#gf-shadow)">
          <rect x="180" y="38" width="104" height="130" rx="10" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <text x="232" y="96" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="22" font-weight="700">Σ</text>
          <text x="232" y="122" text-anchor="middle" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="10" font-weight="600">8-BIT ADD</text>
        </g>
        <line x1="284" y1="80" x2="348" y2="80" stroke="${wireColor(sum, 'bus')}" stroke-width="3.6"/>
        ${busTick(316, 80, '8')}
        <line x1="284" y1="132" x2="348" y2="132" stroke="${wireColor(cout, 'ctrl')}" stroke-width="2.4"/>
        ${pinPill(108, 62, 'a', a, 8, 'bus', 'left')}
        ${pinPill(108, 110, 'b', b, 8, 'bus', 'left')}
        ${pinPill(108, 152, 'cin', cin, 1, 'ctrl', 'left')}
        ${pinPill(352, 80, 'sum', sum, 8, 'bus', 'right')}
        ${pinPill(352, 132, 'cout', cout, 1, 'ctrl', 'right')}
      `);
    }

    case 'mini_alu': {
      const a = v('a'), b = v('b'), op = v('op');
      const y = v('y'), zero = v('zero') & 1;
      const opNames = ['ADD', 'SUB', 'AND', 'OR', 'XOR', 'NOT', 'SHL', 'SHR'];
      return svgShell(label, `
        <line x1="110" y1="62" x2="178" y2="62" stroke="${wireColor(a, 'bus')}" stroke-width="3.5"/>
        ${busTick(144, 62, '8')}
        <line x1="110" y1="130" x2="178" y2="130" stroke="${wireColor(b, 'bus')}" stroke-width="3.5"/>
        ${busTick(144, 130, '8')}
        <line x1="230" y1="176" x2="230" y2="144" stroke="${wireColor(1, 'ctrl')}" stroke-width="2.5"/>
        <g filter="url(#gf-shadow)">
          <polygon points="178,34 282,60 282,132 178,158 178,112 204,96 178,80" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2" stroke-linejoin="round"/>
        </g>
        <text x="238" y="92" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="13" font-weight="700">ALU</text>
        <text x="238" y="110" text-anchor="middle" fill="${C_CTRL}" font-family="var(--font-mono)" font-size="10" font-weight="700">${opNames[op & 7]}</text>
        <line x1="282" y1="82" x2="348" y2="82" stroke="${wireColor(y, 'bus')}" stroke-width="3.5"/>
        ${busTick(314, 82, '8')}
        <line x1="282" y1="120" x2="348" y2="120" stroke="${wireColor(zero)}" stroke-width="2.4"/>
        ${pinPill(106, 62, 'a', a, 8, 'bus', 'left')}
        ${pinPill(106, 130, 'b', b, 8, 'bus', 'left')}
        ${pinPill(230, 190, 'op', op, 3, 'ctrl', 'center')}
        ${pinPill(352, 82, 'y', y, 8, 'bus', 'right')}
        ${pinPill(352, 120, 'zero', zero, 1, 'data', 'right')}
      `, 214);
    }

    case 'd_ff': {
      const clk = v('clk') & 1, rst = v('rst') & 1, d = v('d') & 1, q = v('q') & 1;
      return svgShell(label, `
        <line x1="108" y1="68" x2="180" y2="68" stroke="${wireColor(d)}" stroke-width="2.6"/>
        <line x1="108" y1="106" x2="180" y2="106" stroke="${wireColor(rst, 'ctrl')}" stroke-width="2.4"/>
        <line x1="108" y1="142" x2="180" y2="142" stroke="${wireColor(clk, 'ctrl')}" stroke-width="2.4"/>
        <g filter="url(#gf-shadow)">
          <rect x="180" y="42" width="104" height="122" rx="8" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <polyline points="180,134 192,142 180,150" fill="none" stroke="${C_CTRL}" stroke-width="2"/>
          <text x="194" y="72" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="11" font-weight="700">D</text>
          <text x="194" y="110" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="9.5" font-weight="600">RST</text>
          <text x="270" y="96" text-anchor="end" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="11" font-weight="700">Q</text>
          <text x="232" y="102" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="13" font-weight="700">DFF</text>
        </g>
        <line x1="284" y1="92" x2="352" y2="92" stroke="${wireColor(q)}" stroke-width="2.8"/>
        ${pinPill(104, 68, 'd', d, 1, 'data', 'left')}
        ${pinPill(104, 106, 'rst', rst, 1, 'ctrl', 'left')}
        ${pinPill(104, 142, 'clk', clk, 1, 'ctrl', 'left')}
        ${pinPill(356, 92, 'q', q, 1, 'data', 'right')}
      `);
    }

    case 'reg8': {
      const clk = v('clk') & 1, rst = v('rst') & 1, en = v('en') & 1;
      const d = v('d'), q = v('q');
      return svgShell(label, `
        <line x1="110" y1="54" x2="180" y2="54" stroke="${wireColor(d, 'bus')}" stroke-width="3.6"/>
        ${busTick(146, 54, '8')}
        <line x1="110" y1="96" x2="180" y2="96" stroke="${wireColor(en, 'ctrl')}" stroke-width="2.4"/>
        <line x1="110" y1="130" x2="180" y2="130" stroke="${wireColor(rst, 'ctrl')}" stroke-width="2.4"/>
        <line x1="110" y1="164" x2="180" y2="164" stroke="${wireColor(clk, 'ctrl')}" stroke-width="2.4"/>
        <g filter="url(#gf-shadow)">
          <rect x="180" y="34" width="108" height="148" rx="8" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <polyline points="180,156 192,164 180,172" fill="none" stroke="${C_CTRL}" stroke-width="2"/>
          <text x="194" y="58" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="10.5" font-weight="700">D</text>
          <text x="194" y="100" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="9.5" font-weight="600">EN</text>
          <text x="194" y="134" fill="${C_MUTED}" font-family="var(--font-mono)" font-size="9.5" font-weight="600">RST</text>
          <text x="236" y="104" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="12.5" font-weight="700">REG8</text>
          <text x="236" y="122" text-anchor="middle" fill="${C_BUS}" font-family="var(--font-mono)" font-size="11" font-weight="700">${fmtHex(q, 8)}</text>
        </g>
        <line x1="288" y1="100" x2="350" y2="100" stroke="${wireColor(q, 'bus')}" stroke-width="3.6"/>
        ${busTick(320, 100, '8')}
        ${pinPill(106, 54, 'd', d, 8, 'bus', 'left')}
        ${pinPill(106, 96, 'en', en, 1, 'ctrl', 'left')}
        ${pinPill(106, 130, 'rst', rst, 1, 'ctrl', 'left')}
        ${pinPill(106, 164, 'clk', clk, 1, 'ctrl', 'left')}
        ${pinPill(354, 100, 'q', q, 8, 'bus', 'right')}
      `, 210);
    }

    case 'pc8': {
      const clk = v('clk') & 1, rst = v('rst') & 1, load = v('load') & 1;
      const target = v('target'), pc = v('pc');
      return svgShell(label, `
        <!-- Feedback +1 loop -->
        <path d="M324 102 V30 H248 V52" fill="none" stroke="${C_BUS}" stroke-width="2" stroke-dasharray="4 3"/>
        <rect x="258" y="18" width="44" height="22" rx="5" fill="#ffffff" stroke="${C_BUS}" stroke-width="1.4" filter="url(#gf-shadow-sm)"/>
        <text x="280" y="33" text-anchor="middle" fill="${C_BUS}" font-family="var(--font-mono)" font-size="10.5" font-weight="700">+1</text>

        <line x1="112" y1="74" x2="180" y2="74" stroke="${wireColor(target, 'bus')}" stroke-width="3.4"/>
        <line x1="112" y1="110" x2="180" y2="110" stroke="${wireColor(load, 'ctrl')}" stroke-width="2.4"/>
        <line x1="112" y1="142" x2="180" y2="142" stroke="${wireColor(rst, 'ctrl')}" stroke-width="2.4"/>
        <line x1="112" y1="172" x2="180" y2="172" stroke="${wireColor(clk, 'ctrl')}" stroke-width="2.4"/>

        <g filter="url(#gf-shadow)">
          <rect x="180" y="52" width="112" height="136" rx="8" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <polyline points="180,164 192,172 180,180" fill="none" stroke="${C_CTRL}" stroke-width="2"/>
          <text x="236" y="108" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="13" font-weight="700">PC [7:0]</text>
          <text x="236" y="128" text-anchor="middle" fill="${C_BUS}" font-family="var(--font-mono)" font-size="12" font-weight="700">${fmtHex(pc, 8)}</text>
        </g>

        <line x1="292" y1="102" x2="350" y2="102" stroke="${wireColor(pc, 'bus')}" stroke-width="3.6"/>
        <circle cx="324" cy="102" r="3.5" fill="${C_BUS}"/>
        ${pinPill(108, 74, 'target', target, 8, 'bus', 'left')}
        ${pinPill(108, 110, 'load', load, 1, 'ctrl', 'left')}
        ${pinPill(108, 142, 'rst', rst, 1, 'ctrl', 'left')}
        ${pinPill(108, 172, 'clk', clk, 1, 'ctrl', 'left')}
        ${pinPill(354, 102, 'pc', pc, 8, 'bus', 'right')}
      `, 212);
    }

    case 'op_decoder': {
      const op = v('opcode');
      const rw = v('reg_write') & 1, alu = v('alu_en') & 1;
      const mw = v('mem_write') & 1, jmp = v('jump') & 1;
      const mnem = op === 0xa9 ? 'LDA' : op === 0x69 ? 'ADC' : op === 0x85 ? 'STA' : op === 0x4c ? 'JMP' : 'NOP';
      return svgShell(label, `
        <line x1="116" y1="104" x2="176" y2="104" stroke="${wireColor(op, 'bus')}" stroke-width="3.8"/>
        ${busTick(146, 104, '8')}
        <g filter="url(#gf-shadow)">
          <rect x="176" y="38" width="106" height="132" rx="10" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <text x="229" y="96" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="12" font-weight="700">DECODER</text>
          <text x="229" y="118" text-anchor="middle" fill="${C_CTRL}" font-family="var(--font-mono)" font-size="12" font-weight="700">${mnem}</text>
        </g>
        <line x1="282" y1="54" x2="338" y2="54" stroke="${wireColor(rw)}" stroke-width="2.5"/>
        <line x1="282" y1="88" x2="338" y2="88" stroke="${wireColor(alu)}" stroke-width="2.5"/>
        <line x1="282" y1="122" x2="338" y2="122" stroke="${wireColor(mw)}" stroke-width="2.5"/>
        <line x1="282" y1="156" x2="338" y2="156" stroke="${wireColor(jmp)}" stroke-width="2.5"/>
        ${pinPill(112, 104, 'opcode', op, 8, 'bus', 'left')}
        ${pinPill(342, 54, 'reg_write', rw, 1, 'data', 'right')}
        ${pinPill(342, 88, 'alu_en', alu, 1, 'data', 'right')}
        ${pinPill(342, 122, 'mem_write', mw, 1, 'data', 'right')}
        ${pinPill(342, 156, 'jump', jmp, 1, 'data', 'right')}
      `, 210);
    }

    case 'flags_unit': {
      const a = v('a'), b = v('b'), cin = v('cin') & 1, res = v('res');
      const fn = v('flag_n') & 1, fz = v('flag_z') & 1, fc = v('flag_c') & 1, fv = v('flag_v') & 1;
      return svgShell(label, `
        <line x1="108" y1="62" x2="172" y2="62" stroke="${wireColor(a, 'bus')}" stroke-width="3.4"/>
        <line x1="108" y1="106" x2="172" y2="106" stroke="${wireColor(b, 'bus')}" stroke-width="3.4"/>
        <line x1="108" y1="148" x2="172" y2="148" stroke="${wireColor(cin, 'ctrl')}" stroke-width="2.4"/>
        <g filter="url(#gf-shadow)">
          <rect x="172" y="38" width="124" height="132" rx="10" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <text x="234" y="72" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="11.5" font-weight="700">6502 FLAGS</text>
          <text x="234" y="94" text-anchor="middle" fill="${C_BUS}" font-family="var(--font-mono)" font-size="11.5" font-weight="700">res = ${fmtHex(res, 8)}</text>
          ${ledChip(194, 134, 'N', fn)}
          ${ledChip(221, 134, 'Z', fz)}
          ${ledChip(248, 134, 'C', fc)}
          ${ledChip(275, 134, 'V', fv)}
        </g>
        <line x1="296" y1="78" x2="352" y2="78" stroke="${wireColor(res, 'bus')}" stroke-width="3.5"/>
        ${pinPill(104, 62, 'a', a, 8, 'bus', 'left')}
        ${pinPill(104, 106, 'b', b, 8, 'bus', 'left')}
        ${pinPill(104, 148, 'cin', cin, 1, 'ctrl', 'left')}
        ${pinPill(356, 78, 'res', res, 8, 'bus', 'right')}
      `, 206);
    }

    default: {
      // Fallback generic IC package
      const inputs = level.ports.filter((p) => p.dir === 'input');
      const outputs = level.ports.filter((p) => p.dir === 'output');
      const maxPins = Math.max(inputs.length, outputs.length);
      const height = Math.max(180, maxPins * 34 + 44);
      const midY = height / 2;

      const leftLines = inputs.map((p, idx) => {
        const y = 38 + ((height - 76) / Math.max(1, inputs.length - 1 || 1)) * (inputs.length === 1 ? 0.5 : idx);
        const val = v(p.name);
        const kind = p.width > 1 ? 'bus' : 'data';
        return `
          <line x1="112" y1="${y}" x2="176" y2="${y}" stroke="${wireColor(val, kind)}" stroke-width="${p.width > 1 ? 3.2 : 2.4}"/>
          ${pinPill(108, y, p.name, val, p.width, kind, 'left')}
        `;
      }).join('');

      const rightLines = outputs.map((p, idx) => {
        const y = 38 + ((height - 76) / Math.max(1, outputs.length - 1 || 1)) * (outputs.length === 1 ? 0.5 : idx);
        const val = v(p.name);
        const kind = p.width > 1 ? 'bus' : 'data';
        return `
          <line x1="284" y1="${y}" x2="348" y2="${y}" stroke="${wireColor(val, kind)}" stroke-width="${p.width > 1 ? 3.2 : 2.4}"/>
          ${pinPill(352, y, p.name, val, p.width, kind, 'right')}
        `;
      }).join('');

      return svgShell(label, `
        <g filter="url(#gf-shadow)">
          <rect x="176" y="24" width="108" height="${height - 48}" rx="10" fill="#ffffff" stroke="${C_STROKE}" stroke-width="2"/>
          <path d="M218 24 A12 12 0 0 0 242 24" fill="none" stroke="${C_STROKE}" stroke-width="1.8"/>
          <text x="230" y="${midY - 4}" text-anchor="middle" fill="${C_TEXT}" font-family="var(--font-mono)" font-size="12" font-weight="700">${level.moduleName}</text>
          <text x="230" y="${midY + 14}" text-anchor="middle" fill="${C_MUTED}" font-family="var(--font-sans)" font-size="10">${pick(level.subtitle)}</text>
        </g>
        ${leftLines}
        ${rightLines}
      `, height);
    }
  }
}
