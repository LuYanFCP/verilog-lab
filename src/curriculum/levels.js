/**
 * GateForge — Original 15-level Verilog curriculum (ZH / EN).
 *
 * All copy, level names, schematics, tests, and starter templates are original.
 */

export const CHAPTERS = [
  {
    id: 'ch1',
    index: 'I',
    title: { zh: '原初之门', en: 'First Gates' },
    subtitle: { zh: '用与非门编织布尔逻辑', en: 'Weaving Boolean logic from NAND' },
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
  // ── Chapter I: First Gates ──────────────────────────────────────────────────
  {
    id: 'inv_gate',
    number: '01',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '反相脉冲', en: 'Pulse Inverter' },
    subtitle: { zh: 'NOT 逻辑门', en: 'NOT Gate' },
    moduleName: 'inv_gate',
    schematicType: 'inv_gate',
    brief: {
      zh: '一切数字电路的起点是一颗极简的“与非门” (`nand_gate`)。把它的两个输入端短接到同一根信号线上，就能让高电平变低、低电平变高，得到第一个基础元件——反相器。',
      en: 'Every digital system can begin with a single `nand_gate`. By tying both of its inputs to the same wire, high becomes low and low becomes high — yielding your first building block: an inverter.',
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
  // Hint: instantiate the built-in nand_gate primitive,
  // or use continuous assignment: assign y = ~a;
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
        zh: '观察与非门的真值表：当两个输入都是 0 时输出 1；都是 1 时输出 0。',
        en: 'Check the NAND truth table: two 0s output 1, and two 1s output 0.',
      },
      {
        zh: '把 `.a(a)` 和 `.b(a)` 同时连到输入 `a`，就能只用一颗与非门实现反相。',
        en: 'Connect both `.a(a)` and `.b(a)` to input `a` to invert it with a single NAND gate.',
      },
    ],
    tests: [
      { label: { zh: '低电平输入', en: 'Low input' }, inputs: { a: 0 }, expected: { y: 1 } },
      { label: { zh: '高电平输入', en: 'High input' }, inputs: { a: 1 }, expected: { y: 0 } },
    ],
  },
  {
    id: 'and_gate',
    number: '02',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '双路汇流', en: 'Dual Conjunction' },
    subtitle: { zh: 'AND 逻辑门', en: 'AND Gate' },
    moduleName: 'and_gate',
    schematicType: 'and_gate',
    brief: {
      zh: '只有当两道闸门同时开启，信号才能顺利汇流。通过串联两级与非门（或直接用按位与运算符），实现最经典的双输入“与”判定。',
      en: 'Only when both lines are asserted does the output rise. Chain two NAND stages — or use the bitwise AND operator — to build a classic 2-input AND gate.',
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
  // First compute NAND into n, then invert n to get AND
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
        zh: 'NAND 本身就是“AND 再取反”，只要再接一次反相器就能还原出 AND。',
        en: 'NAND is simply NOT(AND). Inverting its output once recovers AND.',
      },
      {
        zh: '试试 `nand_gate u2 (.a(n), .b(n), .y(y));` 或 `assign y = a & b;`。',
        en: 'Try `nand_gate u2 (.a(n), .b(n), .y(y));` or simply `assign y = a & b;`.',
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
    number: '03',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '任一通行', en: 'Open Pass' },
    subtitle: { zh: 'OR 逻辑门', en: 'OR Gate' },
    moduleName: 'or_gate',
    schematicType: 'or_gate',
    brief: {
      zh: '德摩根定律告诉我们：先分别反相再与非，等价于“任一输入为高即导通”。这也是用最少元件构建或门的经典技巧。',
      en: 'De Morgan’s law shows that inverting both inputs before feeding them into a NAND gate produces an OR gate: the output goes high whenever either input is high.',
    },
    goal: {
      zh: '只要 `a` 或 `b` 至少有一个为 `1`，`y` 就输出 `1`；两者同为 `0` 时输出 `0`。',
      en: 'Output `y = 1` if at least one of `a` or `b` is `1`; output `0` only when both are `0`.',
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
  // Write your boolean expression or wire up nand_gate instances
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
        zh: '你可以用 3 颗 `nand_gate`，也可以直接写 `assign y = a | b;`。',
        en: 'You can build it with three `nand_gate` instances, or write `assign y = a | b;`.',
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
    number: '04',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '相异为真', en: 'Divergence Detector' },
    subtitle: { zh: 'XOR 异或门', en: 'XOR Gate' },
    moduleName: 'xor_gate',
    schematicType: 'xor_gate',
    brief: {
      zh: '异或门是二进制加法与奇偶校验的心脏：当两路信号相同时保持静默，只要彼此不同就立刻拉高输出。',
      en: 'XOR sits at the heart of binary addition and parity checks: it stays quiet when both inputs match and raises its output whenever they differ.',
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
  // Challenge: can you build XOR using exactly 4 nand_gate primitives?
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
    number: '05',
    chapter: 'ch1',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '信号分流器', en: 'Signal Switch' },
    subtitle: { zh: '2:1 多路选择器', en: '2:1 Multiplexer' },
    moduleName: 'mux2_1',
    schematicType: 'mux2_1',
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
  // Hint: use the ternary operator (sel ? b : a) or boolean gates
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

  // ── Chapter II: Arithmetic Forge ────────────────────────────────────────────
  {
    id: 'half_adder',
    number: '06',
    chapter: 'ch2',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '双位求和', en: 'Two-Bit Sum' },
    subtitle: { zh: '半加器', en: 'Half Adder' },
    moduleName: 'half_adder',
    schematicType: 'half_adder',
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
    number: '07',
    chapter: 'ch2',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '连锁进位', en: 'Carry Chain' },
    subtitle: { zh: '全加器', en: 'Full Adder' },
    moduleName: 'full_adder',
    schematicType: 'full_adder',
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
        zh: '可以写成 `assign {cout, sum} = a + b + cin;`，或者使用 `^`、`&`、`|` 组合。',
        en: 'You can write `assign {cout, sum} = a + b + cin;` or combine `^`, `&`, and `|`.',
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
    number: '08',
    chapter: 'ch2',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '八位行波加法器', en: 'Byte Ripple Adder' },
    subtitle: { zh: '8-bit Adder', en: '8-bit Adder' },
    moduleName: 'adder8',
    schematicType: 'adder8',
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
  // Hint: zero-extend into 9 bits so bit [8] captures the carry-out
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
        zh: '注意 `wire [8:0] total = {1\'b0, a} + {1\'b0, b} + {8\'d0, cin};` 能避免 8 位截断丢失进位！',
        en: 'Using `wire [8:0] total = {1\'b0, a} + {1\'b0, b} + {8\'d0, cin};` prevents 8-bit truncation.',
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
    number: '09',
    chapter: 'ch2',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '微型算术单元', en: 'Compact ALU' },
    subtitle: { zh: '8-bit ALU', en: '8-bit ALU' },
    moduleName: 'mini_alu',
    schematicType: 'mini_alu',
    brief: {
      zh: '算术逻辑单元 (ALU) 是 CPU 的运算核心。通过 3 位操作码 `op`，让同一组数据通路灵活切换加法、减法、位运算与取反，并实时给出零标志 `zero`。',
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
  {
    id: 'd_ff',
    number: '10',
    chapter: 'ch3',
    kind: 'verilog',
    mode: 'seq',
    clkName: 'clk',
    title: { zh: '边沿触发器', en: 'Edge Flip-Flop' },
    subtitle: { zh: 'D Flip-Flop', en: 'D Flip-Flop' },
    moduleName: 'd_ff',
    schematicType: 'd_ff',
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
        zh: '时序逻辑推荐使用非阻塞赋值 `<=`。',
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
    number: '11',
    chapter: 'ch3',
    kind: 'verilog',
    mode: 'seq',
    clkName: 'clk',
    title: { zh: '八位寄存器', en: 'Byte Register' },
    subtitle: { zh: '8 位带使能寄存器', en: '8-bit Register with Enable' },
    moduleName: 'reg8',
    schematicType: 'reg8',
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
    number: '12',
    chapter: 'ch3',
    kind: 'verilog',
    mode: 'seq',
    clkName: 'clk',
    title: { zh: '程序计数器', en: 'Program Counter' },
    subtitle: { zh: '8-bit Program Counter', en: '8-bit Program Counter' },
    moduleName: 'pc8',
    schematicType: 'pc8',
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
  {
    id: 'op_decoder',
    number: '13',
    chapter: 'ch4',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '指令译码器', en: 'Opcode Decoder' },
    subtitle: { zh: '6502 风格操作码译码', en: '6502-style Control Decode' },
    moduleName: 'op_decoder',
    schematicType: 'op_decoder',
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
    number: '14',
    chapter: 'ch4',
    kind: 'verilog',
    mode: 'comb',
    title: { zh: '状态标志机', en: 'Status Flag Unit' },
    subtitle: { zh: '6502 风格 N / Z / C / V 标志', en: '6502-style N / Z / C / V Flags' },
    moduleName: 'flags_unit',
    schematicType: 'flags_unit',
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
  {
    id: 'pixel_demo',
    number: '15',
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
