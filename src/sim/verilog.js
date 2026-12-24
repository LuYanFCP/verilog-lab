/**
 * GateForge — Pure-browser lightweight Verilog subset compiler and simulator.
 *
 * Supported features:
 * - ANSI and non-ANSI module port declarations
 * - wire / reg / parameter / localparam with vector ranges [msb:lsb] (1..32 bits)
 * - Continuous assignments (assign)
 * - Combinational always @(*) / always @* and sequential always @(posedge clk [or posedge/negedge rst])
 * - if / else if / else, begin ... end, case ... default ... endcase
 * - Blocking (=) and non-blocking (<=, sampled before commit) assignments
 * - Operators: ~ & | ^ ~^ ^~ ! && || + - * / % == != === !== < <= > >= << >> ?: {a,b} {n{a}} a[i] a[m:l]
 * - Submodule instantiation (named and positional ports) with built-in primitive library
 */

import { getLang } from '../i18n.js';

function msg(zh, en) {
  return getLang() === 'en' ? en : zh;
}

// ── Lexer ─────────────────────────────────────────────────────────────────────

const KEYWORDS = new Set([
  'module', 'endmodule',
  'input', 'output', 'inout',
  'wire', 'reg', 'logic',
  'parameter', 'localparam',
  'assign', 'always', 'posedge', 'negedge', 'or',
  'begin', 'end',
  'if', 'else',
  'case', 'endcase', 'default',
  'nand', 'nor', 'and', 'xor', 'xnor', 'not', 'buf',
]);

const MULTI_OPS = [
  '===', '!==',
  '==', '!=', '<=', '>=', '<<', '>>',
  '&&', '||', '~&', '~|', '~^', '^~',
];

function tokenize(source) {
  const tokens = [];
  let i = 0;
  let line = 1;
  let col = 1;

  const advance = (n = 1) => {
    for (let k = 0; k < n; k++) {
      if (source[i] === '\n') {
        line++;
        col = 1;
      } else {
        col++;
      }
      i++;
    }
  };

  while (i < source.length) {
    const ch = source[i];

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      advance();
      continue;
    }

    // Single-line comment
    if (ch === '/' && source[i + 1] === '/') {
      while (i < source.length && source[i] !== '\n') advance();
      continue;
    }

    // Block comment
    if (ch === '/' && source[i + 1] === '*') {
      const startLine = line;
      advance(2);
      let closed = false;
      while (i < source.length) {
        if (source[i] === '*' && source[i + 1] === '/') {
          advance(2);
          closed = true;
          break;
        }
        advance();
      }
      if (!closed) {
        throw new VerilogError(
          msg('未闭合的块注释 /* ... */', 'Unclosed block comment /* ... */'),
          startLine,
          col
        );
      }
      continue;
    }

    const startLine = line;
    const startCol = col;

    // Verilog sized/based literals: e.g. 8'hFF, 1'b0, 4'd10, 'b101
    if (/[0-9]/.test(ch) || (ch === "'" && /[bBoOdDhH]/.test(source[i + 1] || ''))) {
      let numStr = '';
      if (/[0-9]/.test(ch)) {
        while (i < source.length && /[0-9_]/.test(source[i])) {
          numStr += source[i];
          advance();
        }
      }
      if (source[i] === "'") {
        advance(); // consume '
        let baseChar = source[i];
        if (baseChar === 's' || baseChar === 'S') {
          advance();
          baseChar = source[i];
        }
        if (!baseChar || !/[bBoOdDhH]/.test(baseChar)) {
          throw new VerilogError(
            msg(`无效的字面量进制标记 '${baseChar || ''}`, `Invalid literal radix specifier '${baseChar || ''}`),
            startLine,
            startCol
          );
        }
        advance();
        let digits = '';
        while (i < source.length && /[0-9a-fA-F_xXzZ]/.test(source[i])) {
          digits += source[i];
          advance();
        }
        const width = numStr ? parseInt(numStr.replace(/_/g, ''), 10) : 32;
        const cleanDigits = digits.replace(/_/g, '').replace(/[xXzZ]/g, '0');
        let radix = 10;
        if (baseChar === 'b' || baseChar === 'B') radix = 2;
        else if (baseChar === 'o' || baseChar === 'O') radix = 8;
        else if (baseChar === 'h' || baseChar === 'H') radix = 16;
        const rawVal = cleanDigits ? parseInt(cleanDigits, radix) : 0;
        const val = maskValue(rawVal, width);
        tokens.push({ type: 'NUMBER', value: val, width, line: startLine, col: startCol });
        continue;
      } else {
        const val = parseInt(numStr.replace(/_/g, ''), 10) >>> 0;
        tokens.push({ type: 'NUMBER', value: val, width: 32, line: startLine, col: startCol });
        continue;
      }
    }

    // Identifiers and keywords
    if (/[a-zA-Z_]/.test(ch)) {
      let id = '';
      while (i < source.length && /[a-zA-Z0-9_$]/.test(source[i])) {
        id += source[i];
        advance();
      }
      tokens.push({
        type: KEYWORDS.has(id) ? 'KW' : 'ID',
        value: id,
        line: startLine,
        col: startCol,
      });
      continue;
    }

    // Multi-character operators
    let matchedOp = null;
    for (const op of MULTI_OPS) {
      if (source.startsWith(op, i)) {
        matchedOp = op;
        break;
      }
    }
    if (matchedOp) {
      advance(matchedOp.length);
      tokens.push({ type: 'OP', value: matchedOp, line: startLine, col: startCol });
      continue;
    }

    // Single-character punctuation / operators
    if ('~&|^!+-*/%<>=?:,;()[]{}.@#'.includes(ch)) {
      advance();
      tokens.push({ type: 'OP', value: ch, line: startLine, col: startCol });
      continue;
    }

    throw new VerilogError(
      msg(`无法识别的字符 '${ch}'`, `Unrecognized character '${ch}'`),
      startLine,
      startCol
    );
  }

  tokens.push({ type: 'EOF', value: '', line, col });
  return tokens;
}

export class VerilogError extends Error {
  constructor(message, line = 1, col = 1) {
    const prefix = line ? msg(`第 ${line} 行：`, `Line ${line}: `) : '';
    super(`${prefix}${message}`);
    this.name = 'VerilogError';
    this.line = line;
    this.col = col;
    this.rawMessage = message;
  }
}

