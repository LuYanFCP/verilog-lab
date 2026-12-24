/**
 * GateForge — Original 6502-compatible 8-bit CPU core and pixel canvas demos.
 *
 * Memory map:
 * - 0x0000 ~ 0x00FF: Zero-page RAM
 * - 0x00FE:          Read-only pseudo-random byte register (RNG)
 * - 0x0100 ~ 0x01FF: Hardware stack
 * - 0x0200 ~ 0x02FF: 16x16 pixel framebuffer (VRAM, low 4 bits select palette color)
 * - 0x0600 ~ 0xFFFF: Program ROM / code space
 */

import { getLang } from '../i18n.js';

function msg(zh, en) {
  return getLang() === 'en' ? en : zh;
}

export const PIXEL_PALETTE = [
  '#14171a', // 0: Charcoal black
  '#ede9e0', // 1: Warm ivory
  '#e06253', // 2: Terracotta coral
  '#48b8a8', // 3: Celadon teal
  '#c97d5d', // 4: Copper rust
  '#38b87c', // 5: Signal emerald
  '#3d6ea8', // 6: Cobalt blue
  '#e5a93c', // 7: Phosphor amber
  '#d48844', // 8: Warm bronze
  '#6e5038', // 9: Umber brown
  '#ea8d7f', // A: Soft coral
  '#3c434a', // B: Dark slate
  '#7c858e', // C: Neutral gray
  '#7ee0a8', // D: Bright phosphor green
  '#6da2d8', // E: Steel sky
  '#b4babf', // F: Silver gray
];

export const FLAG_C = 0x01;
export const FLAG_Z = 0x02;
export const FLAG_I = 0x04;
export const FLAG_D = 0x08;
export const FLAG_B = 0x10;
export const FLAG_U = 0x20;
export const FLAG_V = 0x40;
export const FLAG_N = 0x80;

export class Cpu6502 {
  constructor() {
    this.mem = new Uint8Array(65536);
    this.reset();
  }

  reset(startPc = 0x0600) {
    this.a = 0;
    this.x = 0;
    this.y = 0;
    this.sp = 0xfd;
    this.pc = startPc & 0xffff;
    this.p = FLAG_U | FLAG_I;
    this.cycles = 0;
    this.halted = false;
    this.lastOp = 'RESET';
    this.mem.fill(0);
  }

  loadProgram(bytes, baseAddr = 0x0600) {
    this.reset(baseAddr);
    for (let i = 0; i < bytes.length; i++) {
      this.mem[(baseAddr + i) & 0xffff] = bytes[i] & 0xff;
    }
  }

  read(addr) {
    const a = addr & 0xffff;
    if (a === 0x00fe) {
      return Math.floor(Math.random() * 256);
    }
    return this.mem[a];
  }

  write(addr, val) {
    this.mem[addr & 0xffff] = val & 0xff;
  }

  setFlag(flag, on) {
    if (on) this.p |= flag;
    else this.p &= ~flag;
  }

  getFlag(flag) {
    return (this.p & flag) !== 0;
  }

  updateZN(val) {
    const v = val & 0xff;
    this.setFlag(FLAG_Z, v === 0);
    this.setFlag(FLAG_N, (v & 0x80) !== 0);
  }

  fetch8() {
    const v = this.read(this.pc);
    this.pc = (this.pc + 1) & 0xffff;
    return v;
  }

  fetch16() {
    const lo = this.fetch8();
    const hi = this.fetch8();
    return lo | (hi << 8);
  }

  push8(val) {
    this.write(0x0100 + this.sp, val);
    this.sp = (this.sp - 1) & 0xff;
  }

  pop8() {
    this.sp = (this.sp + 1) & 0xff;
    return this.read(0x0100 + this.sp);
  }

