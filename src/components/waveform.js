/**
 * GateForge — Interactive SVG timing waveform renderer (Light theme).
 */

import { tr } from '../i18n.js';

function fmtBusVal(val, width) {
  if (width === 1) return String(val & 1);
  return '0x' + (val >>> 0).toString(16).toUpperCase().padStart(Math.ceil(width / 4), '0');
}

export function renderWaveform(ports, traces) {
  const t = tr();
  if (!traces || traces.length === 0) {
    return `<div class="waveform-empty">${t.waveformEmpty}</div>`;
  }

  const labelW = 86;
  const colW = Math.max(58, Math.min(96, Math.floor(540 / traces.length)));
  const rowH = 34;
  const topPad = 24;
  const totalW = labelW + traces.length * colW + 16;
  const totalH = topPad + ports.length * rowH + 10;

  // Column headers and vertical dashed guides
  const headers = traces
    .map((trItem, idx) => {
      const x = labelW + idx * colW;
      const fill = trItem.passed === false ? '#ef4743' : '#8c8c8c';
      return `
        <line x1="${x}" y1="${topPad - 4}" x2="${x}" y2="${totalH - 6}" stroke="#e5e7eb" stroke-width="1" stroke-dasharray="3 3"/>
        <text x="${x + colW / 2}" y="15" text-anchor="middle" fill="${fill}" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">T${idx}</text>
      `;
    })
    .join('');

  const rows = ports
    .map((port, rIdx) => {
      const yTop = topPad + rIdx * rowH;
      const yMid = yTop + rowH / 2;
      const yHigh = yTop + 8;
      const yLow = yTop + rowH - 8;
      const isOut = port.dir === 'output';
      const stroke = isOut ? '#2cbb5d' : port.name === 'clk' ? '#ffa116' : '#1677ff';

      let wave = '';
      if (port.width === 1) {
        // 1-bit stepped digital waveform
        let d = '';
        traces.forEach((trItem, cIdx) => {
          const val = (trItem.values[port.name] ?? 0) & 1;
          const x0 = labelW + cIdx * colW;
          const x1 = x0 + colW;
          const y = val ? yHigh : yLow;
          if (cIdx === 0) {
            d += `M ${x0} ${y} L ${x1} ${y}`;
          } else {
            d += ` L ${x0} ${y} L ${x1} ${y}`;
          }
        });
        wave = `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`;
      } else {
        // Multi-bit bus hexagonal cells
        wave = traces
          .map((trItem, cIdx) => {
            const val = trItem.values[port.name] ?? 0;
            const x0 = labelW + cIdx * colW + 2;
            const x1 = labelW + (cIdx + 1) * colW - 2;
            const slant = 5;
            const pts = `${x0},${yMid} ${x0 + slant},${yHigh} ${x1 - slant},${yHigh} ${x1},${yMid} ${x1 - slant},${yLow} ${x0 + slant},${yLow}`;
            return `
              <polygon points="${pts}" fill="${stroke}14" stroke="${stroke}" stroke-width="1.4"/>
              <text x="${(x0 + x1) / 2}" y="${yMid + 3.5}" text-anchor="middle" fill="#1a1a1a" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="500">${fmtBusVal(val, port.width)}</text>
            `;
          })
          .join('');
      }

      const dirTag = isOut ? 'OUT' : 'IN';
      return `
        <line x1="0" y1="${yTop + rowH}" x2="${totalW}" y2="${yTop + rowH}" stroke="#efefef" stroke-width="1"/>
        <text x="8" y="${yMid + 3}" fill="#1a1a1a" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">${port.name}</text>
        <text x="${labelW - 8}" y="${yMid + 3}" text-anchor="end" fill="#8c8c8c" font-family="JetBrains Mono, monospace" font-size="8.5">${dirTag}</text>
        ${wave}
      `;
    })
    .join('');

  return `
    <div class="waveform-scroll">
      <svg viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" class="waveform-svg" role="img" aria-label="${t.waveformAria}">
        ${headers}
        ${rows}
      </svg>
    </div>
  `;
}