export function maskValue(val, width) {
  if (width >= 32) return val >>> 0;
  if (width <= 0) return 0;
  const mask = ((1 << width) - 1) >>> 0;
  return (val >>> 0) & mask;
}

// ── Recursive-Descent Parser ──────────────────────────────────────────────────

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek(offset = 0) {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  is(type, value) {
    const t = this.peek();
    if (t.type !== type) return false;
    if (value !== undefined && t.value !== value) return false;
    return true;
  }

  eat(type, value) {
    const t = this.peek();
    if (t.type !== type || (value !== undefined && t.value !== value)) {
      const expected = value !== undefined ? `'${value}'` : type;
      const got = t.value || msg('文件结尾', 'EOF');
      throw new VerilogError(
        msg(`期望 ${expected}，但遇到了 '${got}'`, `Expected ${expected}, got '${got}'`),
        t.line,
        t.col
      );
    }
    this.pos++;
    return t;
  }

  match(type, value) {
    if (this.is(type, value)) {
      return this.tokens[this.pos++];
    }
    return null;
  }

  parseAllModules() {
    const modules = [];
    while (!this.is('EOF')) {
      modules.push(this.parseModule());
    }
    return modules;
  }

  parseModule() {
    const modTok = this.eat('KW', 'module');
    const nameTok = this.eat('ID');
    const params = [];
    const ports = [];
    const items = [];
    const portMap = new Map();
    let isAnsi = false;

    // Optional parameter list: #(parameter WIDTH = 8)
    if (this.match('OP', '#')) {
      this.eat('OP', '(');
      while (!this.is('OP', ')') && !this.is('EOF')) {
        this.match('KW', 'parameter') || this.match('KW', 'localparam');
        if (this.is('OP', '[')) this.parseRange();
        const pName = this.eat('ID').value;
        this.eat('OP', '=');
        const pExpr = this.parseExpr();
        params.push({ name: pName, expr: pExpr });
        if (!this.match('OP', ',')) break;
      }
      this.eat('OP', ')');
    }

    // Port list
    if (this.match('OP', '(')) {
      if (!this.is('OP', ')')) {
        let lastDir = null;
        let lastKind = 'wire';
        let lastRange = null;

        while (!this.is('OP', ')') && !this.is('EOF')) {
          if (this.is('KW', 'input') || this.is('KW', 'output') || this.is('KW', 'inout')) {
            isAnsi = true;
            lastDir = this.eat('KW').value;
            if (this.is('KW', 'wire') || this.is('KW', 'reg') || this.is('KW', 'logic')) {
              lastKind = this.eat('KW').value === 'reg' ? 'reg' : 'wire';
            } else {
              lastKind = 'wire';
            }
            if (this.is('OP', '[')) {
              lastRange = this.parseRange();
            } else {
              lastRange = null;
            }
            const pName = this.eat('ID').value;
            const port = { name: pName, dir: lastDir, kind: lastKind, range: lastRange, line: this.peek(-1).line };
            ports.push(port);
            portMap.set(pName, port);
          } else if (isAnsi && this.is('ID')) {
            // ANSI continuation: input a, b
            const pName = this.eat('ID').value;
            const port = { name: pName, dir: lastDir, kind: lastKind, range: lastRange, line: this.peek(-1).line };
            ports.push(port);
            portMap.set(pName, port);
          } else {
            // Non-ANSI port list: module foo(a, b, y);
            const pName = this.eat('ID').value;
            const port = { name: pName, dir: null, kind: 'wire', range: null, line: this.peek(-1).line };
            ports.push(port);
            portMap.set(pName, port);
          }
          if (!this.match('OP', ',')) break;
        }
      }
      this.eat('OP', ')');
    }

    this.eat('OP', ';');

    // Module body items
    while (!this.is('KW', 'endmodule') && !this.is('EOF')) {
      items.push(...this.parseModuleItem(portMap));
    }

    this.eat('KW', 'endmodule');

    return {
      name: nameTok.value,
      line: modTok.line,
      params,
      ports,
      items,
    };
  }

  parseRange() {
    this.eat('OP', '[');
    const msb = this.parseExpr();
    this.eat('OP', ':');
    const lsb = this.parseExpr();
    this.eat('OP', ']');
    return { msb, lsb };
  }

  parseModuleItem(portMap) {
    const t = this.peek();

    // Non-ANSI port direction declarations
    if (this.is('KW', 'input') || this.is('KW', 'output') || this.is('KW', 'inout')) {
      const dir = this.eat('KW').value;
      let kind = 'wire';
      if (this.is('KW', 'wire') || this.is('KW', 'reg') || this.is('KW', 'logic')) {
        kind = this.eat('KW').value === 'reg' ? 'reg' : 'wire';
      }
      const range = this.is('OP', '[') ? this.parseRange() : null;
      const decls = [];
      do {
        const name = this.eat('ID').value;
        if (portMap.has(name)) {
          const p = portMap.get(name);
          p.dir = dir;
          p.kind = kind;
          if (range) p.range = range;
        } else {
          decls.push({ type: 'DECL', kind, name, range, line: t.line });
        }
      } while (this.match('OP', ','));
      this.eat('OP', ';');
      return decls;
    }

    // Internal wire / reg declarations
    if (this.is('KW', 'wire') || this.is('KW', 'reg') || this.is('KW', 'logic')) {
      const rawKind = this.eat('KW').value;
      const kind = rawKind === 'reg' ? 'reg' : 'wire';
      const range = this.is('OP', '[') ? this.parseRange() : null;
      const items = [];
      do {
        const name = this.eat('ID').value;
        let initExpr = null;
        if (this.match('OP', '=')) {
          initExpr = this.parseExpr();
        }
        items.push({ type: 'DECL', kind, name, range, initExpr, line: t.line });
      } while (this.match('OP', ','));
      this.eat('OP', ';');
      return items;
    }

    // parameter / localparam declarations
    if (this.is('KW', 'parameter') || this.is('KW', 'localparam')) {
      this.eat('KW');
      if (this.is('OP', '[')) this.parseRange();
      const items = [];
      do {
        const name = this.eat('ID').value;
        this.eat('OP', '=');
        const expr = this.parseExpr();
        items.push({ type: 'PARAM', name, expr, line: t.line });
      } while (this.match('OP', ','));
      this.eat('OP', ';');
      return items;
    }

    // Continuous assignment
    if (this.match('KW', 'assign')) {
      const lhs = this.parseLValue();
      this.eat('OP', '=');
      const rhs = this.parseExpr();
      this.eat('OP', ';');
      return [{ type: 'ASSIGN', lhs, rhs, line: t.line }];
    }

    // Procedural always block
    if (this.match('KW', 'always')) {
      const sensitivity = this.parseSensitivity();
      const body = this.parseStmt();
      return [{ type: 'ALWAYS', sensitivity, body, line: t.line }];
    }

    // Built-in Verilog gate primitives: nand u1 (y, a, b); / not u1 (y, a);
    if (
      this.is('KW', 'nand') ||
      this.is('KW', 'nor') ||
      this.is('KW', 'and') ||
      this.is('KW', 'or') ||
      this.is('KW', 'xor') ||
      this.is('KW', 'xnor') ||
      this.is('KW', 'not') ||
      this.is('KW', 'buf')
    ) {
      const gateType = this.eat('KW').value;
      const instName = this.is('ID') ? this.eat('ID').value : `_${gateType}_${t.line}`;
      this.eat('OP', '(');
      const args = [];
      if (!this.is('OP', ')')) {
        do {
          args.push(this.parseExpr());
        } while (this.match('OP', ','));
      }
      this.eat('OP', ')');
      this.eat('OP', ';');
      return [{ type: 'GATE_PRIM', gateType, instName, args, line: t.line }];
    }

    // Submodule instantiation: mod_name inst_name (.a(x), .b(y));
    if (this.is('ID')) {
      const modName = this.eat('ID').value;
      // Optional parameter override block
      if (this.match('OP', '#')) {
        this.eat('OP', '(');
        let depth = 1;
        while (depth > 0 && !this.is('EOF')) {
          if (this.is('OP', '(')) depth++;
          else if (this.is('OP', ')')) depth--;
          this.pos++;
        }
      }
      const instName = this.eat('ID').value;
      this.eat('OP', '(');
      const conns = [];
      if (!this.is('OP', ')')) {
        do {
          if (this.match('OP', '.')) {
            const portName = this.eat('ID').value;
            this.eat('OP', '(');
            const expr = this.is('OP', ')') ? null : this.parseExpr();
            this.eat('OP', ')');
            conns.push({ named: true, port: portName, expr });
          } else {
            const expr = this.parseExpr();
            conns.push({ named: false, expr });
          }
        } while (this.match('OP', ','));
      }
      this.eat('OP', ')');
      this.eat('OP', ';');
      return [{ type: 'INST', modName, instName, conns, line: t.line }];
    }

    throw new VerilogError(
      msg(`无法解析的模块语句 '${t.value}'`, `Unexpected module item '${t.value}'`),
      t.line,
      t.col
    );
  }

  parseSensitivity() {
    if (!this.match('OP', '@')) {
      return { kind: 'comb', edges: [] };
    }
    if (this.match('OP', '*')) {
      return { kind: 'comb', edges: [] };
    }
    this.eat('OP', '(');
    if (this.match('OP', '*')) {
      this.eat('OP', ')');
      return { kind: 'comb', edges: [] };
    }
    const edges = [];
    let hasEdge = false;
    while (!this.is('OP', ')') && !this.is('EOF')) {
      let edge = 'level';
      if (this.match('KW', 'posedge')) {
        edge = 'posedge';
        hasEdge = true;
      } else if (this.match('KW', 'negedge')) {
        edge = 'negedge';
        hasEdge = true;
      }
      const sig = this.eat('ID').value;
      edges.push({ edge, signal: sig });
      if (this.match('KW', 'or') || this.match('OP', ',')) {
        continue;
      }
      break;
    }
    this.eat('OP', ')');
    return { kind: hasEdge ? 'seq' : 'comb', edges };
  }

  parseStmt() {
    const t = this.peek();

    // Empty statement
    if (this.match('OP', ';')) {
      return { type: 'NOOP', line: t.line };
    }

    // begin ... end block
    if (this.match('KW', 'begin')) {
      if (this.match('OP', ':')) this.eat('ID'); // optional block label
      const stmts = [];
      while (!this.is('KW', 'end') && !this.is('EOF')) {
        stmts.push(this.parseStmt());
      }
      this.eat('KW', 'end');
      return { type: 'BLOCK', stmts, line: t.line };
    }

    // if (...) ... else ...
    if (this.match('KW', 'if')) {
      this.eat('OP', '(');
      const cond = this.parseExpr();
      this.eat('OP', ')');
      const thenBranch = this.parseStmt();
      let elseBranch = null;
      if (this.match('KW', 'else')) {
        elseBranch = this.parseStmt();
      }
      return { type: 'IF', cond, thenBranch, elseBranch, line: t.line };
    }

    // case (expr) ... endcase
    if (this.match('KW', 'case')) {
      this.eat('OP', '(');
      const expr = this.parseExpr();
      this.eat('OP', ')');
      const branches = [];
      let defaultBranch = null;
      while (!this.is('KW', 'endcase') && !this.is('EOF')) {
        if (this.match('KW', 'default')) {
          this.match('OP', ':');
          defaultBranch = this.parseStmt();
        } else {
          const patterns = [];
          do {
            patterns.push(this.parseExpr());
          } while (this.match('OP', ','));
          this.eat('OP', ':');
          const body = this.parseStmt();
          branches.push({ patterns, body });
        }
      }
      this.eat('KW', 'endcase');
      return { type: 'CASE', expr, branches, defaultBranch, line: t.line };
    }

    // Procedural assignment: lhs = rhs; or lhs <= rhs;
    const lhs = this.parseLValue();
    let op = '=';
    if (this.match('OP', '<=')) {
      op = '<=';
    } else {
      this.eat('OP', '=');
    }
    const rhs = this.parseExpr();
    this.eat('OP', ';');
    return { type: 'PROC_ASSIGN', op, lhs, rhs, line: t.line };
  }

  parseLValue() {
    if (this.is('OP', '{')) {
      this.eat('OP', '{');
      const parts = [];
      do {
        parts.push(this.parseLValue());
      } while (this.match('OP', ','));
      this.eat('OP', '}');
      return { type: 'CONCAT_LHS', parts };
    }
    const nameTok = this.eat('ID');
    if (this.match('OP', '[')) {
      const idx1 = this.parseExpr();
      if (this.match('OP', ':')) {
        const idx2 = this.parseExpr();
        this.eat('OP', ']');
        return { type: 'SLICE_LHS', name: nameTok.value, msb: idx1, lsb: idx2, line: nameTok.line };
      }
      this.eat('OP', ']');
      return { type: 'BIT_LHS', name: nameTok.value, idx: idx1, line: nameTok.line };
    }
    return { type: 'VAR_LHS', name: nameTok.value, line: nameTok.line };
  }

  parseExpr() {
    return this.parseTernary();
  }

  parseTernary() {
    let expr = this.parseLogicalOr();
    if (this.match('OP', '?')) {
      const thenExpr = this.parseExpr();
      this.eat('OP', ':');
      const elseExpr = this.parseTernary();
      expr = { type: 'TERNARY', cond: expr, thenExpr, elseExpr };
    }
    return expr;
  }

  parseLogicalOr() {
    let left = this.parseLogicalAnd();
    while (this.match('OP', '||')) {
      left = { type: 'BIN', op: '||', left, right: this.parseLogicalAnd() };
    }
    return left;
  }

  parseLogicalAnd() {
    let left = this.parseBitwiseOr();
    while (this.match('OP', '&&')) {
      left = { type: 'BIN', op: '&&', left, right: this.parseBitwiseOr() };
    }
    return left;
  }

  parseBitwiseOr() {
    let left = this.parseBitwiseXor();
    while (this.match('OP', '|')) {
      left = { type: 'BIN', op: '|', left, right: this.parseBitwiseXor() };
    }
    return left;
  }

  parseBitwiseXor() {
    let left = this.parseBitwiseAnd();
    while (this.is('OP', '^') || this.is('OP', '^~') || this.is('OP', '~^')) {
      const op = this.eat('OP').value;
      left = { type: 'BIN', op, left, right: this.parseBitwiseAnd() };
    }
    return left;
  }

  parseBitwiseAnd() {
    let left = this.parseEquality();
    while (this.match('OP', '&')) {
      left = { type: 'BIN', op: '&', left, right: this.parseEquality() };
    }
    return left;
  }

  parseEquality() {
    let left = this.parseRelational();
    while (
      this.is('OP', '==') ||
      this.is('OP', '!=') ||
      this.is('OP', '===') ||
      this.is('OP', '!==')
    ) {
      const op = this.eat('OP').value;
      left = { type: 'BIN', op, left, right: this.parseRelational() };
    }
    return left;
  }

  parseRelational() {
    let left = this.parseShift();
    while (this.is('OP', '<') || this.is('OP', '<=') || this.is('OP', '>') || this.is('OP', '>=')) {
      const op = this.eat('OP').value;
      left = { type: 'BIN', op, left, right: this.parseShift() };
    }
    return left;
  }

  parseShift() {
    let left = this.parseAdd();
    while (this.is('OP', '<<') || this.is('OP', '>>')) {
      const op = this.eat('OP').value;
      left = { type: 'BIN', op, left, right: this.parseAdd() };
    }
    return left;
  }

  parseAdd() {
    let left = this.parseMul();
    while (this.is('OP', '+') || this.is('OP', '-')) {
      const op = this.eat('OP').value;
      left = { type: 'BIN', op, left, right: this.parseMul() };
    }
    return left;
  }

  parseMul() {
    let left = this.parseUnary();
    while (this.is('OP', '*') || this.is('OP', '/') || this.is('OP', '%')) {
      const op = this.eat('OP').value;
      left = { type: 'BIN', op, left, right: this.parseUnary() };
    }
    return left;
  }

  parseUnary() {
    if (
      this.is('OP', '~') ||
      this.is('OP', '!') ||
      this.is('OP', '+') ||
      this.is('OP', '-') ||
      this.is('OP', '&') ||
      this.is('OP', '|') ||
      this.is('OP', '^') ||
      this.is('OP', '~&') ||
      this.is('OP', '~|') ||
      this.is('OP', '~^') ||
      this.is('OP', '^~')
    ) {
      const op = this.eat('OP').value;
      return { type: 'UNARY', op, arg: this.parseUnary() };
    }
    return this.parsePrimary();
  }

  parsePrimary() {
    const t = this.peek();

    if (this.is('NUMBER')) {
      const tok = this.eat('NUMBER');
      return { type: 'NUM', value: tok.value, width: tok.width };
    }

    if (this.match('OP', '(')) {
      const expr = this.parseExpr();
      this.eat('OP', ')');
      return expr;
    }

    // Concatenation {a, b} or replication {4{a}}
    if (this.match('OP', '{')) {
      const first = this.parseExpr();
      if (this.match('OP', '{')) {
        const inner = this.parseExpr();
        this.eat('OP', '}');
        this.eat('OP', '}');
        return { type: 'REPL', count: first, expr: inner };
      }
      const items = [first];
      while (this.match('OP', ',')) {
        items.push(this.parseExpr());
      }
      this.eat('OP', '}');
      return { type: 'CONCAT', items };
    }

    if (this.is('ID')) {
      const name = this.eat('ID').value;
      if (this.match('OP', '[')) {
        const idx1 = this.parseExpr();
        if (this.match('OP', ':')) {
          const idx2 = this.parseExpr();
          this.eat('OP', ']');
          return { type: 'SLICE', name, msb: idx1, lsb: idx2, line: t.line };
        }
        this.eat('OP', ']');
        return { type: 'INDEX', name, idx: idx1, line: t.line };
      }
      return { type: 'VAR', name, line: t.line };
    }

    const got = t.value || msg('文件结尾', 'EOF');
    throw new VerilogError(
      msg(`意外的表达式标记 '${got}'`, `Unexpected expression token '${got}'`),
      t.line,
      t.col
    );
  }
}

