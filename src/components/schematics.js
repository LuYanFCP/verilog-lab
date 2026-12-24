/**
 * GateForge — Dynamic SVG circuit schematic renderer (Light theme).
 * Colors wires and bus badges according to live simulation signal values.
 */

import { pick, tr } from '../i18n.js';

function wireColor(val, isCtrl = false) {
  if (!val) return '#b8c0c8';
  return isCtrl ? '#ffa116' : '#2cbb5d';
}

function fmtHex(val, width) {
  const digits = Math.ceil(width / 4);
  return '0x' + (val >>> 0).toString(16).toUpperCase().padStart(digits, '0');
}

function badge(x, y, text, active = false, accent = '#2cbb5d') {
  const fill = active ? accent + '1f' : '#ffffff';
  const stroke = active ? accent : '#d1d5db';
  const txt = active ? '#1a1a1a' : '#595959';
  const w = Math.max(30, text.length * 7.8 + 14);
  return `
    <rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="22" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.2" />
    <text x="${x}" y="${y + 4}" text-anchor="middle" fill="${txt}" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">${text}</text>
  `;
}

export function renderSchematic(level, values = {}) {
  const v = (k) => values[k] ?? 0;
  const label = tr().schematicAria(pick(level.title));

  switch (level.schematicType) {
    case 'inv_gate': {
      const a = v('a') & 1;
      const y = v('y') & 1;
      return svgFrame(label, `
        <line x1="58" y1="65" x2="128" y2="65" stroke="${wireColor(a)}" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="110" cy="65" r="3" fill="${wireColor(a)}"/>
        <path d="M110 65 V48 H135 M110 65 V82 H135" stroke="${wireColor(a)}" stroke-width="2" fill="none" stroke-linejoin="round"/>
        <path d="M135 40 H164 A25 25 0 0 1 164 90 H135 Z" fill="#ffffff" stroke="#8c959f" stroke-width="1.8"/>
        <circle cx="195" cy="65" r="5.5" fill="#ffffff" stroke="${wireColor(y)}" stroke-width="2"/>
        <line x1="201" y1="65" x2="262" y2="65" stroke="${wireColor(y)}" stroke-width="2.5" stroke-linecap="round"/>
        <text x="158" y="69" text-anchor="middle" fill="#4b5563" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">NAND</text>
        ${badge(34, 65, `a:${a}`, a)}
        ${badge(286, 65, `y:${y}`, y)}
      `);
    }

    case 'and_gate': {
      const a = v('a') & 1;
      const b = v('b') & 1;
      const n = (a & b) ^ 1;
      const y = v('y') & 1;
      return svgFrame(label, `
        <line x1="54" y1="48" x2="112" y2="48" stroke="${wireColor(a)}" stroke-width="2.5"/>
        <line x1="54" y1="82" x2="112" y2="82" stroke="${wireColor(b)}" stroke-width="2.5"/>
        <path d="M112 38 H136 A27 27 0 0 1 136 92 H112 Z" fill="#ffffff" stroke="#8c959f" stroke-width="1.8"/>
        <circle cx="169" cy="65" r="5" fill="#ffffff" stroke="${wireColor(n, true)}" stroke-width="2"/>
        <line x1="174" y1="65" x2="196" y2="65" stroke="${wireColor(n, true)}" stroke-width="2.2"/>
        <polygon points="196,46 196,84 228,65" fill="#ffffff" stroke="#8c959f" stroke-width="1.8"/>
        <circle cx="234" cy="65" r="5" fill="#ffffff" stroke="${wireColor(y)}" stroke-width="2"/>
        <line x1="239" y1="65" x2="266" y2="65" stroke="${wireColor(y)}" stroke-width="2.5"/>
        <text x="132" y="69" text-anchor="middle" fill="#4b5563" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">NAND</text>
        ${badge(30, 48, `a:${a}`, a)}
        ${badge(30, 82, `b:${b}`, b)}
        ${badge(288, 65, `y:${y}`, y)}
      `);
    }

    case 'or_gate': {
      const a = v('a') & 1;
      const b = v('b') & 1;
      const y = v('y') & 1;
      return svgFrame(label, `
        <line x1="58" y1="48" x2="128" y2="48" stroke="${wireColor(a)}" stroke-width="2.5"/>
        <line x1="58" y1="82" x2="128" y2="82" stroke="${wireColor(b)}" stroke-width="2.5"/>
        <path d="M118 36 Q135 65 118 94 Q170 92 198 65 Q170 38 118 36 Z" fill="#ffffff" stroke="#8c959f" stroke-width="1.8"/>
        <line x1="198" y1="65" x2="262" y2="65" stroke="${wireColor(y)}" stroke-width="2.5"/>
        <text x="155" y="69" text-anchor="middle" fill="#4b5563" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">OR</text>
        ${badge(34, 48, `a:${a}`, a)}
        ${badge(34, 82, `b:${b}`, b)}
        ${badge(286, 65, `y:${y}`, y)}
      `);
    }

    case 'xor_gate': {
      const a = v('a') & 1;
      const b = v('b') & 1;
      const y = v('y') & 1;
      return svgFrame(label, `
        <line x1="58" y1="48" x2="124" y2="48" stroke="${wireColor(a)}" stroke-width="2.5"/>
        <line x1="58" y1="82" x2="124" y2="82" stroke="${wireColor(b)}" stroke-width="2.5"/>
        <path d="M110 36 Q128 65 110 94" stroke="#8c959f" stroke-width="1.8" fill="none"/>
        <path d="M122 36 Q140 65 122 94 Q174 92 202 65 Q174 38 122 36 Z" fill="#ffffff" stroke="#8c959f" stroke-width="1.8"/>
        <line x1="202" y1="65" x2="262" y2="65" stroke="${wireColor(y)}" stroke-width="2.5"/>
        <text x="159" y="69" text-anchor="middle" fill="#4b5563" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600">XOR</text>
        ${badge(34, 48, `a:${a}`, a)}
        ${badge(34, 82, `b:${b}`, b)}
        ${badge(286, 65, `y:${y}`, y)}
      `);
    }

    case 'mux2_1': {
      const a = v('a') & 1;
      const b = v('b') & 1;
      const sel = v('sel') & 1;
      const y = v('y') & 1;
      return svgFrame(label, `
        <line x1="58" y1="46" x2="126" y2="46" stroke="${wireColor(a)}" stroke-width="2.5"/>
        <line x1="58" y1="80" x2="126" y2="80" stroke="${wireColor(b)}" stroke-width="2.5"/>
        <line x1="160" y1="112" x2="160" y2="95" stroke="${wireColor(sel, true)}" stroke-width="2.2"/>
        <polygon points="126,28 194,42 194,88 126,102" fill="#ffffff" stroke="#8c959f" stroke-width="1.8"/>
        <line x1="132" y1="${sel ? 80 : 46}" x2="188" y2="65" stroke="${wireColor(y)}" stroke-width="2" stroke-dasharray="4 3"/>
        <line x1="194" y1="65" x2="262" y2="65" stroke="${wireColor(y)}" stroke-width="2.5"/>
        <text x="142" y="50" fill="#8c959f" font-family="JetBrains Mono, monospace" font-size="9">0</text>
        <text x="142" y="84" fill="#8c959f" font-family="JetBrains Mono, monospace" font-size="9">1</text>
        <text x="166" y="69" text-anchor="middle" fill="#4b5563" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">MUX</text>
        ${badge(34, 46, `a:${a}`, a)}
        ${badge(34, 80, `b:${b}`, b)}
        ${badge(160, 118, `sel:${sel}`, sel, '#ffa116')}
        ${badge(286, 65, `y:${y}`, y)}
      `);
    }

    default: {
      // Generic IC package diagram for multi-bit and sequential modules
      const inputs = level.ports.filter((p) => p.dir === 'input');
      const outputs = level.ports.filter((p) => p.dir === 'output');
      const maxPins = Math.max(inputs.length, outputs.length);
      const height = Math.max(128, maxPins * 28 + 38);
      const midY = height / 2;

      const leftLines = inputs.map((p, idx) => {
        const y = 30 + ((height - 60) / Math.max(1, inputs.length - 1 || 1)) * (inputs.length === 1 ? 0.5 : idx);
        const val = v(p.name);
        const isClk = p.name === 'clk' || p.name === 'rst' || p.name === 'en' || p.name === 'load' || p.name === 'op';
        const txt = p.width === 1 ? `${p.name}:${val}` : `${p.name}:${fmtHex(val, p.width)}`;
        return `
          <line x1="78" y1="${y}" x2="112" y2="${y}" stroke="${wireColor(val, isClk)}" stroke-width="${p.width > 1 ? 3 : 2}"/>
          <circle cx="112" cy="${y}" r="2.8" fill="${wireColor(val, isClk)}"/>
          ${badge(42, y, txt, Boolean(val), isClk ? '#ffa116' : '#2cbb5d')}
        `;
      }).join('');

      const rightLines = outputs.map((p, idx) => {
        const y = 30 + ((height - 60) / Math.max(1, outputs.length - 1 || 1)) * (outputs.length === 1 ? 0.5 : idx);
        const val = v(p.name);
        const txt = p.width === 1 ? `${p.name}:${val}` : `${p.name}:${fmtHex(val, p.width)}`;
        return `
          <line x1="208" y1="${y}" x2="242" y2="${y}" stroke="${wireColor(val)}" stroke-width="${p.width > 1 ? 3 : 2}"/>
          <circle cx="208" cy="${y}" r="2.8" fill="${wireColor(val)}"/>
          ${badge(278, y, txt, Boolean(val), '#2cbb5d')}
        `;
      }).join('');

      return `
        <svg viewBox="0 0 324 ${height}" class="schematic-svg" role="img" aria-label="${label}">
          <rect x="112" y="16" width="96" height="${height - 32}" rx="8" fill="#ffffff" stroke="#8c959f" stroke-width="1.8"/>
          <path d="M150 16 A10 10 0 0 0 170 16" fill="none" stroke="#8c959f" stroke-width="1.6"/>
          <text x="160" y="${midY - 6}" text-anchor="middle" fill="#1a1a1a" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700">${level.moduleName}</text>
          <text x="160" y="${midY + 12}" text-anchor="middle" fill="#8c8c8c" font-family="Noto Sans SC, sans-serif" font-size="10">${pick(level.subtitle)}</text>
          ${leftLines}
          ${rightLines}
        </svg>
      `;
    }
  }
}

function svgFrame(label, inner) {
  return `<svg viewBox="0 0 320 132" class="schematic-svg" role="img" aria-label="${label}">${inner}</svg>`;
}
