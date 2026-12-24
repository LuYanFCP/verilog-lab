/**
 * GateForge — Original bilingual (ZH / EN) concept guide lessons
 * interspersed before each chapter's hands-on Verilog labs.
 */

export const LESSONS = {
  lesson_verilog_basics: {
    id: 'lesson_verilog_basics',
    number: 'G1',
    chapter: 'ch1',
    kind: 'lesson',
    mode: 'guide',
    readMins: 2,
    diagramType: 'verilog_basics',
    title: { zh: '导学：Verilog 与硬件思维', en: 'Guide: Verilog & Hardware Mindset' },
    subtitle: { zh: '并发执行 · wire/reg · 进制与位宽', en: 'Concurrency · wire/reg · Literals' },
    intro: {
      zh: '写 Verilog 和写 Python/C 最大的区别在于：你不是在编写“按顺序执行的步骤”，而是在用文字**画出真实的电路连接图**。芯片上所有导线和逻辑门都在同一时刻并行工作。',
      en: 'Unlike Python or C, Verilog does not describe a sequence of CPU instructions — it describes **physical wires and gates**. Every connection on silicon operates concurrently.',
    },
    sections: [
      {
        heading: { zh: '1. 模块就是一颗芯片封装', en: '1. A Module Is a Chip Package' },
        body: {
          zh: '`module` 定义芯片的外部引脚（`input` 输入、`output` 输出），内部语句则描述引脚之间的电路连接。多条 `assign` 语句在硬件中**同时生效**，书写顺序不影响结果。',
          en: '`module` declares a chip’s external pins (`input`, `output`), while the body wires them together. Multiple `assign` statements run **in parallel** regardless of line order.',
        },
        code: `module demo (
  input  wire       a,     // 1-bit input wire
  input  wire [7:0] bus,   // 8-bit vector (bit 7 down to bit 0)
  output wire       y
);
  assign y = ~a;           // continuous connection
endmodule`,
      },
      {
        heading: { zh: '2. 精确位宽常量与总线操作', en: '2. Sized Literals & Bus Operations' },
        body: {
          zh: '硬件里每一根线都有明确位宽。Verilog 用 `位宽\'进制数值` 表达常量，并支持零成本的**切片** `[高位:低位]` 和**拼接** `{高位, 低位}`。',
          en: 'Every hardware bus has an exact width. Write constants as `<width>\'<base><value>`, slice ranges with `[msb:lsb]`, and join wires with `{upper, lower}`.',
        },
        table: {
          headers: { zh: ['写法', '含义', '等价示例'], en: ['Syntax', 'Meaning', 'Example'] },
          rows: [
            { zh: ['`1\'b1` / `1\'b0`', '1 位二进制高/低电平', '`1` / `0`'], en: ['`1\'b1` / `1\'b0`', '1-bit logic high / low', '`1` / `0`'] },
            { zh: ['`4\'b1010`', '4 位二进制数', '十进制 10 / `4\'hA`'], en: ['`4\'b1010`', '4-bit binary literal', 'decimal 10 / `4\'hA`'] },
            { zh: ['`8\'hA5`', '8 位十六进制数', '`8\'b1010_0101`'], en: ['`8\'hA5`', '8-bit hex literal', '`8\'b1010_0101`'] },
            { zh: ['`bus[7:4]`', '取出高 4 位子总线', '不消耗任何逻辑门'], en: ['`bus[7:4]`', 'Slice upper 4 bits', 'Zero gates — pure wiring'] },
            { zh: ['`{lo, hi}`', '将两段总线拼成宽总线', '左边在高位，右边在低位'], en: ['`{lo, hi}`', 'Concatenate buses', 'Left is MSB, right is LSB'] },
          ],
        },
      },
      {
        heading: { zh: '3. wire 还是 reg？', en: '3. When to Use wire vs. reg' },
        body: {
          zh: '新手最容易混淆的规则其实非常简单：用 **`assign`** 驱动或连接子模块输出时用 `wire`；在 **`always`** 块里被赋值的信号声明为 `reg`（即使它描述的是组合逻辑 `always @(*)`）。',
          en: 'A simple rule of thumb: signals driven by **`assign`** or module outputs are `wire`; signals assigned inside an **`always`** block are declared `reg` (even in combinational `always @(*)` blocks).',
        },
        tip: {
          zh: '接下来的第一章共 9 关，将带你从最简单的 `assign` 直连、常量、切片拼接一路写到 `nand_gate` 实例化与 `always @(*) case`。',
          en: 'Chapter I walks through 9 bite-sized labs: `assign`, literals, slicing/concatenation, `nand_gate` instantiation, and `always @(*) case`.',
        },
      },
    ],
  },

  lesson_binary_arith: {
    id: 'lesson_binary_arith',
    number: 'G2',
    chapter: 'ch2',
    kind: 'lesson',
    mode: 'guide',
    readMins: 2,
    diagramType: 'binary_arith',
    title: { zh: '导学：二进制算术与进位链', en: 'Guide: Binary Arithmetic & Carry Chains' },
    subtitle: { zh: '半加器 → 全加器 → 8 位 ALU', en: 'Half Adder → Full Adder → 8-bit ALU' },
    intro: {
      zh: '有了异或门 (`^`) 与与门 (`&`)，高低电平就能学会算数了。这一章我们将把 1 位加法器首尾串联，最终组合成完整的 8 位算术逻辑单元 (ALU)。',
      en: 'With XOR (`^`) and AND (`&`), voltage levels can add numbers. In this chapter you will chain 1-bit adders into an 8-bit byte adder and a multi-operation ALU.',
    },
    sections: [
      {
        heading: { zh: '1. 从 1 位相加到行波进位', en: '1. From 1-Bit Sum to Ripple Carry' },
        body: {
          zh: '两位相加时，`sum = a ^ b`，只有 `1 + 1` 会产生进位 `carry = a & b`（半加器）。接入来自低位的进位 `cin` 后，就成为可以无限串联的**全加器**。把 8 颗全加器串成一条进位链，就能计算两个字节之和。',
          en: 'Adding two bits gives `sum = a ^ b` and `carry = a & b` (Half Adder). Accepting a carry-in `cin` produces a **Full Adder**. Chaining 8 full adders forms an 8-bit ripple-carry adder.',
        },
      },
      {
        heading: { zh: '2. 为什么 8 位加法要零扩展到 9 位？', en: '2. Why Zero-Extend 8-Bit Addition to 9 Bits?' },
        body: {
          zh: '如果直接写 `a + b`（两者都是 8 位），Verilog 会把结果截断为 8 位，最高位进位 `cout` 会丢失。先拼一个高位 `1\'b0` 扩展成 9 位，就能同时拿到 `sum = total[7:0]` 和 `cout = total[8]`。',
          en: 'Adding two 8-bit values directly truncates the carry bit. Prefixing `1\'b0` widens the sum to 9 bits so `total[7:0]` is `sum` and `total[8]` is `cout`.',
        },
        code: `wire [8:0] total = {1'b0, a} + {1'b0, b} + {8'd0, cin};
assign sum  = total[7:0];
assign cout = total[8];`,
      },
      {
        heading: { zh: '3. ALU 如何复用一条数据通路', en: '3. How an ALU Shares One Datapath' },
        body: {
          zh: 'ALU 接收两个操作数 `a`、`b` 与一个操作码 `op`，内部用 `case (op)` 选择加减、逻辑与/或/异或或移位结果，并顺带检测结果是否为 0（`zero = (y == 8\'h00)`）供后续条件跳转使用。',
          en: 'An ALU takes `a`, `b`, and `op`, selects the operation via `case (op)`, and drives a `zero` flag (`y == 8\'h00`) for conditional branching.',
        },
      },
    ],
  },

  lesson_clock_seq: {
    id: 'lesson_clock_seq',
    number: 'G3',
    chapter: 'ch3',
    kind: 'lesson',
    mode: 'guide',
    readMins: 2,
    diagramType: 'clock_seq',
    title: { zh: '导学：时钟、边沿与状态记忆', en: 'Guide: Clocks, Edges & State Memory' },
    subtitle: { zh: '时序逻辑 · posedge clk · = 与 <=', en: 'Sequential Logic · posedge · = vs <=' },
    intro: {
      zh: '前两章的所有电路都是**组合逻辑**——没有记忆，输入一撤回输出就消失。计算机之所以能一步步执行程序，全靠**时钟节拍 (`clk`)** 和**触发器**把中间状态锁存下来。',
      en: 'Everything so far was **combinational logic** — stateless and instantaneous. Computers step through programs by latching state on **clock edges (`clk`)** using flip-flops.',
    },
    sections: [
      {
        heading: { zh: '1. 只在上升沿那一瞬更新', en: '1. Capture Only on the Rising Edge' },
        body: {
          zh: '写下 `always @(posedge clk)` 后，电路只在 `clk` 从 `0` 跳变为 `1` 的瞬间采样输入并更新寄存器；其余时间无论输入怎么抖动，输出 `q` 都纹丝不动。',
          en: 'An `always @(posedge clk)` block samples inputs only at the exact 0→1 clock transition; between edges, `q` holds its stored value.',
        },
        code: `always @(posedge clk) begin
  if (rst)      q <= 8'h00; // synchronous reset
  else if (en)  q <= d;     // load when enabled
  // else: omit assignment to hold previous value
end`,
      },
      {
        heading: { zh: '2. 黄金法则：组合用 =，时序用 <=', en: '2. Golden Rule: = for Comb, <= for Seq' },
        body: {
          zh: '**阻塞赋值 `=`** 按代码顺序立即生效，适合组合逻辑；**非阻塞赋值 `<=`** 先计算所有右侧表达式，再在时钟沿结束时**同时提交**。例如交换两个寄存器 `a <= b; b <= a;` 用 `<=` 才能正确互换，用 `=` 会把两个寄存器覆盖成同一个值。',
          en: '**Blocking `=`** updates immediately (use in `always @(*)`). **Non-blocking `<=`** evaluates all right-hand sides first and commits them **simultaneously** on the clock edge — so `a <= b; b <= a;` swaps cleanly.',
        },
        table: {
          headers: { zh: ['类型', '敏感列表', '赋值符号', '典型器件'], en: ['Kind', 'Sensitivity', 'Operator', 'Hardware'] },
          rows: [
            { zh: ['组合逻辑', '`always @(*)`', '`=`（阻塞）', 'MUX、ALU、译码器'], en: ['Combinational', '`always @(*)`', '`=` (blocking)', 'MUX, ALU, Decoder'] },
            { zh: ['时序逻辑', '`always @(posedge clk)`', '`<=`（非阻塞）', 'D 触发器、寄存器、PC'], en: ['Sequential', '`always @(posedge clk)`', '`<=` (non-blocking)', 'DFF, Register, PC'] },
          ],
        },
      },
    ],
  },

  lesson_cpu_arch: {
    id: 'lesson_cpu_arch',
    number: 'G4',
    chapter: 'ch4',
    kind: 'lesson',
    mode: 'guide',
    readMins: 2,
    diagramType: 'cpu_arch',
    title: { zh: '导学：指令周期与 6502 架构', en: 'Guide: Fetch-Decode-Execute & 6502 Core' },
    subtitle: { zh: '控制信号 · 状态标志 N/Z/C/V', en: 'Control Wires · N/Z/C/V Flags' },
    intro: {
      zh: '把前几章的 ALU、寄存器和程序计数器拼到一起，还差最后两位“指挥官”：**指令译码器**与**状态标志机**。它们共同驱动复古 8 位 6502 风格处理器的心跳循环。',
      en: 'To unite your ALU, registers, and Program Counter into a CPU, you need two coordinators: an **Opcode Decoder** and a **Status Flag Unit**.',
    },
    sections: [
      {
        heading: { zh: '1. 取指 → 译码 → 执行', en: '1. Fetch → Decode → Execute' },
        body: {
          zh: '每个指令周期里，CPU 按 `PC` 地址从内存取出一个 8 位操作码（如 `0xA9` 代表 `LDA #imm`，`0x69` 代表 `ADC #imm`），**译码器**把它翻译成 `reg_write`、`alu_en`、`mem_write`、`jump` 等开关信号，精准控制数据流向。',
          en: 'Each cycle fetches an 8-bit opcode at `PC` (e.g. `0xA9` for `LDA`, `0x69` for `ADC`). The **decoder** translates that byte into enable wires (`reg_write`, `alu_en`, `mem_write`, `jump`).',
        },
      },
      {
        heading: { zh: '2. 四大状态标志 N / Z / C / V', en: '2. The Four Core Flags: N, Z, C, V' },
        body: {
          zh: '6502 通过状态寄存器 `P` 记录最近一次运算的特征，分支指令（如 `BNE`、`BEQ`、`BCS`）直接读取这些标志决定是否跳转：',
          en: 'The 6502 status register `P` records key properties of the latest result so branch instructions (`BNE`, `BEQ`, `BCS`) know whether to jump:',
        },
        table: {
          headers: { zh: ['标志', '全称', '置 1 条件'], en: ['Flag', 'Name', 'Set When'] },
          rows: [
            { zh: ['`N`', 'Negative 负标志', '结果最高位 `res[7] == 1`'], en: ['`N`', 'Negative', 'Sign bit `res[7] == 1`'] },
            { zh: ['`Z`', 'Zero 零标志', '8 位结果 `res == 8\'h00`'], en: ['`Z`', 'Zero', '8-bit result `res == 8\'h00`'] },
            { zh: ['`C`', 'Carry 进位标志', '无符号和超出 255 (`sum9[8] == 1`)'], en: ['`C`', 'Carry', 'Unsigned sum > 255 (`sum9[8] == 1`)'] },
            { zh: ['`V`', 'Overflow 溢出标志', '同号补码相加结果变号'], en: ['`V`', 'Overflow', 'Same-sign operands flip result sign'] },
          ],
        },
      },
    ],
  },

  lesson_memmap_vram: {
    id: 'lesson_memmap_vram',
    number: 'G5',
    chapter: 'ch5',
    kind: 'lesson',
    mode: 'guide',
    readMins: 2,
    diagramType: 'memmap_vram',
    title: { zh: '导学：内存映射与像素显存', en: 'Guide: Memory-Mapped I/O & Pixel VRAM' },
    subtitle: { zh: '64 KB 地址空间 · 0x0200 像素矩阵', en: '64 KB Address Space · 0x0200 VRAM' },
    intro: {
      zh: 'CPU 本身并不知道“屏幕”或“随机数”是什么——它只会向 16 位地址总线读写字节。通过**内存映射 I/O (MMIO)**，把特定地址区间连到显示硬件上，一条普通的 `STA` 存储指令就能直接点亮像素！',
      en: 'A CPU does not know what a screen is — it only reads and writes bytes on a 16-bit address bus. With **Memory-Mapped I/O (MMIO)**, writing to `0x0200–0x02FF` with an ordinary `STA` instruction lights up pixels directly.',
    },
    sections: [
      {
        heading: { zh: '1. 门炉 8 位机内存映射表', en: '1. GateForge 8-Bit Memory Map' },
        body: {
          zh: '我们在最后一关内置了一颗兼容 6502 指令集的 8 位 CPU，它的 64 KB 地址空间按经典复古机风格划分为 5 个功能区：',
          en: 'The final workbench runs an original 6502-compatible CPU whose 64 KB address space is divided into 5 clean regions:',
        },
        table: {
          headers: { zh: ['地址区间', '用途', '说明'], en: ['Address Range', 'Region', 'Purpose'] },
          rows: [
            { zh: ['`0x0000 – 0x00FD`', '零页 RAM', '高速临时变量区'], en: ['`0x0000 – 0x00FD`', 'Zero-Page RAM', 'Fast scratchpad variables'] },
            { zh: ['`0x00FE`', '硬件 RNG', '每次读取返回 0~255 伪随机字节'], en: ['`0x00FE`', 'Hardware RNG', 'Returns a pseudo-random byte on read'] },
            { zh: ['`0x0100 – 0x01FF`', '硬件栈', '`JSR` / `RTS` 子程序返回地址'], en: ['`0x0100 – 0x01FF`', 'Hardware Stack', '`JSR` / `RTS` return addresses'] },
            { zh: ['`0x0200 – 0x02FF`', '16×16 显存 VRAM', '256 字节对应 256 个像素（低 4 位为 16 色）'], en: ['`0x0200 – 0x02FF`', '16×16 VRAM', '256 bytes = 256 pixels (low 4 bits = color)'] },
            { zh: ['`0x0600 – 0xFFFF`', '程序 ROM', '汇编编译后的机器码存放区'], en: ['`0x0600 – 0xFFFF`', 'Program ROM', 'Assembled machine code starts at `$0600`'] },
          ],
        },
      },
      {
        heading: { zh: '2. 用 4 行汇编点亮像素', en: '2. Lighting Pixels in 4 Instructions' },
        body: {
          zh: '下面这几行 6502 汇编会把颜色 `7`（琥珀黄）循环写入显存 `0x0200 + X`，你可以立刻在下一关的像素画布工作台里亲自修改并单步运行！',
          en: 'These four instructions fill VRAM (`0x0200 + X`) with color `7` (amber). Jump into the final workbench next to edit and step through it live!',
        },
        code: `  LDA #$07       ; load amber color into A
  LDX #$00       ; pixel index X = 0
loop:
  STA $0200,X    ; write pixel at VRAM[X]
  INX            ; X = X + 1
  BNE loop       ; repeat until X wraps to 0`,
      },
    ],
  },
};