// ── Built-in Primitive Module Library ─────────────────────────────────────────

export const BUILTIN_PRIMITIVES_SOURCE = `
module nand_gate (input wire a, input wire b, output wire y);
  assign y = ~(a & b);
endmodule

module nor_gate (input wire a, input wire b, output wire y);
  assign y = ~(a | b);
endmodule
`;

// ── Instance Tree & Execution Engine ──────────────────────────────────────────

export function parseVerilog(source) {
  const tokens = tokenize(source);
  const parser = new Parser(tokens);
  return parser.parseAllModules();
}

export function compileDesign(userSource, { topModule, librarySource = '' } = {}) {
  const userModules = parseVerilog(userSource);
  if (userModules.length === 0) {
    throw new VerilogError(
      msg(
        '未找到任何 module 定义。请检查是否包含 module ... endmodule。',
        'No module definition found. Ensure your code includes module ... endmodule.'
      ),
      1,
      1
    );
  }

  const libModules = [
    ...parseVerilog(BUILTIN_PRIMITIVES_SOURCE),
    ...(librarySource ? parseVerilog(librarySource) : []),
  ];

  const moduleMap = new Map();
  for (const m of libModules) moduleMap.set(m.name, m);
  for (const m of userModules) moduleMap.set(m.name, m);

  let topAst = null;
  if (topModule && moduleMap.has(topModule)) {
    topAst = moduleMap.get(topModule);
  } else {
    topAst = userModules[0];
  }

  const instance = instantiate(topAst, moduleMap, new Set([topAst.name]), 'top');
  return new Simulator(instance, topAst);
}

