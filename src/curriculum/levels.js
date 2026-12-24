/**
 * GateForge — Original 19-level Verilog & 8-bit CPU curriculum (ZH / EN).
 *
 * Chapter I introduces core Verilog syntax step by step (module, assign,
 * sized literals, vector slicing/concatenation, submodule instantiation,
 * ternary selection, and combinational always/case) alongside fundamental gates.
 * All copy, level names, schematics, tests, and starter templates are original.
 */

import { LESSONS } from './lessons.js';

export const CHAPTERS = [
  {
    id: 'ch1',
    index: 'I',
    title: { zh: '原初之门 · Verilog 基础', en: 'First Gates · Verilog Basics' },
    subtitle: { zh: '语法入门与基础逻辑门', en: 'Core syntax & fundamental gates' },
  },
  {
    id: 'ch2',
    index: 'II',
    title: { zh: '算术工坊', en: 'Arithmetic Forge' },
    subtitle: { zh: '让高低电平学会加减运算', en: 'Teaching voltage levels to compute' },
  },
  {
    id: 'ch3',
    index: 'III',
    title: { zh: '记忆与节拍', en: 'Memory & Rhythm' },
    subtitle: { zh: '引入时钟边沿与数据存储', en: 'Clock edges and state storage' },
  },
  {
    id: 'ch4',
    index: 'IV',
    title: { zh: '译码与状态', en: 'Decode & Flags' },
    subtitle: { zh: '迈向 6502 风格控制核心', en: 'Toward a 6502-style control core' },
  },
  {
    id: 'ch5',
    index: 'V',
    title: { zh: '复古像素机', en: 'Retro Pixel Engine' },
    subtitle: { zh: '6502 兼容核心与像素画布', en: '6502-compatible core & pixel canvas' },
  },
];