  adc(val) {
    const carry = this.getFlag(FLAG_C) ? 1 : 0;
    const sum = this.a + val + carry;
    const res = sum & 0xff;
    this.setFlag(FLAG_C, sum > 0xff);
    this.setFlag(FLAG_V, (~(this.a ^ val) & (this.a ^ res) & 0x80) !== 0);
    this.a = res;
    this.updateZN(this.a);
  }

  sbc(val) {
    this.adc(val ^ 0xff);
  }

  compare(reg, val) {
    const diff = (reg - val) & 0xff;
    this.setFlag(FLAG_C, reg >= val);
    this.updateZN(diff);
  }

  branch(cond) {
    const offset = this.fetch8();
    const rel = offset & 0x80 ? offset - 256 : offset;
    if (cond) {
      this.pc = (this.pc + rel) & 0xffff;
    }
  }

  step() {
    if (this.halted) return false;
    const opcode = this.fetch8();
    this.cycles++;

    switch (opcode) {
      // NOP / BRK
      case 0xea: this.lastOp = 'NOP'; break;
      case 0x00: this.lastOp = 'BRK'; this.halted = true; this.setFlag(FLAG_B, true); return false;

      // LDA
      case 0xa9: this.a = this.fetch8(); this.updateZN(this.a); this.lastOp = 'LDA #imm'; break;
      case 0xa5: this.a = this.read(this.fetch8()); this.updateZN(this.a); this.lastOp = 'LDA zp'; break;
      case 0xb5: this.a = this.read((this.fetch8() + this.x) & 0xff); this.updateZN(this.a); this.lastOp = 'LDA zp,X'; break;
      case 0xad: this.a = this.read(this.fetch16()); this.updateZN(this.a); this.lastOp = 'LDA abs'; break;
      case 0xbd: this.a = this.read((this.fetch16() + this.x) & 0xffff); this.updateZN(this.a); this.lastOp = 'LDA abs,X'; break;
      case 0xb9: this.a = this.read((this.fetch16() + this.y) & 0xffff); this.updateZN(this.a); this.lastOp = 'LDA abs,Y'; break;

      // LDX
      case 0xa2: this.x = this.fetch8(); this.updateZN(this.x); this.lastOp = 'LDX #imm'; break;
      case 0xa6: this.x = this.read(this.fetch8()); this.updateZN(this.x); this.lastOp = 'LDX zp'; break;
      case 0xae: this.x = this.read(this.fetch16()); this.updateZN(this.x); this.lastOp = 'LDX abs'; break;

      // LDY
      case 0xa0: this.y = this.fetch8(); this.updateZN(this.y); this.lastOp = 'LDY #imm'; break;
      case 0xa4: this.y = this.read(this.fetch8()); this.updateZN(this.y); this.lastOp = 'LDY zp'; break;
      case 0xac: this.y = this.read(this.fetch16()); this.updateZN(this.y); this.lastOp = 'LDY abs'; break;

      // STA
      case 0x85: this.write(this.fetch8(), this.a); this.lastOp = 'STA zp'; break;
      case 0x95: this.write((this.fetch8() + this.x) & 0xff, this.a); this.lastOp = 'STA zp,X'; break;
      case 0x8d: this.write(this.fetch16(), this.a); this.lastOp = 'STA abs'; break;
      case 0x9d: this.write((this.fetch16() + this.x) & 0xffff, this.a); this.lastOp = 'STA abs,X'; break;
      case 0x99: this.write((this.fetch16() + this.y) & 0xffff, this.a); this.lastOp = 'STA abs,Y'; break;

      // STX / STY
      case 0x86: this.write(this.fetch8(), this.x); this.lastOp = 'STX zp'; break;
      case 0x8e: this.write(this.fetch16(), this.x); this.lastOp = 'STX abs'; break;
      case 0x84: this.write(this.fetch8(), this.y); this.lastOp = 'STY zp'; break;
      case 0x8c: this.write(this.fetch16(), this.y); this.lastOp = 'STY abs'; break;

      // Register transfers
      case 0xaa: this.x = this.a; this.updateZN(this.x); this.lastOp = 'TAX'; break;
      case 0xa8: this.y = this.a; this.updateZN(this.y); this.lastOp = 'TAY'; break;
      case 0x8a: this.a = this.x; this.updateZN(this.a); this.lastOp = 'TXA'; break;
      case 0x98: this.a = this.y; this.updateZN(this.a); this.lastOp = 'TYA'; break;

      // ADC / SBC
      case 0x69: this.adc(this.fetch8()); this.lastOp = 'ADC #imm'; break;
      case 0x65: this.adc(this.read(this.fetch8())); this.lastOp = 'ADC zp'; break;
      case 0x6d: this.adc(this.read(this.fetch16())); this.lastOp = 'ADC abs'; break;
      case 0xe9: this.sbc(this.fetch8()); this.lastOp = 'SBC #imm'; break;
      case 0xe5: this.sbc(this.read(this.fetch8())); this.lastOp = 'SBC zp'; break;

      // Bitwise logic
      case 0x29: this.a &= this.fetch8(); this.updateZN(this.a); this.lastOp = 'AND #imm'; break;
      case 0x25: this.a &= this.read(this.fetch8()); this.updateZN(this.a); this.lastOp = 'AND zp'; break;
      case 0x09: this.a |= this.fetch8(); this.updateZN(this.a); this.lastOp = 'ORA #imm'; break;
      case 0x49: this.a ^= this.fetch8(); this.updateZN(this.a); this.lastOp = 'EOR #imm'; break;

      // Increment / decrement
      case 0xe6: { const zp = this.fetch8(); const v = (this.read(zp) + 1) & 0xff; this.write(zp, v); this.updateZN(v); this.lastOp = 'INC zp'; break; }
      case 0xc6: { const zp = this.fetch8(); const v = (this.read(zp) - 1) & 0xff; this.write(zp, v); this.updateZN(v); this.lastOp = 'DEC zp'; break; }
      case 0xe8: this.x = (this.x + 1) & 0xff; this.updateZN(this.x); this.lastOp = 'INX'; break;
      case 0xc8: this.y = (this.y + 1) & 0xff; this.updateZN(this.y); this.lastOp = 'INY'; break;
      case 0xca: this.x = (this.x - 1) & 0xff; this.updateZN(this.x); this.lastOp = 'DEX'; break;
      case 0x88: this.y = (this.y - 1) & 0xff; this.updateZN(this.y); this.lastOp = 'DEY'; break;

      // Accumulator shifts
      case 0x0a: this.setFlag(FLAG_C, (this.a & 0x80) !== 0); this.a = (this.a << 1) & 0xff; this.updateZN(this.a); this.lastOp = 'ASL A'; break;
      case 0x4a: this.setFlag(FLAG_C, (this.a & 0x01) !== 0); this.a = (this.a >>> 1) & 0xff; this.updateZN(this.a); this.lastOp = 'LSR A'; break;

      // Compare
      case 0xc9: this.compare(this.a, this.fetch8()); this.lastOp = 'CMP #imm'; break;
      case 0xe0: this.compare(this.x, this.fetch8()); this.lastOp = 'CPX #imm'; break;
      case 0xc0: this.compare(this.y, this.fetch8()); this.lastOp = 'CPY #imm'; break;

      // Flag control
      case 0x18: this.setFlag(FLAG_C, false); this.lastOp = 'CLC'; break;
      case 0x38: this.setFlag(FLAG_C, true); this.lastOp = 'SEC'; break;

      // Conditional branches
      case 0xd0: this.branch(!this.getFlag(FLAG_Z)); this.lastOp = 'BNE'; break;
      case 0xf0: this.branch(this.getFlag(FLAG_Z)); this.lastOp = 'BEQ'; break;
      case 0x10: this.branch(!this.getFlag(FLAG_N)); this.lastOp = 'BPL'; break;
      case 0x30: this.branch(this.getFlag(FLAG_N)); this.lastOp = 'BMI'; break;
      case 0xb0: this.branch(this.getFlag(FLAG_C)); this.lastOp = 'BCS'; break;
      case 0x90: this.branch(!this.getFlag(FLAG_C)); this.lastOp = 'BCC'; break;

      // Jump / subroutine
      case 0x4c: this.pc = this.fetch16(); this.lastOp = 'JMP abs'; break;
      case 0x20: {
        const target = this.fetch16();
        const ret = (this.pc - 1) & 0xffff;
        this.push8((ret >>> 8) & 0xff);
        this.push8(ret & 0xff);
        this.pc = target;
        this.lastOp = 'JSR';
        break;
      }
      case 0x60: {
        const lo = this.pop8();
        const hi = this.pop8();
        this.pc = ((hi << 8) | lo) + 1;
        this.lastOp = 'RTS';
        break;
      }

      default:
        this.lastOp = `UNK($${opcode.toString(16).toUpperCase().padStart(2, '0')})`;
        this.halted = true;
        return false;
    }
    return true;
  }