function evalConst(expr, paramEnv) {
  switch (expr.type) {
    case 'NUM':
      return expr.value;
    case 'VAR':
      if (paramEnv.has(expr.name)) return paramEnv.get(expr.name);
      throw new VerilogError(
        msg(
          `常量表达式中引用了未知参数 '${expr.name}'`,
          `Unknown parameter '${expr.name}' referenced in constant expression`
        ),
        expr.line
      );
    case 'UNARY': {
      const v = evalConst(expr.arg, paramEnv);
      if (expr.op === '-') return (-v) | 0;
      if (expr.op === '+') return v;
      if (expr.op === '~') return ~v;
      if (expr.op === '!') return v ? 0 : 1;
      return v;
    }
    case 'BIN': {
      const l = evalConst(expr.left, paramEnv);
      const r = evalConst(expr.right, paramEnv);
      switch (expr.op) {
        case '+': return l + r;
        case '-': return l - r;
        case '*': return l * r;
        case '/': return r ? Math.trunc(l / r) : 0;
        case '<<': return l << r;
        case '>>': return l >>> r;
        case '&': return l & r;
        case '|': return l | r;
        case '^': return l ^ r;
        default:
          throw new VerilogError(
            msg(
              `常量表达式不支持运算符 '${expr.op}'`,
              `Unsupported operator '${expr.op}' in constant expression`
            )
          );
      }
    }
    default:
      throw new VerilogError(
        msg('位宽或参数必须是编译期常量表达式', 'Bit width or parameter must be a compile-time constant')
      );
  }
}

