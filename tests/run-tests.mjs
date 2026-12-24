// Automated regression runner for all Verilog levels and 6502 pixel demos.
import { LEVELS } from '../src/curriculum/levels.js';
import { compileDesign, verifyModuleInterface } from '../src/sim/verilog.js';
import { Cpu6502, PIXEL_DEMOS, assemble6502 } from '../src/sim/cpu6502.js';
import { pick, setLang } from '../src/i18n.js';

setLang('en');
let failed = 0;

console.log('=== GateForge · Verilog Level Regression Tests ===');
for (const level of LEVELS) {
  if (level.kind !== 'verilog') continue;
  try {
    const sim = compileDesign(level.solution, { topModule: level.moduleName });
    const iface = verifyModuleInterface(sim, level.moduleName, level.ports);
    if (!iface.ok) {
      throw new Error(`Interface check failed: ${iface.error}`);
    }
    sim.reset();
    for (const tc of level.tests) {
      const actual =
        level.mode === 'seq' ? sim.tick(level.clkName, tc.inputs) : sim.evalComb(tc.inputs);
      for (const [k, exp] of Object.entries(tc.expected)) {
        if (actual[k] !== exp) {
          throw new Error(`Case "${pick(tc.label)}" failed: ${k} expected ${exp}, got ${actual[k]}`);
        }
      }
    }
    console.log(`  [PASS] ${level.number} ${pick(level.title)} (${level.moduleName}) — ${level.tests.length} cases`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${level.number} ${pick(level.title)}: ${err.message}`);
  }
}

console.log('\n=== GateForge · 6502-Compatible Pixel Demo Tests ===');
for (const demo of PIXEL_DEMOS) {
  try {
    const bytes = assemble6502(demo.asm, 0x0600);
    const cpu = new Cpu6502();
    cpu.loadProgram(bytes, 0x0600);
    for (let i = 0; i < 600; i++) {
      if (!cpu.step()) break;
    }
    let lit = 0;
    for (let addr = 0x0200; addr <= 0x02ff; addr++) {
      if (cpu.mem[addr] !== 0) lit++;
    }
    if (lit === 0) {
      throw new Error('VRAM remained empty after 600 steps');
    }
    console.log(`  [PASS] ${pick(demo.title)} — ${bytes.length} bytes, ${lit} lit pixels`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${pick(demo.title)}: ${err.message}`);
  }
}

console.log('\n=== GateForge · Cross-Level Chip Reuse Test ===');
try {
  const halfAdder = LEVELS.find((l) => l.id === 'half_adder');
  const orGate = LEVELS.find((l) => l.id === 'or_gate');
  const fullAdder = LEVELS.find((l) => l.id === 'full_adder');
  const hierarchicalFullAdder = `
module full_adder (
  input  wire a,
  input  wire b,
  input  wire cin,
  output wire sum,
  output wire cout
);
  wire s1, c1, c2;
  half_adder u_ha1 (.a(a),  .b(b),   .sum(s1),  .carry(c1));
  half_adder u_ha2 (.a(s1), .b(cin), .sum(sum), .carry(c2));
  or_gate    u_or  (.a(c1), .b(c2),  .y(cout));
endmodule
`;
  const sim = compileDesign(hierarchicalFullAdder, {
    topModule: 'full_adder',
    librarySource: `${halfAdder.solution}\n${orGate.solution}`,
  });
  for (const tc of fullAdder.tests) {
    const actual = sim.evalComb(tc.inputs);
    if (actual.sum !== tc.expected.sum || actual.cout !== tc.expected.cout) {
      throw new Error(`Hierarchical full_adder mismatch on ${pick(tc.label)}`);
    }
  }
  console.log('  [PASS] full_adder composed from 2x half_adder + 1x or_gate — 8 cases');
} catch (err) {
  failed++;
  console.error(`  [FAIL] Cross-level chip reuse: ${err.message}`);
}

if (failed > 0) {
  console.error(`\nTests failed: ${failed} failure(s)`);
  process.exit(1);
}
console.log('\nAll tests passed!');