  getFlagsString() {
    const bits = [
      this.getFlag(FLAG_N) ? 'N' : 'n',
      this.getFlag(FLAG_V) ? 'V' : 'v',
      '-',
      this.getFlag(FLAG_B) ? 'B' : 'b',
      this.getFlag(FLAG_D) ? 'D' : 'd',
      this.getFlag(FLAG_I) ? 'I' : 'i',
      this.getFlag(FLAG_Z) ? 'Z' : 'z',
      this.getFlag(FLAG_C) ? 'C' : 'c',
    ];
    return bits.join('');
  }
}

// ── Lightweight 6502-Compatible Assembler ─────────────────────────────────────

const IMPLIED = {
  NOP: 0xea, BRK: 0x00,
  TAX: 0xaa, TAY: 0xa8, TXA: 0x8a, TYA: 0x98,
  INX: 0xe8, INY: 0xc8, DEX: 0xca, DEY: 0x88,
  CLC: 0x18, SEC: 0x38, RTS: 0x60,
};

const BRANCHES = {
  BNE: 0xd0, BEQ: 0xf0, BPL: 0x10, BMI: 0x30, BCS: 0xb0, BCC: 0x90,
};

const OPS = {
  LDA: { imm: 0xa9, zp: 0xa5, zpx: 0xb5, abs: 0xad, absx: 0xbd, absy: 0xb9 },
  LDX: { imm: 0xa2, zp: 0xa6, abs: 0xae },
  LDY: { imm: 0xa0, zp: 0xa4, abs: 0xac },
  STA: { zp: 0x85, zpx: 0x95, abs: 0x8d, absx: 0x9d, absy: 0x99 },
  STX: { zp: 0x86, abs: 0x8e },
  STY: { zp: 0x84, abs: 0x8c },
  ADC: { imm: 0x69, zp: 0x65, abs: 0x6d },
  SBC: { imm: 0xe9, zp: 0xe5 },
  AND: { imm: 0x29, zp: 0x25 },
  ORA: { imm: 0x09 },
  EOR: { imm: 0x49 },
  CMP: { imm: 0xc9 },
  CPX: { imm: 0xe0 },
  CPY: { imm: 0xc0 },
  INC: { zp: 0xe6 },
  DEC: { zp: 0xc6 },
  JMP: { abs: 0x4c },
  JSR: { abs: 0x20 },
  ASL: { acc: 0x0a },
  LSR: { acc: 0x4a },
};