function instantiate(ast, moduleMap, stack, path) {
  const paramEnv = new Map();
  for (const p of ast.params) {
    paramEnv.set(p.name, evalConst(p.expr, paramEnv));
  }

  const signals = new Map();
  const addSignal = (name, width, dir = 'internal', kind = 'wire') => {
    const safeW = Math.max(1, Math.min(32, width));
    if (!signals.has(name)) {
      signals.set(name, { name, width: safeW, dir, kind, value: 0, prevValue: 0 });
    } else {
      const s = signals.get(name);
      if (dir !== 'internal') s.dir = dir;
      if (kind === 'reg') s.kind = 'reg';
      if (width > 1) s.width = safeW;
    }
  };

  for (const p of ast.ports) {
    const w = p.range
      ? Math.abs(evalConst(p.range.msb, paramEnv) - evalConst(p.range.lsb, paramEnv)) + 1
      : 1;
    addSignal(p.name, w, p.dir || 'internal', p.kind || 'wire');
  }

  const assigns = [];
  const combAlways = [];
  const seqAlways = [];
  const gatePrims = [];
  const children = [];

  for (const item of ast.items) {
    if (item.type === 'PARAM') {
      paramEnv.set(item.name, evalConst(item.expr, paramEnv));
    } else if (item.type === 'DECL') {
      const w = item.range
        ? Math.abs(evalConst(item.range.msb, paramEnv) - evalConst(item.range.lsb, paramEnv)) + 1
        : 1;
      addSignal(item.name, w, 'internal', item.kind);
      if (item.initExpr) {
        if (item.kind === 'wire') {
          // Inline wire initializers behave as continuous assignments.
          assigns.push({
            type: 'ASSIGN',
            lhs: { type: 'VAR_LHS', name: item.name, line: item.line },
            rhs: item.initExpr,
            line: item.line,
          });
        } else {
          signals.get(item.name).value = maskValue(evalConst(item.initExpr, paramEnv), w);
        }
      }
    } else if (item.type === 'ASSIGN') {
      assigns.push(item);
    } else if (item.type === 'ALWAYS') {
      if (item.sensitivity.kind === 'seq') {
        seqAlways.push(item);
      } else {
        combAlways.push(item);
      }
    } else if (item.type === 'GATE_PRIM') {
      gatePrims.push(item);
    } else if (item.type === 'INST') {
      const childAst = moduleMap.get(item.modName);
      if (!childAst) {
        throw new VerilogError(
          msg(`找不到子模块 '${item.modName}'`, `Submodule '${item.modName}' not found`),
          item.line
        );
      }
      if (stack.has(item.modName)) {
        throw new VerilogError(
          msg(`检测到递归实例化循环：${item.modName}`, `Recursive instantiation cycle detected: ${item.modName}`),
          item.line
        );
      }
      const nextStack = new Set(stack);
      nextStack.add(item.modName);
      const childInst = instantiate(childAst, moduleMap, nextStack, `${path}.${item.instName}`);
      const bindings = [];
      item.conns.forEach((conn, idx) => {
        if (conn.named) {
          const port = childAst.ports.find((p) => p.name === conn.port);
          if (!port) {
            throw new VerilogError(
              msg(
                `子模块 '${item.modName}' 不存在端口 '.${conn.port}'`,
                `Submodule '${item.modName}' has no port '.${conn.port}'`
              ),
              item.line
            );
          }
          if (conn.expr) {
            bindings.push({ portName: port.name, dir: port.dir, expr: conn.expr });
          }
        } else {
          const port = childAst.ports[idx];
          if (!port) {
            throw new VerilogError(
              msg(
                `子模块 '${item.modName}' 端口数量超出定义`,
                `Too many positional port connections for submodule '${item.modName}'`
              ),
              item.line
            );
          }
          bindings.push({ portName: port.name, dir: port.dir, expr: conn.expr });
        }
      });
      children.push({ instName: item.instName, modName: item.modName, instance: childInst, bindings });
    }
  }

  return {
    name: ast.name,
    path,
    ports: ast.ports,
    paramEnv,
    signals,
    assigns,
    combAlways,
    seqAlways,
    gatePrims,
    children,
  };
}