export const LEVELS = [
  // ── Chapter I: First Gates & Verilog Basics ─────────────────────────────────
  LESSONS.lesson_verilog_basics,
  {
    id: 'wire_pass',
    number: '01',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '信号直连', en: 'Signal Bridge' },
    subtitle: { zh: 'module 与 assign 连线', en: 'module & assign' },
    moduleName: 'wire_pass',
    schematicType: 'wire_pass',
    syntaxFocus: {
      title: { zh: '模块端口与连续赋值', en: 'Module Ports & Continuous Assignment' },
      summary: {
        zh: 'Verilog 用 `module ... endmodule` 描述一块硬件芯片，用 `input`/`output` 定义引脚，用 `assign` 把两根导线永久焊在一起——只要右侧变化，左侧立即同步更新。',
        en: 'A `module ... endmodule` block defines a hardware chip, `input`/`output` declare its pins, and `assign` permanently wires the left-hand signal to the right-hand expression.',
      },
      snippet: `assign out_wire = in_wire;`,
    },
    brief: {
      zh: '欢迎来到门炉！在点亮第一颗逻辑门之前，先熟悉 Verilog 最基本的语法：用 `assign` 将输入引脚 `in_sig` 直接连通到输出引脚 `out_sig`，并把一路 4 位总线 `bus_in` 原样送往 `bus_out`。',
      en: 'Welcome to GateForge! Before building your first gate, practice the most fundamental Verilog construct: use `assign` to connect `in_sig` straight to `out_sig`, and forward the 4-bit bus `bus_in` to `bus_out`.',
    },
    goal: {
      zh: '驱动 `out_sig = in_sig` 且 `bus_out = bus_in`。',
      en: 'Drive `out_sig = in_sig` and `bus_out = bus_in`.',
    },
    ports: [
      { name: 'in_sig', dir: 'input', width: 1, desc: { zh: '1 位输入导线', en: '1-bit input wire' } },
      { name: 'bus_in', dir: 'input', width: 4, desc: { zh: '4 位输入总线', en: '4-bit input bus' } },
      { name: 'out_sig', dir: 'output', width: 1, desc: { zh: '1 位输出导线', en: '1-bit output wire' } },
      { name: 'bus_out', dir: 'output', width: 4, desc: { zh: '4 位输出总线', en: '4-bit output bus' } },
    ],
    starterCode: `module wire_pass (
  input  wire       in_sig,
  input  wire [3:0] bus_in,
  output wire       out_sig,
  output wire [3:0] bus_out
);
  // Connect each output to its matching input using assign
  assign out_sig = 1'b0;
  assign bus_out = 4'b0000;
endmodule
`,
    solution: `module wire_pass (
  input  wire       in_sig,
  input  wire [3:0] bus_in,
  output wire       out_sig,
  output wire [3:0] bus_out
);
  assign out_sig = in_sig;
  assign bus_out = bus_in;
endmodule
`,
    hints: [
      {
        zh: '`[3:0]` 表示一根 4 位宽的总线（最高位是第 3 位，最低位是第 0 位）。在 `assign` 中直接写总线名即可整组连接。',
        en: '`[3:0]` declares a 4-bit bus (MSB 3 down to LSB 0). You can connect the entire bus by name in `assign`.',
      },
      {
        zh: '只需写出 `assign out_sig = in_sig;` 与 `assign bus_out = bus_in;`。',
        en: 'Simply write `assign out_sig = in_sig;` and `assign bus_out = bus_in;`.',
      },
    ],
    tests: [
      { label: { zh: '低电平 + 0x0', en: 'Low + 0x0' }, inputs: { in_sig: 0, bus_in: 0x0 }, expected: { out_sig: 0, bus_out: 0x0 } },
      { label: { zh: '高电平 + 0x5', en: 'High + 0x5' }, inputs: { in_sig: 1, bus_in: 0x5 }, expected: { out_sig: 1, bus_out: 0x5 } },
      { label: { zh: '低电平 + 0xA', en: 'Low + 0xA' }, inputs: { in_sig: 0, bus_in: 0xa }, expected: { out_sig: 0, bus_out: 0xa } },
      { label: { zh: '高电平 + 0xF', en: 'High + 0xF' }, inputs: { in_sig: 1, bus_in: 0xf }, expected: { out_sig: 1, bus_out: 0xf } },
    ],
  },
  {
    id: 'bus_const',
    number: '02',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '常量与进制', en: 'Literals & Radices' },
    subtitle: { zh: 'Verilog 数值字面量', en: 'Sized Verilog Literals' },
    moduleName: 'bus_const',
    schematicType: 'bus_const',
    syntaxFocus: {
      title: { zh: '带位宽的数值常量', en: 'Sized Numeric Literals' },
      summary: {
        zh: 'Verilog 常量格式为 `位宽\'进制数值`：`b` 表示二进制、`d` 表示十进制、`h` 表示十六进制。例如 `4\'b1010`、`8\'d42`、`8\'h5A`（可用下划线 `_` 提高可读性）。',
        en: 'Verilog constants use `<width>\'<base><value>`: `b` for binary, `d` for decimal, and `h` for hex — e.g. `4\'b1010`, `8\'d42`, `8\'h5A` (underscores `_` are allowed for readability).',
      },
      snippet: `assign mask = 8'b1010_0101; // equals 8'hA5`,
    },
    brief: {
      zh: '硬件设计里几乎处处都要写精确位宽的常量。请你把这颗“签名芯片”的三组输出端分别接到固定电平，并通过异或掩码 `8\'hFF` 对输入字节 `data` 逐位翻转。',
      en: 'Hardware design relies on exact-width constants. Drive two fixed signature outputs (`vcc` and `magic`) and bitwise-toggle the input byte `data` using the mask `8\'hFF`.',
    },
    goal: {
      zh: '输出 `vcc = 1\'b1`、`magic = 8\'hA5`（即二进制 `1010_0101`），以及 `flipped = data ^ 8\'hFF`。',
      en: 'Output `vcc = 1\'b1`, `magic = 8\'hA5` (`1010_0101`), and `flipped = data ^ 8\'hFF`.',
    },
    ports: [
      { name: 'data', dir: 'input', width: 8, desc: { zh: '8 位输入字节', en: '8-bit input byte' } },
      { name: 'vcc', dir: 'output', width: 1, desc: { zh: '恒定高电平 1', en: 'Constant logic high' } },
      { name: 'magic', dir: 'output', width: 8, desc: { zh: '固定特征码 0xA5', en: 'Fixed signature 0xA5' } },
      { name: 'flipped', dir: 'output', width: 8, desc: { zh: '按位翻转后的字节', en: 'Bitwise-inverted byte' } },
    ],
    starterCode: `module bus_const (
  input  wire [7:0] data,
  output wire       vcc,
  output wire [7:0] magic,
  output wire [7:0] flipped
);
  // Practice Verilog literals: 1'b1, 8'hA5 (or 8'b1010_0101), 8'hFF
  assign vcc     = 1'b0;
  assign magic   = 8'h00;
  assign flipped = data;
endmodule
`,
    solution: `module bus_const (
  input  wire [7:0] data,
  output wire       vcc,
  output wire [7:0] magic,
  output wire [7:0] flipped
);
  assign vcc     = 1'b1;
  assign magic   = 8'hA5;
  assign flipped = data ^ 8'hFF;
endmodule
`,
    hints: [
      {
        zh: '十六进制 `8\'hA5` 等价于二进制 `8\'b1010_0101`，也等价于十进制 `8\'d165`。',
        en: 'Hex `8\'hA5` equals binary `8\'b1010_0101` and decimal `8\'d165`.',
      },
      {
        zh: '与全 1 掩码异或 `data ^ 8\'hFF` 等价于按位取反 `~data`。',
        en: '`data ^ 8\'hFF` flips every bit (identical to `~data`).',
      },
    ],
    tests: [
      { label: { zh: '输入 0x00', en: 'Input 0x00' }, inputs: { data: 0x00 }, expected: { vcc: 1, magic: 0xa5, flipped: 0xff } },
      { label: { zh: '输入 0x0F', en: 'Input 0x0F' }, inputs: { data: 0x0f }, expected: { vcc: 1, magic: 0xa5, flipped: 0xf0 } },
      { label: { zh: '输入 0x5A', en: 'Input 0x5A' }, inputs: { data: 0x5a }, expected: { vcc: 1, magic: 0xa5, flipped: 0xa5 } },
      { label: { zh: '输入 0xFF', en: 'Input 0xFF' }, inputs: { data: 0xff }, expected: { vcc: 1, magic: 0xa5, flipped: 0x00 } },
    ],
  },
  {
    id: 'bus_slice',
    number: '03',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '切片与拼接', en: 'Slice & Concat' },
    subtitle: { zh: '总线拆分与重组', en: 'Bit Slicing & {Concatenation}' },
    moduleName: 'bus_slice',
    schematicType: 'bus_slice',
    syntaxFocus: {
      title: { zh: '位切片 [m:l] 与位拼接 {a, b}', en: 'Part-Select [m:l] & Concatenation {a, b}' },
      summary: {
        zh: 'Verilog 不需要移位就能零成本重排导线：`in[7:4]` 取出高 4 位，`in[3:0]` 取出低 4 位，`{lo, hi}` 把两段总线按从高到低拼成新的 8 位总线。',
        en: 'Rewiring bits costs zero gates in hardware: `in[7:4]` slices the upper nibble, `in[3:0]` slices the lower nibble, and `{lo, hi}` joins them MSB-first into a new 8-bit bus.',
      },
      snippet: `assign swapped = {in[3:0], in[7:4]};`,
    },
    brief: {
      zh: '在 8 位 CPU 中，我们经常要从字节里拆出高半字节、低半字节或符号位 `in[7]`。请把输入 `byte_in` 拆成 `hi`、`lo`，并输出高低半字节对调后的 `swapped`。',
      en: 'In an 8-bit CPU you constantly unpack bit fields. Split `byte_in` into its upper nibble `hi` and lower nibble `lo`, and wire them in reversed order into `swapped`.',
    },
    goal: {
      zh: '`hi = byte_in[7:4]`，`lo = byte_in[3:0]`，`swapped = {byte_in[3:0], byte_in[7:4]}`。',
      en: '`hi = byte_in[7:4]`, `lo = byte_in[3:0]`, and `swapped = {byte_in[3:0], byte_in[7:4]}`.',
    },
    ports: [
      { name: 'byte_in', dir: 'input', width: 8, desc: { zh: '8 位输入字节', en: '8-bit input byte' } },
      { name: 'hi', dir: 'output', width: 4, desc: { zh: '高 4 位 [7:4]', en: 'Upper nibble [7:4]' } },
      { name: 'lo', dir: 'output', width: 4, desc: { zh: '低 4 位 [3:0]', en: 'Lower nibble [3:0]' } },
      { name: 'swapped', dir: 'output', width: 8, desc: { zh: '高低半字节交换结果', en: 'Nibble-swapped byte' } },
    ],
    starterCode: `module bus_slice (
  input  wire [7:0] byte_in,
  output wire [3:0] hi,
  output wire [3:0] lo,
  output wire [7:0] swapped
);
  // Slice byte_in into hi [7:4] and lo [3:0], then concatenate {lo, hi}
  assign hi      = 4'h0;
  assign lo      = 4'h0;
  assign swapped = 8'h00;
endmodule
`,
    solution: `module bus_slice (
  input  wire [7:0] byte_in,
  output wire [3:0] hi,
  output wire [3:0] lo,
  output wire [7:0] swapped
);
  assign hi      = byte_in[7:4];
  assign lo      = byte_in[3:0];
  assign swapped = {lo, hi};
endmodule
`,
    hints: [
      {
        zh: '在 Verilog 拼接语法 `{a, b}` 中，左边的 `a` 会放在高位，右边的 `b` 会放在低位。',
        en: 'In `{a, b}`, the left expression `a` becomes the upper bits and `b` becomes the lower bits.',
      },
      {
        zh: '写好 `hi` 和 `lo` 之后，直接写 `assign swapped = {lo, hi};` 即可。',
        en: 'Once `hi` and `lo` are assigned, write `assign swapped = {lo, hi};`.',
      },
    ],
    tests: [
      { label: { zh: '0x12 → 0x21', en: '0x12 → 0x21' }, inputs: { byte_in: 0x12 }, expected: { hi: 0x1, lo: 0x2, swapped: 0x21 } },
      { label: { zh: '0xA5 → 0x5A', en: '0xA5 → 0x5A' }, inputs: { byte_in: 0xa5 }, expected: { hi: 0xa, lo: 0x5, swapped: 0x5a } },
      { label: { zh: '0xF0 → 0x0F', en: '0xF0 → 0x0F' }, inputs: { byte_in: 0xf0 }, expected: { hi: 0xf, lo: 0x0, swapped: 0x0f } },
      { label: { zh: '0x3C → 0xC3', en: '0x3C → 0xC3' }, inputs: { byte_in: 0x3c }, expected: { hi: 0x3, lo: 0xc, swapped: 0xc3 } },
    ],
  },
  {
    id: 'inv_gate',
    number: '04',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '反相脉冲', en: 'Pulse Inverter' },
    subtitle: { zh: 'NOT 门与模块实例化', en: 'NOT Gate & Instantiation' },
    moduleName: 'inv_gate',
    schematicType: 'inv_gate',
    syntaxFocus: {
      title: { zh: '子模块实例化与按位取反 ~', en: 'Submodule Instantiation & Bitwise NOT (~)' },
      summary: {
        zh: 'Verilog 支持像搭积木一样实例化已有模块：`模块名 实例名 (.端口名(连接信号));`。本平台内置了基础原语 `nand_gate (a, b, y)`，也支持运算符 `~a`。',
        en: 'Instantiate reusable modules with `<module> <inst> (.port(signal));`. GateForge provides the built-in `nand_gate (a, b, y)` primitive, and also supports the bitwise NOT operator `~a`.',
      },
      snippet: `nand_gate u1 (.a(a), .b(a), .y(y));`,
    },
    brief: {
      zh: '一切逻辑门的起点是一颗极简的“与非门” (`nand_gate`)。把它的两个输入端短接到同一根信号线上，就能让高电平变低、低电平变高，得到第一个基础元件——反相器。',
      en: 'Every logic gate can be forged from a single `nand_gate`. Tie both of its inputs to the same wire so high becomes low and low becomes high — your first inverter.',
    },
    goal: {
      zh: '当输入 `a` 为 `0` 时输出 `y = 1`；当 `a` 为 `1` 时输出 `y = 0`。',
      en: 'Output `y = 1` when `a == 0`, and `y = 0` when `a == 1`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 1, desc: { zh: '单比特输入信号', en: '1-bit input signal' } },
      { name: 'y', dir: 'output', width: 1, desc: { zh: '反相后的输出信号', en: 'Inverted output signal' } },
    ],
    starterCode: `module inv_gate (
  input  wire a,
  output wire y
);
  // Wire both inputs of nand_gate to 'a' (or use assign y = ~a;)
  nand_gate u1 (
    .a(1'b0),
    .b(1'b0),
    .y(y)
  );
endmodule
`,
    solution: `module inv_gate (
  input  wire a,
  output wire y
);
  nand_gate u1 (
    .a(a),
    .b(a),
    .y(y)
  );
endmodule
`,
    hints: [
      {
        zh: '观察与非门的真值表：两个输入同为 0 时输出 1；同为 1 时输出 0。',
        en: 'Check the NAND truth table: two 0s output 1, and two 1s output 0.',
      },
      {
        zh: '把 `.a(1\'b0)` 和 `.b(1\'b0)` 都改成 `.a(a)`、`.b(a)` 即可。',
        en: 'Change `.a(1\'b0)` and `.b(1\'b0)` to `.a(a)` and `.b(a)`.',
      },
    ],
    tests: [
      { label: { zh: '低电平输入', en: 'Low input' }, inputs: { a: 0 }, expected: { y: 1 } },
      { label: { zh: '高电平输入', en: 'High input' }, inputs: { a: 1 }, expected: { y: 0 } },
    ],
  },
  {
    id: 'and_gate',
    number: '05',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '双路汇流', en: 'Dual Conjunction' },
    subtitle: { zh: 'AND 门与内部 wire', en: 'AND Gate & Internal Wires' },
    moduleName: 'and_gate',
    schematicType: 'and_gate',
    syntaxFocus: {
      title: { zh: '内部连线 wire 与按位与 &', en: 'Internal Wires & Bitwise AND (&)' },
      summary: {
        zh: '在模块内部用 `wire n;` 声明中间导线，把上一级门的输出连到下一级门的输入；也可以直接用按位与运算符 `a & b`。',
        en: 'Declare internal nets with `wire n;` to chain gate stages together, or express conjunction directly with `a & b`.',
      },
      snippet: `wire n;\nnand_gate u1 (.a(a), .b(b), .y(n));`,
    },
    brief: {
      zh: '只有当两道闸门同时开启，信号才能顺利汇流。通过内部导线 `n` 串联两级与非门（或直接用按位与运算符），实现双输入“与”判定。',
      en: 'Only when both inputs are high does the output rise. Chain two NAND stages via internal wire `n` — or use `&` — to build a 2-input AND gate.',
    },
    goal: {
      zh: '仅当 `a == 1` 且 `b == 1` 时，`y` 输出 `1`；其余情况均输出 `0`。',
      en: 'Output `y = 1` only when both `a == 1` and `b == 1`; otherwise output `0`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 1, desc: { zh: '输入信号 A', en: 'Input signal A' } },
      { name: 'b', dir: 'input', width: 1, desc: { zh: '输入信号 B', en: 'Input signal B' } },
      { name: 'y', dir: 'output', width: 1, desc: { zh: '双路汇流输出', en: 'AND output signal' } },
    ],
    starterCode: `module and_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  wire n;
  // Stage 1: NAND(a, b) -> n. Stage 2: invert n -> y
  nand_gate u1 (.a(a), .b(b), .y(n));
  assign y = 1'b0;
endmodule
`,
    solution: `module and_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  wire n;
  nand_gate u1 (.a(a), .b(b), .y(n));
  nand_gate u2 (.a(n), .b(n), .y(y));
endmodule
`,
    hints: [
      {
        zh: 'NAND 就是“AND 再取反”，把 `n` 再送进一颗反相接法的 `nand_gate` 就能还原出 AND。',
        en: 'NAND is NOT(AND). Invert `n` with a second `nand_gate` to recover AND.',
      },
      {
        zh: '试试 `nand_gate u2 (.a(n), .b(n), .y(y));` 或 `assign y = a & b;`。',
        en: 'Try `nand_gate u2 (.a(n), .b(n), .y(y));` or `assign y = a & b;`.',
      },
    ],
    tests: [
      { label: { zh: '00 → 0', en: '00 → 0' }, inputs: { a: 0, b: 0 }, expected: { y: 0 } },
      { label: { zh: '01 → 0', en: '01 → 0' }, inputs: { a: 0, b: 1 }, expected: { y: 0 } },
      { label: { zh: '10 → 0', en: '10 → 0' }, inputs: { a: 1, b: 0 }, expected: { y: 0 } },
      { label: { zh: '11 → 1', en: '11 → 1' }, inputs: { a: 1, b: 1 }, expected: { y: 1 } },
    ],
  },
  {
    id: 'or_gate',
    number: '06',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '任一通行', en: 'Open Pass' },
    subtitle: { zh: 'OR 逻辑门', en: 'OR Gate' },
    moduleName: 'or_gate',
    schematicType: 'or_gate',
    syntaxFocus: {
      title: { zh: '按位或 | 与德摩根变换', en: 'Bitwise OR (|) & De Morgan’s Law' },
      summary: {
        zh: '按位或运算符写作 `a | b`；在纯与非门电路中，德摩根定律告诉我们 `a | b = ~((~a) & (~b))`，仅需 3 颗 `nand_gate`。',
        en: 'Bitwise OR is written `a | b`. Using De Morgan’s law, `a | b = ~((~a) & (~b))`, which needs just three `nand_gate` instances.',
      },
      snippet: `assign y = a | b; // or 3x nand_gate`,
    },
    brief: {
      zh: '只要两路输入中至少有一路为高电平，输出即导通。用按位或 `|` 或 3 颗 `nand_gate` 完成这颗或门。',
      en: 'Whenever at least one input is high, the output goes high. Build this OR gate using `|` or three `nand_gate` primitives.',
    },
    goal: {
      zh: '只要 `a` 或 `b` 至少有一个为 `1`，`y` 就输出 `1`；两者同为 `0` 时输出 `0`。',
      en: 'Output `y = 1` if `a` or `b` is `1`; output `0` only when both are `0`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 1, desc: { zh: '输入信号 A', en: 'Input signal A' } },
      { name: 'b', dir: 'input', width: 1, desc: { zh: '输入信号 B', en: 'Input signal B' } },
      { name: 'y', dir: 'output', width: 1, desc: { zh: '任一通行输出', en: 'OR output signal' } },
    ],
    starterCode: `module or_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  // Use bitwise OR (a | b) or 3 nand_gate primitives via De Morgan's law
  assign y = 1'b0;
endmodule
`,
    solution: `module or_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  wire na, nb;
  nand_gate inv_a (.a(a), .b(a), .y(na));
  nand_gate inv_b (.a(b), .b(b), .y(nb));
  nand_gate out_g (.a(na), .b(nb), .y(y));
endmodule
`,
    hints: [
      {
        zh: '由德摩根定律：`a | b = ~((~a) & (~b))`。',
        en: 'By De Morgan’s law: `a | b = ~((~a) & (~b))`.',
      },
      {
        zh: '也可以直接写成一行：`assign y = a | b;`。',
        en: 'Or write the one-liner `assign y = a | b;`.',
      },
    ],
    tests: [
      { label: { zh: '00 → 0', en: '00 → 0' }, inputs: { a: 0, b: 0 }, expected: { y: 0 } },
      { label: { zh: '01 → 1', en: '01 → 1' }, inputs: { a: 0, b: 1 }, expected: { y: 1 } },
      { label: { zh: '10 → 1', en: '10 → 1' }, inputs: { a: 1, b: 0 }, expected: { y: 1 } },
      { label: { zh: '11 → 1', en: '11 → 1' }, inputs: { a: 1, b: 1 }, expected: { y: 1 } },
    ],
  },
  {
    id: 'xor_gate',
    number: '07',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '相异为真', en: 'Divergence Detector' },
    subtitle: { zh: 'XOR 异或门', en: 'XOR Gate' },
    moduleName: 'xor_gate',
    schematicType: 'xor_gate',
    syntaxFocus: {
      title: { zh: '按位异或 ^', en: 'Bitwise XOR (^)' },
      summary: {
        zh: '异或运算符 `^` 在两位不同时为 `1`、相同时为 `0`。它既是二进制不进位加法，也是奇偶校验的核心。',
        en: 'The XOR operator `^` outputs `1` when inputs differ and `0` when they match — the exact rule for binary sum without carry.',
      },
      snippet: `assign y = a ^ b; // or 4x nand_gate`,
    },
    brief: {
      zh: '异或门是二进制加法与奇偶校验的心脏：当两路信号相同时保持静默，只要彼此不同就立刻拉高输出。',
      en: 'XOR sits at the heart of binary addition and parity checks: quiet when both inputs match, high whenever they diverge.',
    },
    goal: {
      zh: '当 `a != b` 时输出 `y = 1`；当 `a == b` 时输出 `y = 0`。',
      en: 'Output `y = 1` when `a != b`, and `y = 0` when `a == b`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 1, desc: { zh: '输入信号 A', en: 'Input signal A' } },
      { name: 'b', dir: 'input', width: 1, desc: { zh: '输入信号 B', en: 'Input signal B' } },
      { name: 'y', dir: 'output', width: 1, desc: { zh: '异或判定输出', en: 'XOR output signal' } },
    ],
    starterCode: `module xor_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  // Challenge: build XOR with 4 nand_gate primitives, or use a ^ b
  assign y = 1'b0;
endmodule
`,
    solution: `module xor_gate (
  input  wire a,
  input  wire b,
  output wire y
);
  wire t1, t2, t3;
  nand_gate g1 (.a(a),  .b(b),  .y(t1));
  nand_gate g2 (.a(a),  .b(t1), .y(t2));
  nand_gate g3 (.a(t1), .b(b),  .y(t3));
  nand_gate g4 (.a(t2), .b(t3), .y(y));
endmodule
`,
    hints: [
      {
        zh: '异或等价于 `(a & ~b) | (~a & b)`，在 Verilog 中也可以直接写作 `a ^ b`。',
        en: 'XOR equals `(a & ~b) | (~a & b)`, or `a ^ b` in Verilog.',
      },
      {
        zh: '4 颗 NAND 的经典接法：`t1 = NAND(a,b)`，`t2 = NAND(a,t1)`，`t3 = NAND(t1,b)`，`y = NAND(t2,t3)`。',
        en: 'Classic 4-NAND topology: `t1 = NAND(a,b)`, `t2 = NAND(a,t1)`, `t3 = NAND(t1,b)`, `y = NAND(t2,t3)`.',
      },
    ],
    tests: [
      { label: { zh: '00 → 0', en: '00 → 0' }, inputs: { a: 0, b: 0 }, expected: { y: 0 } },
      { label: { zh: '01 → 1', en: '01 → 1' }, inputs: { a: 0, b: 1 }, expected: { y: 1 } },
      { label: { zh: '10 → 1', en: '10 → 1' }, inputs: { a: 1, b: 0 }, expected: { y: 1 } },
      { label: { zh: '11 → 0', en: '11 → 0' }, inputs: { a: 1, b: 1 }, expected: { y: 0 } },
    ],
  },
  {
    id: 'mux2_1',
    number: '08',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '信号分流器', en: 'Signal Switch' },
    subtitle: { zh: '2:1 MUX 与三目运算', en: '2:1 MUX & Ternary ?:' },
    moduleName: 'mux2_1',
    schematicType: 'mux2_1',
    syntaxFocus: {
      title: { zh: '条件三目运算符 cond ? t : f', en: 'Ternary Operator (cond ? t : f)' },
      summary: {
        zh: '在连续赋值 `assign` 中，三目运算符 `sel ? b : a` 会综合成一颗 2:1 多路选择器：条件为真走前者，为假走后者。',
        en: 'Inside `assign`, `sel ? b : a` synthesizes directly to a 2:1 multiplexer: `b` when `sel` is 1, `a` when `sel` is 0.',
      },
      snippet: `assign y = sel ? b : a;`,
    },
    brief: {
      zh: 'CPU 内部的数据通路离不开“道岔”——多路选择器。控制线 `sel` 决定当前输出口 `y` 接通哪一路输入信号。',
      en: 'A CPU datapath relies on switches called multiplexers. The control wire `sel` chooses which input channel routes through to output `y`.',
    },
    goal: {
      zh: '当 `sel == 0` 时输出 `y = a`；当 `sel == 1` 时输出 `y = b`。',
      en: 'Route `y = a` when `sel == 0`, and `y = b` when `sel == 1`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 1, desc: { zh: '通道 0 输入', en: 'Channel 0 input' } },
      { name: 'b', dir: 'input', width: 1, desc: { zh: '通道 1 输入', en: 'Channel 1 input' } },
      { name: 'sel', dir: 'input', width: 1, desc: { zh: '选择控制信号', en: 'Select control line' } },
      { name: 'y', dir: 'output', width: 1, desc: { zh: '选中通道输出', en: 'Selected output' } },
    ],
    starterCode: `module mux2_1 (
  input  wire a,
  input  wire b,
  input  wire sel,
  output wire y
);
  // Use the ternary operator (sel ? b : a) or boolean gates
  assign y = a;
endmodule
`,
    solution: `module mux2_1 (
  input  wire a,
  input  wire b,
  input  wire sel,
  output wire y
);
  assign y = sel ? b : a;
endmodule
`,
    hints: [
      {
        zh: '布尔展开式为 `y = (~sel & a) | (sel & b)`。',
        en: 'Expanded form: `y = (~sel & a) | (sel & b)`.',
      },
      {
        zh: '用三目运算符写起来非常直观：`assign y = sel ? b : a;`。',
        en: 'With a ternary expression: `assign y = sel ? b : a;`.',
      },
    ],
    tests: [
      { label: { zh: 'sel=0 选 a(0)', en: 'sel=0 picks a(0)' }, inputs: { a: 0, b: 1, sel: 0 }, expected: { y: 0 } },
      { label: { zh: 'sel=0 选 a(1)', en: 'sel=0 picks a(1)' }, inputs: { a: 1, b: 0, sel: 0 }, expected: { y: 1 } },
      { label: { zh: 'sel=1 选 b(0)', en: 'sel=1 picks b(0)' }, inputs: { a: 1, b: 0, sel: 1 }, expected: { y: 0 } },
      { label: { zh: 'sel=1 选 b(1)', en: 'sel=1 picks b(1)' }, inputs: { a: 0, b: 1, sel: 1 }, expected: { y: 1 } },
    ],
  },
  {
    id: 'mux4_8',
    number: '09',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '四路总线选通', en: '4-Way Bus Router' },
    subtitle: { zh: 'always @(*) 与 case', en: 'always @(*) & case' },
    moduleName: 'mux4_8',
    schematicType: 'mux4_8',
    syntaxFocus: {
      title: { zh: '组合过程块 always @(*) 与 case', en: 'Combinational always @(*) & case' },
      summary: {
        zh: '当分支变多时，用 `always @(*)` 配合 `case (sel) ... endcase` 更清晰。在 `always` 内被赋值的输出端口需声明为 `output reg`，且组合逻辑使用阻塞赋值 `=`。',
        en: 'For multi-way selection, `always @(*)` with `case (sel) ... endcase` is cleaner. Outputs assigned inside `always` are declared `output reg` and use blocking assignment `=`.',
      },
      snippet: `always @(*) begin\n  case (sel)\n    2'b00: y = d0;\n    ...\n  endcase\nend`,
    },
    brief: {
      zh: '掌握了 `always @(*)` 和 `case`，你就具备了编写 ALU 与指令译码器的全部组合语法。请根据 2 位控制信号 `sel`，从 4 路 8 位总线 `d0~d3` 中选出一路送到 `y`。',
      en: 'Mastering `always @(*)` and `case` unlocks ALUs and instruction decoders. Route one of four 8-bit buses `d0..d3` to `y` according to the 2-bit selector `sel`.',
    },
    goal: {
      zh: '`sel == 2\'b00` 选 `d0`，`2\'b01` 选 `d1`，`2\'b10` 选 `d2`，`2\'b11` 选 `d3`。',
      en: 'Select `d0` for `2\'b00`, `d1` for `2\'b01`, `d2` for `2\'b10`, and `d3` for `2\'b11`.',
    },
    ports: [
      { name: 'd0', dir: 'input', width: 8, desc: { zh: '8 位通道 0', en: '8-bit channel 0' } },
      { name: 'd1', dir: 'input', width: 8, desc: { zh: '8 位通道 1', en: '8-bit channel 1' } },
      { name: 'd2', dir: 'input', width: 8, desc: { zh: '8 位通道 2', en: '8-bit channel 2' } },
      { name: 'd3', dir: 'input', width: 8, desc: { zh: '8 位通道 3', en: '8-bit channel 3' } },
      { name: 'sel', dir: 'input', width: 2, desc: { zh: '2 位通道选择', en: '2-bit selector' } },
      { name: 'y', dir: 'output', width: 8, desc: { zh: '选通输出总线', en: 'Routed 8-bit output' } },
    ],
    starterCode: `module mux4_8 (
  input  wire [7:0] d0,
  input  wire [7:0] d1,
  input  wire [7:0] d2,
  input  wire [7:0] d3,
  input  wire [1:0] sel,
  output reg  [7:0] y
);
  always @(*) begin
    case (sel)
      2'b00: y = d0;
      // Complete cases for 2'b01, 2'b10, and 2'b11
      default: y = 8'h00;
    endcase
  end
endmodule
`,
    solution: `module mux4_8 (
  input  wire [7:0] d0,
  input  wire [7:0] d1,
  input  wire [7:0] d2,
  input  wire [7:0] d3,
  input  wire [1:0] sel,
  output reg  [7:0] y
);
  always @(*) begin
    case (sel)
      2'b00: y = d0;
      2'b01: y = d1;
      2'b10: y = d2;
      2'b11: y = d3;
      default: y = 8'h00;
    endcase
  end
endmodule
`,
    hints: [
      {
        zh: '保留 `default: y = 8\'h00;` 是良好的 Verilog 工程习惯，能防止综合出意外锁存器。',
        en: 'Keeping a `default` branch is good Verilog hygiene to prevent unintended latches.',
      },
      {
        zh: '在 `case (sel)` 中补全 `2\'b01: y = d1;`、`2\'b10: y = d2;`、`2\'b11: y = d3;`。',
        en: 'Add `2\'b01: y = d1;`, `2\'b10: y = d2;`, and `2\'b11: y = d3;`.',
      },
    ],
    tests: [
      { label: { zh: 'sel=00 → d0', en: 'sel=00 → d0' }, inputs: { d0: 0x11, d1: 0x22, d2: 0x33, d3: 0x44, sel: 0 }, expected: { y: 0x11 } },
      { label: { zh: 'sel=01 → d1', en: 'sel=01 → d1' }, inputs: { d0: 0x11, d1: 0x22, d2: 0x33, d3: 0x44, sel: 1 }, expected: { y: 0x22 } },
      { label: { zh: 'sel=10 → d2', en: 'sel=10 → d2' }, inputs: { d0: 0x11, d1: 0x22, d2: 0x33, d3: 0x44, sel: 2 }, expected: { y: 0x33 } },
      { label: { zh: 'sel=11 → d3', en: 'sel=11 → d3' }, inputs: { d0: 0x11, d1: 0x22, d2: 0x33, d3: 0x44, sel: 3 }, expected: { y: 0x44 } },
    ],
  },

  // ── Chapter II: Arithmetic Forge ────────────────────────────────────────────
  LESSONS.lesson_binary_arith,
  {
    id: 'half_adder',
    number: '10',
    chapter: 'ch2',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '双位求和', en: 'Two-Bit Sum' },
    subtitle: { zh: '半加器', en: 'Half Adder' },
    moduleName: 'half_adder',
    schematicType: 'half_adder',
    syntaxFocus: {
      title: { zh: '多输出组合逻辑', en: 'Multi-Output Combinational Logic' },
      summary: {
        zh: '同一个模块里的多条 `assign` 语句在硬件上是**并行**工作的，不分先后顺序。',
        en: 'Multiple `assign` statements in a module run **concurrently** in hardware — order does not matter.',
      },
      snippet: `assign sum   = a ^ b;\nassign carry = a & b;`,
    },
    brief: {
      zh: '把两个 1 位二进制数相加，会产生两路结果：本位和 `sum` 以及向高位的进位 `carry`。这就是算术电路的第一块基石。',
      en: 'Adding two 1-bit binary values produces a sum bit `sum` and a carry-out bit `carry`. This is the first cornerstone of arithmetic hardware.',
    },
    goal: {
      zh: '计算 `a + b`：本位 `sum = a ^ b`，进位 `carry = a & b`。',
      en: 'Compute `a + b`: `sum = a ^ b` and `carry = a & b`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 1, desc: { zh: '加数 A', en: 'Addend A' } },
      { name: 'b', dir: 'input', width: 1, desc: { zh: '加数 B', en: 'Addend B' } },
      { name: 'sum', dir: 'output', width: 1, desc: { zh: '本位和', en: 'Sum bit' } },
      { name: 'carry', dir: 'output', width: 1, desc: { zh: '向高位的进位', en: 'Carry-out bit' } },
    ],
    starterCode: `module half_adder (
  input  wire a,
  input  wire b,
  output wire sum,
  output wire carry
);
  assign sum   = 1'b0;
  assign carry = 1'b0;
endmodule
`,
    solution: `module half_adder (
  input  wire a,
  input  wire b,
  output wire sum,
  output wire carry
);
  assign sum   = a ^ b;
  assign carry = a & b;
endmodule
`,
    hints: [
      {
        zh: '只有当 `a` 和 `b` 同为 1 时，二进制相加才会产生进位 `carry = 1`。',
        en: 'A carry occurs only when both `a` and `b` are 1.',
      },
      {
        zh: '`sum` 恰好对应异或门 `a ^ b`，`carry` 对应与门 `a & b`。',
        en: '`sum` is `a ^ b`, and `carry` is `a & b`.',
      },
    ],
    tests: [
      { label: { zh: '0 + 0 = 00', en: '0 + 0 = 00' }, inputs: { a: 0, b: 0 }, expected: { sum: 0, carry: 0 } },
      { label: { zh: '0 + 1 = 01', en: '0 + 1 = 01' }, inputs: { a: 0, b: 1 }, expected: { sum: 1, carry: 0 } },
      { label: { zh: '1 + 0 = 01', en: '1 + 0 = 01' }, inputs: { a: 1, b: 0 }, expected: { sum: 1, carry: 0 } },
      { label: { zh: '1 + 1 = 10', en: '1 + 1 = 10' }, inputs: { a: 1, b: 1 }, expected: { sum: 0, carry: 1 } },
    ],
  },
  {
    id: 'full_adder',
    number: '11',
    chapter: 'ch2',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '连锁进位', en: 'Carry Chain' },
    subtitle: { zh: '全加器', en: 'Full Adder' },
    moduleName: 'full_adder',
    schematicType: 'full_adder',
    syntaxFocus: {
      title: { zh: '组合表达式与拼接左值', en: 'Compound Expressions & Concat LHS' },
      summary: {
        zh: '全加器既可以用门级布尔式 `a ^ b ^ cin`，也可以在赋值左侧用拼接 `{cout, sum} = a + b + cin;` 一次拆出进位与本位和。',
        en: 'Write a full adder with boolean logic `a ^ b ^ cin` or assign a concatenated LHS `{cout, sum} = a + b + cin;` directly.',
      },
      snippet: `assign {cout, sum} = {1'b0, a} + {1'b0, b} + {1'b0, cin};`,
    },
    brief: {
      zh: '多位数相加时，每一位不仅要加 `a` 和 `b`，还要接收来自低位的进位 `cin`。全加器正是能首尾相接的算术积木。',
      en: 'In multi-bit addition, every bit position adds `a`, `b`, and an incoming carry `cin`. Full adders chain end-to-end to form wider adders.',
    },
    goal: {
      zh: '计算 `a + b + cin`，输出本位和 `sum` 与新进位 `cout`。',
      en: 'Compute `a + b + cin`, producing `sum` and carry-out `cout`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 1, desc: { zh: '加数 A', en: 'Addend A' } },
      { name: 'b', dir: 'input', width: 1, desc: { zh: '加数 B', en: 'Addend B' } },
      { name: 'cin', dir: 'input', width: 1, desc: { zh: '低位进位输入', en: 'Carry-in bit' } },
      { name: 'sum', dir: 'output', width: 1, desc: { zh: '本位和', en: 'Sum bit' } },
      { name: 'cout', dir: 'output', width: 1, desc: { zh: '高位进位输出', en: 'Carry-out bit' } },
    ],
    starterCode: `module full_adder (
  input  wire a,
  input  wire b,
  input  wire cin,
  output wire sum,
  output wire cout
);
  assign sum  = 1'b0;
  assign cout = 1'b0;
endmodule
`,
    solution: `module full_adder (
  input  wire a,
  input  wire b,
  input  wire cin,
  output wire sum,
  output wire cout
);
  assign sum  = a ^ b ^ cin;
  assign cout = (a & b) | (cin & (a ^ b));
endmodule
`,
    hints: [
      {
        zh: '三个 1 位输入中若有奇数个 1，则 `sum = 1`；若至少有两个 1，则 `cout = 1`。',
        en: '`sum` is 1 when an odd number of inputs are 1; `cout` is 1 when at least two inputs are 1.',
      },
      {
        zh: '试试 `assign sum = a ^ b ^ cin;` 与 `assign cout = (a & b) | (cin & (a ^ b));`。',
        en: 'Try `assign sum = a ^ b ^ cin;` and `assign cout = (a & b) | (cin & (a ^ b));`.',
      },
    ],
    tests: [
      { label: { zh: '0+0+0', en: '0+0+0' }, inputs: { a: 0, b: 0, cin: 0 }, expected: { sum: 0, cout: 0 } },
      { label: { zh: '0+0+1', en: '0+0+1' }, inputs: { a: 0, b: 0, cin: 1 }, expected: { sum: 1, cout: 0 } },
      { label: { zh: '0+1+0', en: '0+1+0' }, inputs: { a: 0, b: 1, cin: 0 }, expected: { sum: 1, cout: 0 } },
      { label: { zh: '0+1+1', en: '0+1+1' }, inputs: { a: 0, b: 1, cin: 1 }, expected: { sum: 0, cout: 1 } },
      { label: { zh: '1+0+0', en: '1+0+0' }, inputs: { a: 1, b: 0, cin: 0 }, expected: { sum: 1, cout: 0 } },
      { label: { zh: '1+0+1', en: '1+0+1' }, inputs: { a: 1, b: 0, cin: 1 }, expected: { sum: 0, cout: 1 } },
      { label: { zh: '1+1+0', en: '1+1+0' }, inputs: { a: 1, b: 1, cin: 0 }, expected: { sum: 0, cout: 1 } },
      { label: { zh: '1+1+1', en: '1+1+1' }, inputs: { a: 1, b: 1, cin: 1 }, expected: { sum: 1, cout: 1 } },
    ],
  },
  {
    id: 'adder8',
    number: '12',
    chapter: 'ch2',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '八位行波加法器', en: 'Byte Ripple Adder' },
    subtitle: { zh: '8-bit Adder', en: '8-bit Adder' },
    moduleName: 'adder8',
    schematicType: 'adder8',
    syntaxFocus: {
      title: { zh: '位宽零扩展避免进位截断', en: 'Zero-Extension to Capture Carry' },
      summary: {
        zh: '两个 8 位数直接相加只保留 8 位结果。先用 `{1\'b0, a}` 零扩展到 9 位，就能把最高位 `total[8]` 完整提取为进位 `cout`。',
        en: 'Adding two 8-bit operands truncates at 8 bits. Zero-extend with `{1\'b0, a}` to 9 bits so bit `[8]` preserves `cout`.',
      },
      snippet: `wire [8:0] total = {1'b0, a} + {1'b0, b} + {8'd0, cin};`,
    },
    brief: {
      zh: '经典的 8 位处理器以字节为基本数据宽度。将 8 位无符号整数 `a`、`b` 与进位 `cin` 相加，并在和超出 255 时拉高 `cout`。',
      en: 'Classic 8-bit processors operate on bytes. Add unsigned 8-bit operands `a`, `b`, and `cin`, raising `cout` whenever the sum exceeds 255.',
    },
    goal: {
      zh: '输出 8 位结果 `sum = (a + b + cin)[7:0]` 以及最高位进位 `cout`。',
      en: 'Output the 8-bit result `sum = (a + b + cin)[7:0]` and carry-out `cout`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 8, desc: { zh: '8 位加数 A', en: '8-bit addend A' } },
      { name: 'b', dir: 'input', width: 8, desc: { zh: '8 位加数 B', en: '8-bit addend B' } },
      { name: 'cin', dir: 'input', width: 1, desc: { zh: '进位输入', en: 'Carry-in bit' } },
      { name: 'sum', dir: 'output', width: 8, desc: { zh: '8 位和输出', en: '8-bit sum output' } },
      { name: 'cout', dir: 'output', width: 1, desc: { zh: '进位输出', en: 'Carry-out bit' } },
    ],
    starterCode: `module adder8 (
  input  wire [7:0] a,
  input  wire [7:0] b,
  input  wire       cin,
  output wire [7:0] sum,
  output wire       cout
);
  // Zero-extend to 9 bits so bit [8] captures carry-out
  assign {cout, sum} = 9'd0;
endmodule
`,
    solution: `module adder8 (
  input  wire [7:0] a,
  input  wire [7:0] b,
  input  wire       cin,
  output wire [7:0] sum,
  output wire       cout
);
  wire [8:0] total;
  assign total = {1'b0, a} + {1'b0, b} + {8'd0, cin};
  assign sum   = total[7:0];
  assign cout  = total[8];
endmodule
`,
    hints: [
      {
        zh: '把 `a` 和 `b` 零扩展成 9 位后再相加，最高位 `total[8]` 就是无符号进位 `cout`。',
        en: 'Zero-extend `a` and `b` to 9 bits before adding so `total[8]` holds `cout`.',
      },
      {
        zh: '写为 `assign {cout, sum} = {1\'b0, a} + {1\'b0, b} + {8\'d0, cin};` 同样简洁有效！',
        en: '`assign {cout, sum} = {1\'b0, a} + {1\'b0, b} + {8\'d0, cin};` also works cleanly!',
      },
    ],
    tests: [
      { label: { zh: '0 + 0', en: '0 + 0' }, inputs: { a: 0, b: 0, cin: 0 }, expected: { sum: 0, cout: 0 } },
      { label: { zh: '15 + 27', en: '15 + 27' }, inputs: { a: 15, b: 27, cin: 0 }, expected: { sum: 42, cout: 0 } },
      { label: { zh: '100 + 55 + 1', en: '100 + 55 + 1' }, inputs: { a: 100, b: 55, cin: 1 }, expected: { sum: 156, cout: 0 } },
      { label: { zh: '255 + 1 溢出', en: '255 + 1 overflow' }, inputs: { a: 255, b: 1, cin: 0 }, expected: { sum: 0, cout: 1 } },
      { label: { zh: '200 + 100 溢出', en: '200 + 100 overflow' }, inputs: { a: 200, b: 100, cin: 0 }, expected: { sum: 44, cout: 1 } },
      { label: { zh: '255 + 255 + 1', en: '255 + 255 + 1' }, inputs: { a: 255, b: 255, cin: 1 }, expected: { sum: 255, cout: 1 } },
    ],
  },
  {
    id: 'mini_alu',
    number: '13',
    chapter: 'ch2',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '微型算术单元', en: 'Compact ALU' },
    subtitle: { zh: '8-bit ALU', en: '8-bit ALU' },
    moduleName: 'mini_alu',
    schematicType: 'mini_alu',
    syntaxFocus: {
      title: { zh: '算术/移位运算符与比较 ==', en: 'Arithmetic, Shifts & Equality (==)' },
      summary: {
        zh: 'Verilog 内置 `+`、`-`、`&`、`|`、`^`、`~`、`<<`、`>>` 等硬件运算符，比较式 `(y == 8\'h00)` 直接产出 1 位零标志。',
        en: 'Use `+`, `-`, `&`, `|`, `^`, `~`, `<<`, `>>` inside `case (op)`, and derive the 1-bit `zero` flag via `(y == 8\'h00)`.',
      },
      snippet: `assign zero = (y == 8'h00);`,
    },
    brief: {
      zh: '算术逻辑单元 (ALU) 是 CPU 的运算核心。通过 3 位操作码 `op`，让同一组数据通路灵活切换加法、减法、位运算与移位，并实时给出零标志 `zero`。',
      en: 'The Arithmetic Logic Unit (ALU) is a CPU’s execution core. Use the 3-bit opcode `op` to select between add, subtract, bitwise logic, invert, and shifts while driving the `zero` flag.',
    },
    goal: {
      zh: '实现操作码：`000: a+b`、`001: a-b`、`010: a&b`、`011: a|b`、`100: a^b`、`101: ~a`、`110: a<<1`、`111: a>>1`。当 `y == 8\'h00` 时 `zero = 1`。',
      en: 'Implement: `000: a+b`, `001: a-b`, `010: a&b`, `011: a|b`, `100: a^b`, `101: ~a`, `110: a<<1`, `111: a>>1`. Drive `zero = 1` when `y == 8\'h00`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 8, desc: { zh: '操作数 A', en: 'Operand A' } },
      { name: 'b', dir: 'input', width: 8, desc: { zh: '操作数 B', en: 'Operand B' } },
      { name: 'op', dir: 'input', width: 3, desc: { zh: '3 位操作码', en: '3-bit opcode' } },
      { name: 'y', dir: 'output', width: 8, desc: { zh: '运算结果', en: 'ALU result' } },
      { name: 'zero', dir: 'output', width: 1, desc: { zh: '结果为零时拉高', en: 'High when y is zero' } },
    ],
    starterCode: `module mini_alu (
  input  wire [7:0] a,
  input  wire [7:0] b,
  input  wire [2:0] op,
  output reg  [7:0] y,
  output wire       zero
);
  always @(*) begin
    case (op)
      3'b000: y = a + b;
      3'b001: y = a - b;
      // Complete opcodes 3'b010 through 3'b111
      default: y = 8'h00;
    endcase
  end

  assign zero = (y == 8'h00);
endmodule
`,
    solution: `module mini_alu (
  input  wire [7:0] a,
  input  wire [7:0] b,
  input  wire [2:0] op,
  output reg  [7:0] y,
  output wire       zero
);
  always @(*) begin
    case (op)
      3'b000: y = a + b;
      3'b001: y = a - b;
      3'b010: y = a & b;
      3'b011: y = a | b;
      3'b100: y = a ^ b;
      3'b101: y = ~a;
      3'b110: y = a << 1;
      3'b111: y = a >> 1;
      default: y = 8'h00;
    endcase
  end

  assign zero = (y == 8'h00);
endmodule
`,
    hints: [
      {
        zh: '在 `always @(*) case (op)` 中逐一列出 `3\'b000` 到 `3\'b111` 即可。',
        en: 'List every case from `3\'b000` to `3\'b111` inside `always @(*)`.',
      },
      {
        zh: '左移是 `a << 1`，逻辑右移是 `a >> 1`，按位取反是 `~a`。',
        en: 'Shift left is `a << 1`, logical shift right is `a >> 1`, and bitwise invert is `~a`.',
      },
    ],
    tests: [
      { label: { zh: 'ADD 20+22', en: 'ADD 20+22' }, inputs: { a: 20, b: 22, op: 0 }, expected: { y: 42, zero: 0 } },
      { label: { zh: 'SUB 15-15 (Z=1)', en: 'SUB 15-15 (Z=1)' }, inputs: { a: 15, b: 15, op: 1 }, expected: { y: 0, zero: 1 } },
      { label: { zh: 'AND 0xF0&0x3C', en: 'AND 0xF0&0x3C' }, inputs: { a: 0xf0, b: 0x3c, op: 2 }, expected: { y: 0x30, zero: 0 } },
      { label: { zh: 'OR  0xA0|0x05', en: 'OR  0xA0|0x05' }, inputs: { a: 0xa0, b: 0x05, op: 3 }, expected: { y: 0xa5, zero: 0 } },
      { label: { zh: 'XOR 0xFF^0x0F', en: 'XOR 0xFF^0x0F' }, inputs: { a: 0xff, b: 0x0f, op: 4 }, expected: { y: 0xf0, zero: 0 } },
      { label: { zh: 'NOT ~0xAA', en: 'NOT ~0xAA' }, inputs: { a: 0xaa, b: 0x00, op: 5 }, expected: { y: 0x55, zero: 0 } },
      { label: { zh: 'SHL 0x81<<1', en: 'SHL 0x81<<1' }, inputs: { a: 0x81, b: 0x00, op: 6 }, expected: { y: 0x02, zero: 0 } },
      { label: { zh: 'SHR 0x81>>1', en: 'SHR 0x81>>1' }, inputs: { a: 0x81, b: 0x00, op: 7 }, expected: { y: 0x40, zero: 0 } },
    ],
  },

  // ── Chapter III: Memory & Rhythm ────────────────────────────────────────────
  LESSONS.lesson_clock_seq,
  {
    id: 'd_ff',
    number: '14',
    chapter: 'ch3',
    kind: 'verilog',
    mode: 'seq',
    clkName: 'clk',
    title: { zh: '边沿触发器', en: 'Edge Flip-Flop' },
    subtitle: { zh: 'D Flip-Flop', en: 'D Flip-Flop' },
    moduleName: 'd_ff',
    schematicType: 'd_ff',
    syntaxFocus: {
      title: { zh: '时序块 always @(posedge clk) 与 <=', en: 'Sequential always @(posedge clk) & <=' },
      summary: {
        zh: '`posedge clk` 表示只在时钟从 0 跳变到 1 的瞬间执行；时序逻辑一律使用**非阻塞赋值 `<=`**，保证同一拍内所有触发器先统一采样、再同时更新。',
        en: '`posedge clk` triggers only on a 0→1 clock edge. Always use **non-blocking `<=`** in sequential blocks so every flip-flop samples before updating.',
      },
      snippet: `always @(posedge clk) begin\n  if (rst) q <= 1'b0;\n  else     q <= d;\nend`,
    },
    brief: {
      zh: '组合逻辑没有记忆——输入一变，输出立刻跟随。引入时钟 `clk` 后，D 触发器只在上升沿那一瞬间捕获 `d` 的值，并将其稳稳保持到下一个节拍。',
      en: 'Combinational logic has no memory. With a clock `clk`, a D flip-flop samples `d` only on the rising edge and holds that value steady until the next cycle.',
    },
    goal: {
      zh: '在 `clk` 的每个上升沿：若 `rst == 1` 则清零 `q <= 1\'b0`；否则锁存 `q <= d`。',
      en: 'On every rising edge of `clk`: clear `q <= 1\'b0` when `rst == 1`, else capture `q <= d`.',
    },
    ports: [
      { name: 'clk', dir: 'input', width: 1, desc: { zh: '时钟脉冲', en: 'Clock signal' } },
      { name: 'rst', dir: 'input', width: 1, desc: { zh: '同步高电平复位', en: 'Synchronous active-high reset' } },
      { name: 'd', dir: 'input', width: 1, desc: { zh: '数据输入', en: 'Data input' } },
      { name: 'q', dir: 'output', width: 1, desc: { zh: '锁存输出', en: 'Latched output' } },
    ],
    starterCode: `module d_ff (
  input  wire clk,
  input  wire rst,
  input  wire d,
  output reg  q
);
  always @(posedge clk) begin
    if (rst)
      q <= 1'b0;
    else
      q <= 1'b0; // Capture input d here
  end
endmodule
`,
    solution: `module d_ff (
  input  wire clk,
  input  wire rst,
  input  wire d,
  output reg  q
);
  always @(posedge clk) begin
    if (rst)
      q <= 1'b0;
    else
      q <= d;
  end
endmodule
`,
    hints: [
      {
        zh: '时序逻辑使用非阻塞赋值 `<=`。',
        en: 'Use non-blocking assignment `<=` inside edge-triggered `always` blocks.',
      },
      {
        zh: '把 `else q <= 1\'b0;` 改为 `else q <= d;` 即可完成。',
        en: 'Change `else q <= 1\'b0;` to `else q <= d;`.',
      },
    ],
    tests: [
      { label: { zh: '第1拍 复位', en: 'Cycle 1: reset' }, inputs: { rst: 1, d: 1 }, expected: { q: 0 } },
      { label: { zh: '第2拍 锁存1', en: 'Cycle 2: latch 1' }, inputs: { rst: 0, d: 1 }, expected: { q: 1 } },
      { label: { zh: '第3拍 锁存0', en: 'Cycle 3: latch 0' }, inputs: { rst: 0, d: 0 }, expected: { q: 0 } },
      { label: { zh: '第4拍 锁存1', en: 'Cycle 4: latch 1' }, inputs: { rst: 0, d: 1 }, expected: { q: 1 } },
      { label: { zh: '第5拍 再次复位', en: 'Cycle 5: reset again' }, inputs: { rst: 1, d: 1 }, expected: { q: 0 } },
    ],
  },
  {
    id: 'reg8',
    number: '15',
    chapter: 'ch3',
    kind: 'verilog',
    mode: 'seq',
    clkName: 'clk',
    title: { zh: '八位寄存器', en: 'Byte Register' },
    subtitle: { zh: '8 位带使能寄存器', en: '8-bit Register with Enable' },
    moduleName: 'reg8',
    schematicType: 'reg8',
    syntaxFocus: {
      title: { zh: '写使能与隐式保持', en: 'Write Enable & Implicit Hold' },
      summary: {
        zh: '在时钟边沿 `always` 块中，如果 `if / else if` 分支没有覆盖某个条件（如 `en == 0`），寄存器会自动**保持上一拍的值**。',
        en: 'In a clocked `always` block, omitting `else` when `en == 0` makes the register automatically hold its previous value.',
      },
      snippet: `if (rst)      q <= 8'h00;\nelse if (en)  q <= d;`,
    },
    brief: {
      zh: '把 8 颗 D 触发器并联起来，再加上一根写使能 `en`，就构成了 CPU 的累加器 (A)、索引寄存器 (X / Y) 的原型：只有 `en` 有效时才会更新数据。',
      en: 'Eight D flip-flops in parallel with a write-enable line `en` form the blueprint for CPU registers like `A`, `X`, and `Y`: data updates only when `en` is asserted.',
    },
    goal: {
      zh: '上升沿时：`rst == 1` 清零；否则仅当 `en == 1` 时写入 `q <= d`；否则保持原值。',
      en: 'On rising `clk`: clear on `rst == 1`; otherwise load `q <= d` only when `en == 1`.',
    },
    ports: [
      { name: 'clk', dir: 'input', width: 1, desc: { zh: '时钟脉冲', en: 'Clock signal' } },
      { name: 'rst', dir: 'input', width: 1, desc: { zh: '同步复位', en: 'Synchronous reset' } },
      { name: 'en', dir: 'input', width: 1, desc: { zh: '写使能', en: 'Write enable' } },
      { name: 'd', dir: 'input', width: 8, desc: { zh: '8 位数据输入', en: '8-bit data input' } },
      { name: 'q', dir: 'output', width: 8, desc: { zh: '8 位寄存器输出', en: '8-bit stored output' } },
    ],
    starterCode: `module reg8 (
  input  wire       clk,
  input  wire       rst,
  input  wire       en,
  input  wire [7:0] d,
  output reg  [7:0] q
);
  always @(posedge clk) begin
    if (rst)
      q <= 8'h00;
    else if (en)
      q <= 8'h00; // Load new data d here
  end
endmodule
`,
    solution: `module reg8 (
  input  wire       clk,
  input  wire       rst,
  input  wire       en,
  input  wire [7:0] d,
  output reg  [7:0] q
);
  always @(posedge clk) begin
    if (rst)
      q <= 8'h00;
    else if (en)
      q <= d;
  end
endmodule
`,
    hints: [
      {
        zh: '当 `rst == 0` 且 `en == 0` 时，不给 `q` 赋值，触发器就会自动保持上一拍的数值。',
        en: 'When both `rst` and `en` are 0, leaving `q` unassigned holds its previous value.',
      },
    ],
    tests: [
      { label: { zh: '复位清零', en: 'Reset clears' }, inputs: { rst: 1, en: 1, d: 0xab }, expected: { q: 0x00 } },
      { label: { zh: '使能写入 0x3C', en: 'Write 0x3C' }, inputs: { rst: 0, en: 1, d: 0x3c }, expected: { q: 0x3c } },
      { label: { zh: '关闭使能保持', en: 'Hold when en=0' }, inputs: { rst: 0, en: 0, d: 0xff }, expected: { q: 0x3c } },
      { label: { zh: '再次写入 0xA5', en: 'Write 0xA5' }, inputs: { rst: 0, en: 1, d: 0xa5 }, expected: { q: 0xa5 } },
      { label: { zh: '复位优先级高于使能', en: 'Reset overrides en' }, inputs: { rst: 1, en: 1, d: 0x99 }, expected: { q: 0x00 } },
    ],
  },
  {
    id: 'pc8',
    number: '16',
    chapter: 'ch3',
    kind: 'verilog',
    mode: 'seq',
    clkName: 'clk',
    title: { zh: '程序计数器', en: 'Program Counter' },
    subtitle: { zh: '8-bit Program Counter', en: '8-bit Program Counter' },
    moduleName: 'pc8',
    schematicType: 'pc8',
    syntaxFocus: {
      title: { zh: '优先级控制链 if / else if / else', en: 'Priority Control Chain' },
      summary: {
        zh: '`if` → `else if` → `else` 天然定义了硬件优先级：复位最高、跳转装载次之、默认每拍自增 `pc + 8\'d1`（8 位自动模 256 回绕）。',
        en: '`if` → `else if` → `else` encodes hardware priority: reset first, branch load second, and default increment `pc + 8\'d1` (wrapping modulo 256).',
      },
      snippet: `if (rst)       pc <= 8'h00;\nelse if (load) pc <= target;\nelse           pc <= pc + 8'd1;`,
    },
    brief: {
      zh: '程序之所以能一条接一条执行，靠的是程序计数器 (PC)：平时每拍自动加 1；遇到分支跳转指令时，通过 `load` 直接装入目标地址。',
      en: 'A program counter (PC) steps sequentially through instructions, incrementing by 1 each cycle — or jumping immediately to `target` when `load` is asserted.',
    },
    goal: {
      zh: '上升沿时：`rst` 归零 > `load` 装入 `target` > 默认 `pc <= pc + 8\'d1`。',
      en: 'Priority on rising `clk`: `rst` clears to 0 > `load` sets `target` > default `pc <= pc + 8\'d1`.',
    },
    ports: [
      { name: 'clk', dir: 'input', width: 1, desc: { zh: '时钟脉冲', en: 'Clock signal' } },
      { name: 'rst', dir: 'input', width: 1, desc: { zh: '同步复位', en: 'Synchronous reset' } },
      { name: 'load', dir: 'input', width: 1, desc: { zh: '跳转装载使能', en: 'Branch load enable' } },
      { name: 'target', dir: 'input', width: 8, desc: { zh: '跳转目标地址', en: 'Jump target address' } },
      { name: 'pc', dir: 'output', width: 8, desc: { zh: '当前程序地址', en: 'Current program address' } },
    ],
    starterCode: `module pc8 (
  input  wire       clk,
  input  wire       rst,
  input  wire       load,
  input  wire [7:0] target,
  output reg  [7:0] pc
);
  always @(posedge clk) begin
    if (rst)
      pc <= 8'h00;
    else if (load)
      pc <= 8'h00; // Load jump target
    else
      pc <= pc;    // Increment by 1
  end
endmodule
`,
    solution: `module pc8 (
  input  wire       clk,
  input  wire       rst,
  input  wire       load,
  input  wire [7:0] target,
  output reg  [7:0] pc
);
  always @(posedge clk) begin
    if (rst)
      pc <= 8'h00;
    else if (load)
      pc <= target;
    else
      pc <= pc + 8'd1;
  end
endmodule
`,
    hints: [
      {
        zh: '用 `if (rst) ... else if (load) pc <= target; else pc <= pc + 8\'d1;` 表达清晰优先级。',
        en: 'Use `if (rst) ... else if (load) pc <= target; else pc <= pc + 8\'d1;`.',
      },
    ],
    tests: [
      { label: { zh: '复位到 0x00', en: 'Reset to 0x00' }, inputs: { rst: 1, load: 0, target: 0x20 }, expected: { pc: 0x00 } },
      { label: { zh: '自增 → 0x01', en: 'Inc → 0x01' }, inputs: { rst: 0, load: 0, target: 0x20 }, expected: { pc: 0x01 } },
      { label: { zh: '自增 → 0x02', en: 'Inc → 0x02' }, inputs: { rst: 0, load: 0, target: 0x20 }, expected: { pc: 0x02 } },
      { label: { zh: '跳转 → 0xFE', en: 'Load → 0xFE' }, inputs: { rst: 0, load: 1, target: 0xfe }, expected: { pc: 0xfe } },
      { label: { zh: '自增 → 0xFF', en: 'Inc → 0xFF' }, inputs: { rst: 0, load: 0, target: 0x00 }, expected: { pc: 0xff } },
      { label: { zh: '回绕 → 0x00', en: 'Wrap → 0x00' }, inputs: { rst: 0, load: 0, target: 0x00 }, expected: { pc: 0x00 } },
    ],
  },

  // ── Chapter IV: Decode & Flags ──────────────────────────────────────────────
  LESSONS.lesson_cpu_arch,
  {
    id: 'op_decoder',
    number: '17',
    chapter: 'ch4',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '指令译码器', en: 'Opcode Decoder' },
    subtitle: { zh: '6502 风格操作码译码', en: '6502-style Control Decode' },
    moduleName: 'op_decoder',
    schematicType: 'op_decoder',
    syntaxFocus: {
      title: { zh: '默认清零模式与 begin...end 复合块', en: 'Default-Zero Pattern & begin...end' },
      summary: {
        zh: '在组合 `always @(*)` 开头先给所有输出赋默认值 `0`，随后在 `case` 命中时只改需要拉高的信号；多条语句用 `begin ... end` 包裹。',
        en: 'Assign default `0`s at the top of `always @(*)` so each `case` branch only asserts active signals; wrap multi-statement branches in `begin ... end`.',
      },
      snippet: `8'h69: begin\n  reg_write = 1'b1;\n  alu_en    = 1'b1;\nend`,
    },
    brief: {
      zh: '控制单元把内存中取出的 8 位字节翻译成各部件的控制信号。这里我们为兼容 6502 的核心子集编写一个轻量译码器：识别 `LDA`、`ADC`、`STA`、`JMP` 四类核心指令。',
      en: 'The control unit translates fetched opcode bytes into hardware enable wires. Decode four core 6502-compatible opcodes: `LDA`, `ADC`, `STA`, and `JMP`.',
    },
    goal: {
      zh: '根据 `opcode` 输出控制线：`0xA9 (LDA #imm)` → `reg_write=1`；`0x69 (ADC #imm)` → `reg_write=1, alu_en=1`；`0x85 (STA zp)` → `mem_write=1`；`0x4C (JMP abs)` → `jump=1`；其余全 `0`。',
      en: '`0xA9 (LDA)` → `reg_write=1`; `0x69 (ADC)` → `reg_write=1, alu_en=1`; `0x85 (STA)` → `mem_write=1`; `0x4C (JMP)` → `jump=1`; all others `0`.',
    },
    ports: [
      { name: 'opcode', dir: 'input', width: 8, desc: { zh: '8 位操作码字节', en: '8-bit opcode byte' } },
      { name: 'reg_write', dir: 'output', width: 1, desc: { zh: '写累加器 A', en: 'Write accumulator A' } },
      { name: 'alu_en', dir: 'output', width: 1, desc: { zh: '启用 ALU 运算', en: 'Enable ALU' } },
      { name: 'mem_write', dir: 'output', width: 1, desc: { zh: '写入数据内存', en: 'Write memory' } },
      { name: 'jump', dir: 'output', width: 1, desc: { zh: '执行无条件跳转', en: 'Unconditional jump' } },
    ],
    starterCode: `module op_decoder (
  input  wire [7:0] opcode,
  output reg        reg_write,
  output reg        alu_en,
  output reg        mem_write,
  output reg        jump
);
  always @(*) begin
    reg_write = 1'b0;
    alu_en    = 1'b0;
    mem_write = 1'b0;
    jump      = 1'b0;

    case (opcode)
      8'hA9: reg_write = 1'b1; // LDA #imm
      // Add cases for ADC (8'h69), STA (8'h85), JMP (8'h4C)
      default: ;
    endcase
  end
endmodule
`,
    solution: `module op_decoder (
  input  wire [7:0] opcode,
  output reg        reg_write,
  output reg        alu_en,
  output reg        mem_write,
  output reg        jump
);
  always @(*) begin
    reg_write = 1'b0;
    alu_en    = 1'b0;
    mem_write = 1'b0;
    jump      = 1'b0;

    case (opcode)
      8'hA9: reg_write = 1'b1;
      8'h69: begin
        reg_write = 1'b1;
        alu_en    = 1'b1;
      end
      8'h85: mem_write = 1'b1;
      8'h4C: jump      = 1'b1;
      default: ;
    endcase
  end
endmodule
`,
    hints: [
      {
        zh: '先在 `case` 之前把所有控制信号设为 `0`，可以有效防止遗漏赋值产生锁存器。',
        en: 'Assigning all outputs to `0` before the `case` avoids unintended latches.',
      },
      {
        zh: '`8\'h69` 需要同时拉高 `reg_write` 和 `alu_en`，记得用 `begin ... end` 包裹两条语句。',
        en: 'Wrap the two assignments for `8\'h69` inside `begin ... end`.',
      },
    ],
    tests: [
      { label: { zh: 'LDA (0xA9)', en: 'LDA (0xA9)' }, inputs: { opcode: 0xa9 }, expected: { reg_write: 1, alu_en: 0, mem_write: 0, jump: 0 } },
      { label: { zh: 'ADC (0x69)', en: 'ADC (0x69)' }, inputs: { opcode: 0x69 }, expected: { reg_write: 1, alu_en: 1, mem_write: 0, jump: 0 } },
      { label: { zh: 'STA (0x85)', en: 'STA (0x85)' }, inputs: { opcode: 0x85 }, expected: { reg_write: 0, alu_en: 0, mem_write: 1, jump: 0 } },
      { label: { zh: 'JMP (0x4C)', en: 'JMP (0x4C)' }, inputs: { opcode: 0x4c }, expected: { reg_write: 0, alu_en: 0, mem_write: 0, jump: 1 } },
      { label: { zh: 'NOP (0xEA)', en: 'NOP (0xEA)' }, inputs: { opcode: 0xea }, expected: { reg_write: 0, alu_en: 0, mem_write: 0, jump: 0 } },
    ],
  },
  {
    id: 'flags_unit',
    number: '18',
    chapter: 'ch4',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '状态标志机', en: 'Status Flag Unit' },
    subtitle: { zh: '6502 风格 N / Z / C / V 标志', en: '6502-style N / Z / C / V Flags' },
    moduleName: 'flags_unit',
    schematicType: 'flags_unit',
    syntaxFocus: {
      title: { zh: '单比特索引 a[7] 与符号溢出判定', en: 'Bit Indexing a[7] & Signed Overflow' },
      summary: {
        zh: '用 `res[7]` 直接取出 8 位补码的符号位（即负标志 N），用 `sum9[8]` 取出无符号进位（即 C），再比较 `a[7]`、`b[7]`、`res[7]` 即可得到有符号溢出 V。',
        en: 'Index `res[7]` for the two’s-complement sign bit (N), `sum9[8]` for unsigned carry (C), and compare `a[7]`, `b[7]`, and `res[7]` for signed overflow (V).',
      },
      snippet: `assign flag_v = (~(a[7] ^ b[7])) & (a[7] ^ res[7]);`,
    },
    brief: {
      zh: '条件分支 (`BEQ`、`BNE`、`BMI`、`BCS`) 全靠状态寄存器 `P` 的标志位做决策。给定两个 8 位加数 `a`、`b` 和输入进位 `cin`，实时计算 6502 标准的负 (N)、零 (Z)、进位 (C) 与有符号溢出 (V) 标志。',
      en: 'Conditional branches (`BEQ`, `BNE`, `BMI`, `BCS`) depend on the status flags register `P`. Compute the 6502-style Negative (N), Zero (Z), Carry (C), and signed Overflow (V) flags from `a + b + cin`.',
    },
    goal: {
      zh: '计算 9 位和 `sum9 = a + b + cin`，`res = sum9[7:0]`；`flag_n = res[7]`，`flag_z = (res == 0)`，`flag_c = sum9[8]`，`flag_v = (~(a[7]^b[7])) & (a[7]^res[7])`。',
      en: 'With `sum9 = a + b + cin`, drive `res = sum9[7:0]`, `flag_n = res[7]`, `flag_z = (res == 0)`, `flag_c = sum9[8]`, and `flag_v = (~(a[7]^b[7])) & (a[7]^res[7])`.',
    },
    ports: [
      { name: 'a', dir: 'input', width: 8, desc: { zh: '操作数 A', en: 'Operand A' } },
      { name: 'b', dir: 'input', width: 8, desc: { zh: '操作数 B', en: 'Operand B' } },
      { name: 'cin', dir: 'input', width: 1, desc: { zh: '进位输入 C', en: 'Carry-in C' } },
      { name: 'res', dir: 'output', width: 8, desc: { zh: '8 位结果', en: '8-bit result' } },
      { name: 'flag_n', dir: 'output', width: 1, desc: { zh: '负数标志 N', en: 'Negative flag N' } },
      { name: 'flag_z', dir: 'output', width: 1, desc: { zh: '零标志 Z', en: 'Zero flag Z' } },
      { name: 'flag_c', dir: 'output', width: 1, desc: { zh: '进位标志 C', en: 'Carry flag C' } },
      { name: 'flag_v', dir: 'output', width: 1, desc: { zh: '有符号溢出标志 V', en: 'Overflow flag V' } },
    ],
    starterCode: `module flags_unit (
  input  wire [7:0] a,
  input  wire [7:0] b,
  input  wire       cin,
  output wire [7:0] res,
  output wire       flag_n,
  output wire       flag_z,
  output wire       flag_c,
  output wire       flag_v
);
  wire [8:0] sum9 = {1'b0, a} + {1'b0, b} + {8'd0, cin};
  assign res    = sum9[7:0];
  assign flag_n = 1'b0;
  assign flag_z = 1'b0;
  assign flag_c = 1'b0;
  assign flag_v = 1'b0;
endmodule
`,
    solution: `module flags_unit (
  input  wire [7:0] a,
  input  wire [7:0] b,
  input  wire       cin,
  output wire [7:0] res,
  output wire       flag_n,
  output wire       flag_z,
  output wire       flag_c,
  output wire       flag_v
);
  wire [8:0] sum9 = {1'b0, a} + {1'b0, b} + {8'd0, cin};
  assign res    = sum9[7:0];
  assign flag_n = res[7];
  assign flag_z = (res == 8'h00);
  assign flag_c = sum9[8];
  assign flag_v = (~(a[7] ^ b[7])) & (a[7] ^ res[7]);
endmodule
`,
    hints: [
      {
        zh: '两个正数相加变负，或两个负数相加变正，就是有符号溢出 `V = 1`。',
        en: 'Signed overflow occurs when adding two same-sign numbers yields the opposite sign.',
      },
      {
        zh: '补码溢出的经典逻辑公式：`(~(a[7] ^ b[7])) & (a[7] ^ res[7])`。',
        en: 'Formula: `(~(a[7] ^ b[7])) & (a[7] ^ res[7])`.',
      },
    ],
    tests: [
      { label: { zh: '0x05 + 0x03', en: '0x05 + 0x03' }, inputs: { a: 0x05, b: 0x03, cin: 0 }, expected: { res: 0x08, flag_n: 0, flag_z: 0, flag_c: 0, flag_v: 0 } },
      { label: { zh: '0x7F + 0x01 (有符号溢出)', en: '0x7F + 0x01 (V=1)' }, inputs: { a: 0x7f, b: 0x01, cin: 0 }, expected: { res: 0x80, flag_n: 1, flag_z: 0, flag_c: 0, flag_v: 1 } },
      { label: { zh: '0xFF + 0x01 (归零进位)', en: '0xFF + 0x01 (Z=1,C=1)' }, inputs: { a: 0xff, b: 0x01, cin: 0 }, expected: { res: 0x00, flag_n: 0, flag_z: 1, flag_c: 1, flag_v: 0 } },
      { label: { zh: '0x80 + 0x80 (双负溢出)', en: '0x80 + 0x80 (C=1,V=1)' }, inputs: { a: 0x80, b: 0x80, cin: 0 }, expected: { res: 0x00, flag_n: 0, flag_z: 1, flag_c: 1, flag_v: 1 } },
      { label: { zh: '0x00 + 0x00', en: '0x00 + 0x00' }, inputs: { a: 0x00, b: 0x00, cin: 0 }, expected: { res: 0x00, flag_n: 0, flag_z: 1, flag_c: 0, flag_v: 0 } },
    ],
  },

  // ── Chapter V: Retro Pixel Engine ───────────────────────────────────────────
  LESSONS.lesson_memmap_vram,
  {
    id: 'pixel_demo',
    number: '19',
    chapter: 'ch5',
    kind: 'cpu6502',
    mode: 'cpu',
    title: { zh: '像素画布引擎', en: 'Pixel Canvas Engine' },
    subtitle: { zh: '兼容 6502 核心 + 原创像素 Demo', en: '6502-compatible Core + Pixel Demos' },
    moduleName: 'cpu6502_pixel',
    brief: {
      zh: '你已经掌握了构成复古 8 位处理器的全部核心积木！这一关直接启动浏览器端内置的原创兼容 6502 指令集 8 位 CPU，它通过内存映射 `0x0200 ~ 0x02FF` 驱动一块 16×16 RGB 像素画布。你可以切换原创演示程序、单步追踪寄存器与标志位，或直接改写汇编观察像素变化。',
      en: 'You have built every core concept behind a retro 8-bit processor. Launch the original in-browser 6502-compatible CPU driving a 16×16 memory-mapped pixel canvas (`0x0200–0x02FF`). Switch demos, step instructions, watch registers, or edit the assembly live.',
    },
    goal: {
      zh: '探索并运行任意一段原创像素程序，感受从与非门一路演进到完整 8 位机的成就感。',
      en: 'Run and modify the original pixel demos to see every layer come alive.',
    },
    ports: [
      { name: 'A / X / Y', dir: 'output', width: 8, desc: { zh: '累加器与索引寄存器', en: 'Accumulator & index registers' } },
      { name: 'PC', dir: 'output', width: 16, desc: { zh: '16 位程序计数器', en: '16-bit program counter' } },
      { name: 'P', dir: 'output', width: 8, desc: { zh: '状态标志 NV-BDIZC', en: 'Status flags NV-BDIZC' } },
      { name: 'VRAM', dir: 'output', width: 8, desc: { zh: '0x0200-0x02FF 像素显存', en: 'Pixel framebuffer' } },
    ],
    tests: [],
  },
];

export function getLevelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}