function parseNum(str) {
  const s = str.trim();
  if (s.startsWith('$')) return parseInt(s.slice(1), 16);
  if (s.startsWith('0x') || s.startsWith('0X')) return parseInt(s.slice(2), 16);
  if (s.startsWith('%')) return parseInt(s.slice(1), 2);
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  return NaN;
}

export function assemble6502(source, baseAddr = 0x0600) {
  const lines = source.split('\n');
  const labels = new Map();
  const parsed = [];

  // Pass 1: collect labels and compute instruction addresses
  let addr = baseAddr;
  lines.forEach((rawLine, idx) => {
    const clean = rawLine.split(';')[0].trim();
    if (!clean) return;
    let rest = clean;
    const labelMatch = rest.match(/^([A-Za-z_][A-Za-z0-9_]*):\s*(.*)$/);
    if (labelMatch) {
      labels.set(labelMatch[1], addr);
      rest = labelMatch[2].trim();
      if (!rest) return;
    }

    const parts = rest.split(/\s+/);
    const mnem = parts[0].toUpperCase();
    const operand = rest.slice(parts[0].length).trim();

    if (IMPLIED[mnem] !== undefined) {
      parsed.push({ line: idx + 1, mnem, mode: 'imp', operand: '', addr, size: 1 });
      addr += 1;
      return;
    }

    if (BRANCHES[mnem] !== undefined) {
      parsed.push({ line: idx + 1, mnem, mode: 'rel', operand, addr, size: 2 });
      addr += 2;
      return;
    }

    if (!OPS[mnem]) {
      throw new Error(
        msg(`汇编第 ${idx + 1} 行：未知指令 "${mnem}"`, `Assembler line ${idx + 1}: unknown mnemonic "${mnem}"`)
      );
    }

    if (operand.toUpperCase() === 'A' && OPS[mnem].acc !== undefined) {
      parsed.push({ line: idx + 1, mnem, mode: 'acc', operand, addr, size: 1 });
      addr += 1;
      return;
    }

    if (operand.startsWith('#')) {
      parsed.push({ line: idx + 1, mnem, mode: 'imm', operand: operand.slice(1).trim(), addr, size: 2 });
      addr += 2;
      return;
    }

    const xMatch = operand.match(/^(.+),\s*[Xx]$/);
    if (xMatch) {
      const inner = xMatch[1].trim();
      const v = parseNum(inner);
      const isZp = !Number.isNaN(v) && v <= 0xff && OPS[mnem].zpx !== undefined;
      parsed.push({ line: idx + 1, mnem, mode: isZp ? 'zpx' : 'absx', operand: inner, addr, size: isZp ? 2 : 3 });
      addr += isZp ? 2 : 3;
      return;
    }

    const yMatch = operand.match(/^(.+),\s*[Yy]$/);
    if (yMatch) {
      const inner = yMatch[1].trim();
      parsed.push({ line: idx + 1, mnem, mode: 'absy', operand: inner, addr, size: 3 });
      addr += 3;
      return;
    }

    const v = parseNum(operand);
    const isLabel = Number.isNaN(v);
    const isZp = !isLabel && v <= 0xff && OPS[mnem].zp !== undefined;
    parsed.push({
      line: idx + 1,
      mnem,
      mode: isZp ? 'zp' : 'abs',
      operand,
      addr,
      size: isZp ? 2 : 3,
    });
    addr += isZp ? 2 : 3;
  });

  // Pass 2: emit machine code bytes
  const bytes = [];
  for (const ins of parsed) {
    if (ins.mode === 'imp') {
      bytes.push(IMPLIED[ins.mnem]);
    } else if (ins.mode === 'acc') {
      bytes.push(OPS[ins.mnem].acc);
    } else if (ins.mode === 'rel') {
      const target = labels.has(ins.operand) ? labels.get(ins.operand) : parseNum(ins.operand);
      if (Number.isNaN(target)) {
        throw new Error(
          msg(
            `汇编第 ${ins.line} 行：未定义标签 "${ins.operand}"`,
            `Assembler line ${ins.line}: undefined label "${ins.operand}"`
          )
        );
      }
      const diff = target - (ins.addr + 2);
      if (diff < -128 || diff > 127) {
        throw new Error(
          msg(
            `汇编第 ${ins.line} 行：分支跳转超出范围 (${diff})`,
            `Assembler line ${ins.line}: branch offset out of range (${diff})`
          )
        );
      }
      bytes.push(BRANCHES[ins.mnem], diff & 0xff);
    } else {
      const opByte = OPS[ins.mnem][ins.mode];
      if (opByte === undefined) {
        throw new Error(
          msg(
            `汇编第 ${ins.line} 行：指令 ${ins.mnem} 不支持寻址模式 ${ins.mode}`,
            `Assembler line ${ins.line}: ${ins.mnem} does not support addressing mode ${ins.mode}`
          )
        );
      }
      const val = labels.has(ins.operand) ? labels.get(ins.operand) : parseNum(ins.operand);
      if (Number.isNaN(val)) {
        throw new Error(
          msg(
            `汇编第 ${ins.line} 行：无法解析操作数 "${ins.operand}"`,
            `Assembler line ${ins.line}: invalid operand "${ins.operand}"`
          )
        );
      }
      bytes.push(opByte);
      if (ins.size === 2) {
        bytes.push(val & 0xff);
      } else {
        bytes.push(val & 0xff, (val >>> 8) & 0xff);
      }
    }
  }

  return bytes;
}