function getSignalValue(inst, name) {
  if (inst.signals.has(name)) {
    return inst.signals.get(name);
  }
  if (inst.paramEnv.has(name)) {
    return { value: inst.paramEnv.get(name) >>> 0, width: 32 };
  }
  throw new VerilogError(
    msg(
      `模块 '${inst.name}' 中使用了未声明的信号 '${name}'`,
      `Undeclared signal '${name}' used in module '${inst.name}'`
    )
  );
}

function evalExpr(expr, inst) {
  switch (expr.type) {
    case 'NUM':
      return { value: maskValue(expr.value, expr.width), width: expr.width };
    case 'VAR': {
      const s = getSignalValue(inst, expr.name);
      return { value: maskValue(s.value, s.width), width: s.width };
    }
    case 'INDEX': {
      const s = getSignalValue(inst, expr.name);
      const idx = evalExpr(expr.idx, inst).value;
      return { value: (s.value >>> idx) & 1, width: 1 };
    }
    case 'SLICE': {
      const s = getSignalValue(inst, expr.name);
      const m = evalExpr(expr.msb, inst).value;
      const l = evalExpr(expr.lsb, inst).value;
      const hi = Math.max(m, l);
      const lo = Math.min(m, l);
      const width = hi - lo + 1;
      return { value: maskValue(s.value >>> lo, width), width };
    }
    case 'CONCAT': {
      let acc = 0;
      let totalW = 0;
      for (const item of expr.items) {
        const res = evalExpr(item, inst);
        acc = ((acc << res.width) | res.value) >>> 0;
        totalW += res.width;
      }
      const w = Math.min(32, totalW);
      return { value: maskValue(acc, w), width: w };
    }
    case 'REPL': {
      const count = evalExpr(expr.count, inst).value;
      const inner = evalExpr(expr.expr, inst);
      let acc = 0;
      for (let k = 0; k < count; k++) {
        acc = ((acc << inner.width) | inner.value) >>> 0;
      }
      const w = Math.min(32, count * inner.width);
      return { value: maskValue(acc, w), width: w };
    }
    case 'UNARY': {
      const a = evalExpr(expr.arg, inst);
      switch (expr.op) {
        case '~': return { value: maskValue(~a.value, a.width), width: a.width };
        case '!': return { value: a.value === 0 ? 1 : 0, width: 1 };
        case '+': return a;
        case '-': return { value: maskValue(-a.value, a.width), width: a.width };
        case '&': {
          const allOnes = maskValue(~0, a.width);
          return { value: a.value === allOnes ? 1 : 0, width: 1 };
        }
        case '|': return { value: a.value !== 0 ? 1 : 0, width: 1 };
        case '~&': {
          const allOnes = maskValue(~0, a.width);
          return { value: a.value === allOnes ? 0 : 1, width: 1 };
        }
        case '~|': return { value: a.value !== 0 ? 0 : 1, width: 1 };
        case '^': {
          let x = a.value;
          let p = 0;
          for (let b = 0; b < a.width; b++) {
            p ^= x & 1;
            x >>>= 1;
          }
          return { value: p, width: 1 };
        }
        case '~^':
        case '^~': {
          let x = a.value;
          let p = 0;
          for (let b = 0; b < a.width; b++) {
            p ^= x & 1;
            x >>>= 1;
          }
          return { value: p ^ 1, width: 1 };
        }
        default:
          return a;
      }
    }
    case 'BIN': {
      const l = evalExpr(expr.left, inst);
      const r = evalExpr(expr.right, inst);
      const w = Math.max(l.width, r.width);
      switch (expr.op) {
        case '&': return { value: maskValue(l.value & r.value, w), width: w };
        case '|': return { value: maskValue(l.value | r.value, w), width: w };
        case '^': return { value: maskValue(l.value ^ r.value, w), width: w };
        case '^~':
        case '~^': return { value: maskValue(~(l.value ^ r.value), w), width: w };
        case '&&': return { value: l.value !== 0 && r.value !== 0 ? 1 : 0, width: 1 };
        case '||': return { value: l.value !== 0 || r.value !== 0 ? 1 : 0, width: 1 };
        case '==':
        case '===': return { value: (l.value >>> 0) === (r.value >>> 0) ? 1 : 0, width: 1 };
        case '!=':
        case '!==': return { value: (l.value >>> 0) !== (r.value >>> 0) ? 1 : 0, width: 1 };
        case '<': return { value: (l.value >>> 0) < (r.value >>> 0) ? 1 : 0, width: 1 };
        case '<=': return { value: (l.value >>> 0) <= (r.value >>> 0) ? 1 : 0, width: 1 };
        case '>': return { value: (l.value >>> 0) > (r.value >>> 0) ? 1 : 0, width: 1 };
        case '>=': return { value: (l.value >>> 0) >= (r.value >>> 0) ? 1 : 0, width: 1 };
        case '+': return { value: maskValue(l.value + r.value, w), width: w };
        case '-': return { value: maskValue(l.value - r.value, w), width: w };
        case '*': return { value: maskValue(Math.imul(l.value, r.value), w), width: w };
        case '/': return { value: r.value ? maskValue(Math.floor(l.value / r.value), w) : 0, width: w };
        case '%': return { value: r.value ? maskValue(l.value % r.value, w) : 0, width: w };
        case '<<': return { value: maskValue(l.value << (r.value & 31), l.width), width: l.width };
        case '>>': return { value: maskValue(l.value >>> (r.value & 31), l.width), width: l.width };
        default:
          throw new VerilogError(
            msg(`不支持的二元运算符 '${expr.op}'`, `Unsupported binary operator '${expr.op}'`)
          );
      }
    }
    case 'TERNARY': {
      const c = evalExpr(expr.cond, inst);
      return c.value !== 0 ? evalExpr(expr.thenExpr, inst) : evalExpr(expr.elseExpr, inst);
    }
    default:
      throw new VerilogError(
        msg(`无法求值的表达式类型 '${expr.type}'`, `Cannot evaluate expression type '${expr.type}'`)
      );
  }
}

function getLhsWidth(lhs, inst) {
  if (lhs.type === 'VAR_LHS') return getSignalValue(inst, lhs.name).width;
  if (lhs.type === 'BIT_LHS') return 1;
  if (lhs.type === 'SLICE_LHS') {
    const m = evalExpr(lhs.msb, inst).value;
    const l = evalExpr(lhs.lsb, inst).value;
    return Math.abs(m - l) + 1;
  }
  if (lhs.type === 'CONCAT_LHS') {
    return lhs.parts.reduce((acc, p) => acc + getLhsWidth(p, inst), 0);
  }
  return 1;
}

function applyLhs(lhs, rawValue, inst) {
  let changed = false;
  if (lhs.type === 'VAR_LHS') {
    const sig = inst.signals.get(lhs.name);
    if (!sig) {
      throw new VerilogError(
        msg(`赋值目标 '${lhs.name}' 未声明`, `Assignment target '${lhs.name}' is not declared`),
        lhs.line
      );
    }
    const masked = maskValue(rawValue, sig.width);
    if (sig.value !== masked) {
      sig.value = masked;
      changed = true;
    }
    return changed;
  }
  if (lhs.type === 'BIT_LHS') {
    const sig = inst.signals.get(lhs.name);
    if (!sig) {
      throw new VerilogError(
        msg(`赋值目标 '${lhs.name}' 未声明`, `Assignment target '${lhs.name}' is not declared`),
        lhs.line
      );
    }
    const idx = evalExpr(lhs.idx, inst).value;
    const bit = rawValue & 1;
    const next = maskValue((sig.value & ~(1 << idx)) | (bit << idx), sig.width);
    if (sig.value !== next) {
      sig.value = next;
      changed = true;
    }
    return changed;
  }
  if (lhs.type === 'SLICE_LHS') {
    const sig = inst.signals.get(lhs.name);
    if (!sig) {
      throw new VerilogError(
        msg(`赋值目标 '${lhs.name}' 未声明`, `Assignment target '${lhs.name}' is not declared`),
        lhs.line
      );
    }
    const m = evalExpr(lhs.msb, inst).value;
    const l = evalExpr(lhs.lsb, inst).value;
    const hi = Math.max(m, l);
    const lo = Math.min(m, l);
    const w = hi - lo + 1;
    const sliceMask = maskValue(~0, w) << lo;
    const next = maskValue((sig.value & ~sliceMask) | ((maskValue(rawValue, w) << lo) >>> 0), sig.width);
    if (sig.value !== next) {
      sig.value = next;
      changed = true;
    }
    return changed;
  }
  if (lhs.type === 'CONCAT_LHS') {
    let shift = 0;
    for (let i = lhs.parts.length - 1; i >= 0; i--) {
      const part = lhs.parts[i];
      const w = getLhsWidth(part, inst);
      const sliceVal = maskValue(rawValue >>> shift, w);
      if (applyLhs(part, sliceVal, inst)) changed = true;
      shift += w;
    }
    return changed;
  }
  return false;
}

function evalExprToLhs(expr, val, inst) {
  if (expr.type === 'VAR') {
    return applyLhs({ type: 'VAR_LHS', name: expr.name, line: expr.line }, val, inst);
  }
  if (expr.type === 'INDEX') {
    return applyLhs({ type: 'BIT_LHS', name: expr.name, idx: expr.idx, line: expr.line }, val, inst);
  }
  if (expr.type === 'SLICE') {
    return applyLhs({ type: 'SLICE_LHS', name: expr.name, msb: expr.msb, lsb: expr.lsb, line: expr.line }, val, inst);
  }
  return false;
}

function execStmt(stmt, inst, pendingNBA) {
  let changed = false;
  switch (stmt.type) {
    case 'NOOP':
      return false;
    case 'BLOCK':
      for (const s of stmt.stmts) {
        if (execStmt(s, inst, pendingNBA)) changed = true;
      }
      return changed;
    case 'IF': {
      const condVal = evalExpr(stmt.cond, inst).value;
      if (condVal !== 0) {
        return execStmt(stmt.thenBranch, inst, pendingNBA);
      } else if (stmt.elseBranch) {
        return execStmt(stmt.elseBranch, inst, pendingNBA);
      }
      return false;
    }
    case 'CASE': {
      const target = evalExpr(stmt.expr, inst).value >>> 0;
      for (const br of stmt.branches) {
        for (const pat of br.patterns) {
          if ((evalExpr(pat, inst).value >>> 0) === target) {
            return execStmt(br.body, inst, pendingNBA);
          }
        }
      }
      if (stmt.defaultBranch) {
        return execStmt(stmt.defaultBranch, inst, pendingNBA);
      }
      return false;
    }
    case 'PROC_ASSIGN': {
      const rhsVal = evalExpr(stmt.rhs, inst).value;
      if (stmt.op === '<=' && pendingNBA) {
        pendingNBA.push({ inst, lhs: stmt.lhs, value: rhsVal });
        return false;
      }
      return applyLhs(stmt.lhs, rhsVal, inst);
    }
    default:
      return false;
  }
}