// ── Original Pixel Canvas Demo Programs ───────────────────────────────────────

export const PIXEL_DEMOS = [
  {
    id: 'amber_wave',
    title: { zh: '琥珀波纹', en: 'Amber Wave' },
    desc: {
      zh: '在 0x0200–0x02FF 显存上连续扫描并叠加相位，生成流动的荧光色波。',
      en: 'Continuously scans VRAM (0x0200–0x02FF) with a shifting phase to render a flowing phosphor wave.',
    },
    asm: `; Original demo: Amber Wave
; $00 holds the current frame phase offset
  LDA #$00
  STA $00
frame:
  LDX #$00
loop:
  TXA
  CLC
  ADC $00
  AND #$0F
  STA $0200,X
  INX
  BNE loop
  INC $00
  JMP frame`,
  },
  {
    id: 'phosphor_rain',
    title: { zh: '磷光雨滴', en: 'Phosphor Rain' },
    desc: {
      zh: '读取 0x00FE 伪随机寄存器，不断向像素矩阵随机点亮柔和磷光。',
      en: 'Reads the hardware RNG at 0x00FE to scatter shimmering phosphor pixels across the matrix.',
    },
    asm: `; Original demo: Phosphor Rain
loop:
  LDX $FE      ; random pixel index 0..255
  LDA $FE      ; random palette color
  AND #$0F
  STA $0200,X
  JMP loop`,
  },
  {
    id: 'star_sweep',
    title: { zh: '星轨扫描', en: 'Star Sweep' },
    desc: {
      zh: '双指针逐行擦写并留下琥珀与青瓷双色扫描尾迹。',
      en: 'Sweeps a dual-tone amber and celadon beam across VRAM while clearing its trail.',
    },
    asm: `; Original demo: Star Sweep
  LDX #$00
  LDY #$07
loop:
  TYA
  STA $0200,X
  LDA #$03
  STA $0201,X
  LDA #$00
  STA $0208,X
  INX
  BNE loop
  INY
  JMP loop`,
  },
  {
    id: 'chip_emblem',
    title: { zh: '硅核徽章', en: 'Silicon Emblem' },
    desc: {
      zh: '在像素矩阵中心绘制一颗原创的对称芯片轮廓后停机 (BRK)。',
      en: 'Draws an original symmetric microchip emblem in the center of the canvas and halts (BRK).',
    },
    asm: `; Original demo: Silicon Emblem
  LDA #$05     ; emerald border
  LDX #$00
border:
  STA $0244,X
  STA $02B4,X
  INX
  CPX #$08
  BNE border
  LDA #$07     ; amber core
  STA $0266
  STA $0267
  STA $0276
  STA $0277
  STA $0286
  STA $0287
  STA $0296
  STA $0297
  BRK`,
  },
];