function settleComb(inst) {
  let changed = false;

  // 1. Continuous assignments
  for (const a of inst.assigns) {
    const val = evalExpr(a.rhs, inst).value;
    if (applyLhs(a.lhs, val, inst)) changed = true;
  }

  // 2. Built-in gate primitives
  for (const g of inst.gatePrims) {
    if (g.args.length < 2) continue;
    const outExpr = g.args[0];
    const inVals = g.args.slice(1).map((e) => evalExpr(e, inst).value & 1);
    let res = 0;
    if (g.gateType === 'not') res = inVals[0] ^ 1;
    else if (g.gateType === 'buf') res = inVals[0];
    else if (g.gateType === 'and') res = inVals.every((v) => v === 1) ? 1 : 0;
    else if (g.gateType === 'nand') res = inVals.every((v) => v === 1) ? 0 : 1;
    else if (g.gateType === 'or') res = inVals.some((v) => v === 1) ? 1 : 0;
    else if (g.gateType === 'nor') res = inVals.some((v) => v === 1) ? 0 : 1;
    else if (g.gateType === 'xor') res = inVals.reduce((a, b) => a ^ b, 0);
    else if (g.gateType === 'xnor') res = inVals.reduce((a, b) => a ^ b, 0) ^ 1;
    if (evalExprToLhs(outExpr, res, inst)) changed = true;
  }

  // 3. Combinational always blocks (check net change across the whole block)
  for (const blk of inst.combAlways) {
    const before = new Map();
    for (const [k, s] of inst.signals.entries()) before.set(k, s.value);
    execStmt(blk.body, inst, null);
    for (const [k, s] of inst.signals.entries()) {
      if (before.get(k) !== s.value) {
        changed = true;
        break;
      }
    }
  }

  // 4. Child module propagation
  for (const ch of inst.children) {
    for (const b of ch.bindings) {
      if (b.dir === 'input' || b.dir === 'inout') {
        const val = evalExpr(b.expr, inst).value;
        const childSig = ch.instance.signals.get(b.portName);
        const masked = maskValue(val, childSig.width);
        if (childSig.value !== masked) {
          childSig.value = masked;
          changed = true;
        }
      }
    }
    if (settleComb(ch.instance)) changed = true;
    for (const b of ch.bindings) {
      if (b.dir === 'output' || b.dir === 'inout') {
        const childSig = ch.instance.signals.get(b.portName);
        if (evalExprToLhs(b.expr, childSig.value, inst)) changed = true;
      }
    }
  }

  return changed;
}

function snapshotPrev(inst) {
  for (const s of inst.signals.values()) {
    s.prevValue = s.value;
  }
  for (const ch of inst.children) {
    snapshotPrev(ch.instance);
  }
}

function collectSeqUpdates(inst, pendingNBA) {
  let changed = false;
  for (const blk of inst.seqAlways) {
    const triggered = blk.sensitivity.edges.some((e) => {
      const sig = inst.signals.get(e.signal);
      if (!sig) return false;
      const prev = sig.prevValue & 1;
      const curr = sig.value & 1;
      if (e.edge === 'posedge') return prev === 0 && curr === 1;
      if (e.edge === 'negedge') return prev === 1 && curr === 0;
      return prev !== curr;
    });
    if (triggered) {
      if (execStmt(blk.body, inst, pendingNBA)) changed = true;
    }
  }
  for (const ch of inst.children) {
    if (collectSeqUpdates(ch.instance, pendingNBA)) changed = true;
  }
  return changed;
}

export class Simulator {
  constructor(root, ast) {
    this.root = root;
    this.ast = ast;
  }

  getPorts() {
    return this.ast.ports.map((p) => {
      const sig = this.root.signals.get(p.name);
      return { name: p.name, dir: p.dir, kind: p.kind, width: sig ? sig.width : 1 };
    });
  }

  reset() {
    const clear = (inst) => {
      for (const s of inst.signals.values()) {
        s.value = 0;
        s.prevValue = 0;
      }
      for (const ch of inst.children) clear(ch.instance);
    };
    clear(this.root);
    this.stabilize();
  }

  setInputs(inputs) {
    for (const [name, val] of Object.entries(inputs)) {
      const sig = this.root.signals.get(name);
      if (sig && sig.dir === 'input') {
        sig.value = maskValue(val, sig.width);
      }
    }
  }

  stabilize(maxIter = 64) {
    for (let i = 0; i < maxIter; i++) {
      if (!settleComb(this.root)) return;
    }
    throw new VerilogError(
      msg(
        '检测到可能的组合逻辑反馈环路（信号在 64 轮内未能稳定）',
        'Possible combinational feedback loop detected (signals did not settle within 64 iterations)'
      )
    );
  }

  evalComb(inputs) {
    this.setInputs(inputs);
    this.stabilize();
    return this.readAll();
  }

  stepInputsWithEdges(inputs) {
    // 1. Snapshot pre-edge signal state
    snapshotPrev(this.root);
    // 2. Apply new input values
    this.setInputs(inputs);
    // 3. Evaluate all edge-triggered sequential blocks
    const pendingNBA = [];
    collectSeqUpdates(this.root, pendingNBA);
    // 4. Commit all non-blocking assignments (<=) simultaneously
    for (const u of pendingNBA) {
      applyLhs(u.lhs, u.value, u.inst);
    }
    // 5. Re-stabilize combinational logic
    this.stabilize();
    return this.readAll();
  }

  tick(clkName, inputs = {}) {
    // Falling edge setup phase
    this.stepInputsWithEdges({ ...inputs, [clkName]: 0 });
    // Rising edge capture phase
    return this.stepInputsWithEdges({ ...inputs, [clkName]: 1 });
  }

  readAll() {
    const out = {};
    for (const p of this.ast.ports) {
      const sig = this.root.signals.get(p.name);
      out[p.name] = sig ? sig.value : 0;
    }
    return out;
  }

  readSignal(name) {
    const sig = this.root.signals.get(name);
    return sig ? sig.value : 0;
  }
}

/**
 * Verify that the compiled top module matches the level's required interface.
 */
export function verifyModuleInterface(sim, expectedModuleName, requiredPorts) {
  if (sim.ast.name !== expectedModuleName) {
    return {
      ok: false,
      error: msg(
        `模块名不匹配：期望 "${expectedModuleName}"，实际为 "${sim.ast.name}"。`,
        `Module name mismatch: expected "${expectedModuleName}", got "${sim.ast.name}".`
      ),
    };
  }
  const actualPorts = sim.getPorts();
  for (const req of requiredPorts) {
    const found = actualPorts.find((p) => p.name === req.name);
    if (!found) {
      return {
        ok: false,
        error: msg(
          `缺少必需端口 "${req.name}" (${req.dir})`,
          `Missing required port "${req.name}" (${req.dir})`
        ),
      };
    }
    if (found.dir !== req.dir) {
      return {
        ok: false,
        error: msg(
          `端口 "${req.name}" 方向应为 ${req.dir}，当前为 ${found.dir}`,
          `Port "${req.name}" should have direction ${req.dir}, got ${found.dir}`
        ),
      };
    }
    if (found.width !== (req.width || 1)) {
      return {
        ok: false,
        error: msg(
          `端口 "${req.name}" 位宽应为 ${req.width || 1} 位，当前为 ${found.width} 位`,
          `Port "${req.name}" should be ${req.width || 1}-bit wide, got ${found.width}-bit`
        ),
      };
    }
  }
  return { ok: true };
}
