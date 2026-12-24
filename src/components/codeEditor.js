/**
 * SiliconStep / GateForge — VS Code-style CodeMirror 6 editor component.
 * Provides custom syntax highlighting for Verilog and 6502-compatible assembly
 * with a Dark+ inspired theme, active line highlight, bracket matching,
 * comment toggling, find/replace, and live cursor position reporting.
 */

import { EditorState, StateEffect, StateField } from '@codemirror/state';
import {
  EditorView,
  Decoration,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
  rectangularSelection,
  highlightSpecialChars,
} from '@codemirror/view';
import {
  StreamLanguage,
  HighlightStyle,
  syntaxHighlighting,
  bracketMatching,
  indentOnInput,
  foldGutter,
  foldKeymap,
} from '@codemirror/language';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  toggleComment,
} from '@codemirror/commands';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { tags } from '@lezer/highlight';

// ── Verilog StreamLanguage Highlighter ────────────────────────────────────────

const VERILOG_CTRL = new Set([
  'begin', 'end', 'if', 'else', 'case', 'casex', 'casez', 'endcase',
  'default', 'for', 'while', 'repeat', 'generate', 'endgenerate', 'return',
]);

const VERILOG_KW = new Set([
  'module', 'endmodule', 'input', 'output', 'inout',
  'wire', 'reg', 'logic', 'integer', 'signed', 'unsigned',
  'parameter', 'localparam', 'assign', 'always', 'always_comb', 'always_ff',
  'posedge', 'negedge', 'or', 'initial', 'function', 'endfunction',
]);

const VERILOG_TYPES = new Set([
  'nand', 'nor', 'and', 'xor', 'xnor', 'not', 'buf',
  'nand_gate', 'nor_gate', 'and_gate', 'or_gate', 'xor_gate', 'inv_gate', 'mux2_1',
]);

const verilogLanguage = StreamLanguage.define({
  name: 'verilog',
  languageData: {
    commentTokens: { line: '//', block: { open: '/*', close: '*/' } },
  },
  startState() {
    return { inBlockComment: false, afterModule: false };
  },
  token(stream, state) {
    if (state.inBlockComment) {
      if (stream.match(/^.*?\*\//)) {
        state.inBlockComment = false;
      } else {
        stream.skipToEnd();
      }
      return 'comment';
    }

    if (stream.eatSpace()) return null;

    // Single-line comment
    if (stream.match('//')) {
      stream.skipToEnd();
      return 'comment';
    }

    // Block comment
    if (stream.match('/*')) {
      state.inBlockComment = true;
      if (stream.match(/^.*?\*\//)) {
        state.inBlockComment = false;
      } else {
        stream.skipToEnd();
      }
      return 'comment';
    }

    // Backtick directives / macros
    if (stream.match(/^`[a-zA-Z_][a-zA-Z0-9_]*/)) {
      return 'meta';
    }

    // Sized / based Verilog literals: 8'hFF, 1'b0, 4'd10, 'b101
    if (stream.match(/^[0-9_]*'[sS]?[bBoOdDhH][0-9a-fA-F_xXzZ]+/)) {
      return 'number';
    }
    if (stream.match(/^[0-9][0-9_]*/)) {
      return 'number';
    }

    // Named port connection: .a(x)
    if (stream.match(/^\.[a-zA-Z_][a-zA-Z0-9_$]*/)) {
      return 'propertyName';
    }

    // Identifiers and keywords
    if (stream.match(/^[a-zA-Z_][a-zA-Z0-9_$]*/)) {
      const word = stream.current();
      if (state.afterModule) {
        state.afterModule = false;
        return 'className';
      }
      if (word === 'module') {
        state.afterModule = true;
        return 'keyword';
      }
      if (VERILOG_CTRL.has(word)) return 'controlKeyword';
      if (VERILOG_KW.has(word)) return 'keyword';
      if (VERILOG_TYPES.has(word)) return 'typeName';
      return 'variableName';
    }

    // Operators and punctuation
    if (stream.match(/^(===|!==|==|!=|<=|>=|<<|>>|&&|\|\||~&|~\||~\^|\^~|[~&|^!+\-*/%<>=?:,;])/)) {
      return 'operator';
    }
    if (stream.match(/^[()[\]{}@#]/)) {
      return 'bracket';
    }

    stream.next();
    return null;
  },
});

// ── 6502-Compatible Assembly StreamLanguage Highlighter ───────────────────────

const ASM_MNEMONICS = new Set([
  'LDA', 'LDX', 'LDY', 'STA', 'STX', 'STY',
  'TAX', 'TAY', 'TXA', 'TYA', 'TSX', 'TXS',
  'ADC', 'SBC', 'AND', 'ORA', 'EOR',
  'INC', 'DEC', 'INX', 'INY', 'DEX', 'DEY',
  'ASL', 'LSR', 'ROL', 'ROR',
  'CMP', 'CPX', 'CPY', 'BIT',
  'CLC', 'SEC', 'CLD', 'SED', 'CLI', 'SEI', 'CLV',
  'BNE', 'BEQ', 'BPL', 'BMI', 'BCS', 'BCC', 'BVC', 'BVS',
  'JMP', 'JSR', 'RTS', 'RTI', 'PHA', 'PLA', 'PHP', 'PLP',
  'NOP', 'BRK',
]);

const ASM_BRANCH = new Set([
  'BNE', 'BEQ', 'BPL', 'BMI', 'BCS', 'BCC', 'BVC', 'BVS',
  'JMP', 'JSR', 'RTS', 'RTI', 'BRK',
]);

const asm6502Language = StreamLanguage.define({
  name: 'asm6502',
  languageData: {
    commentTokens: { line: ';' },
  },
  token(stream) {
    if (stream.eatSpace()) return null;

    // Comment
    if (stream.match(';')) {
      stream.skipToEnd();
      return 'comment';
    }

    // Label definition: frame:, loop:
    if (stream.match(/^[A-Za-z_][A-Za-z0-9_]*:/)) {
      return 'className';
    }

    // Immediate prefix + hex/binary/decimal literal
    if (stream.match(/^#\$[0-9a-fA-F]+/) || stream.match(/^#%[01]+/) || stream.match(/^#[0-9]+/)) {
      return 'number';
    }
    if (stream.match(/^\$[0-9a-fA-F]+/) || stream.match(/^0[xX][0-9a-fA-F]+/) || stream.match(/^%[01]+/) || stream.match(/^[0-9]+/)) {
      return 'number';
    }

    // Instructions and identifiers
    if (stream.match(/^[A-Za-z_][A-Za-z0-9_]*/)) {
      const word = stream.current();
      const upper = word.toUpperCase();
      if (upper === 'X' || upper === 'Y' || upper === 'A') return 'typeName';
      if (ASM_BRANCH.has(upper)) return 'controlKeyword';
      if (ASM_MNEMONICS.has(upper)) return 'keyword';
      return 'variableName';
    }

    if (stream.match(/^[,#]/)) return 'operator';
    stream.next();
    return null;
  },
});

// ── VS Code Light+ Theme & Syntax Colors ──────────────────────────────────────

const vscodeHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: '#0000ff' },
  { tag: tags.controlKeyword, color: '#af00db' },
  { tag: tags.typeName, color: '#267f99' },
  { tag: tags.className, color: '#795e26', fontWeight: '600' },
  { tag: tags.propertyName, color: '#001080' },
  { tag: tags.variableName, color: '#24292e' },
  { tag: tags.number, color: '#098658' },
  { tag: tags.comment, color: '#008000', fontStyle: 'italic' },
  { tag: tags.meta, color: '#af00db' },
  { tag: tags.operator, color: '#24292e' },
  { tag: tags.bracket, color: '#0431fa' },
]);

const vscodeTheme = EditorView.theme(
  {
    '&': {
      color: '#1f2328',
      backgroundColor: '#ffffff',
      fontSize: '13.5px',
      fontFamily: 'var(--font-mono)',
      fontVariantLigatures: 'contextual',
      fontFeatureSettings: '"calt" 1, "liga" 1',
    },
    '.cm-scroller': {
      overflow: 'auto',
      lineHeight: '1.6',
      minHeight: '290px',
      maxHeight: '460px',
    },
    '.cm-content': {
      caretColor: '#1a1a1a',
      padding: '10px 0',
    },
    '.cm-line': {
      padding: '0 14px 0 10px',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#1a1a1a',
      borderLeftWidth: '2px',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: '#add6ff',
    },
    '.cm-selectionMatch': {
      backgroundColor: 'rgba(255, 161, 22, 0.22)',
    },
    '.cm-activeLine': {
      backgroundColor: '#f3f6fa',
    },
    '.cm-gutters': {
      backgroundColor: '#fafafa',
      color: '#8c959f',
      border: 'none',
      borderRight: '1px solid #e5e7eb',
      paddingRight: '4px',
      userSelect: 'none',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'transparent',
      color: '#1a1a1a',
      fontWeight: '600',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      minWidth: '34px',
      padding: '0 6px 0 10px',
    },
    '.cm-foldGutter .cm-gutterElement': {
      color: '#a0a8b0',
      padding: '0 2px',
      cursor: 'pointer',
    },
    '&.cm-focused .cm-matchingBracket, &.cm-focused .cm-nonmatchingBracket': {
      backgroundColor: 'rgba(44, 187, 93, 0.18)',
      outline: '1px solid rgba(44, 187, 93, 0.55)',
    },
    '.cm-panels': {
      backgroundColor: '#f7f8fa',
      color: '#262626',
      borderTop: '1px solid #e5e7eb',
      borderBottom: '1px solid #e5e7eb',
    },
    '.cm-search': {
      fontSize: '12px',
      padding: '6px 10px',
    },
    '.cm-search input, .cm-search button': {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '11.5px',
      backgroundColor: '#ffffff',
      color: '#1a1a1a',
      border: '1px solid #d1d5db',
      borderRadius: '4px',
      padding: '2px 7px',
    },
    '.cm-search button:hover': {
      backgroundColor: '#f0f2f5',
    },
    '.cm-error-line': {
      backgroundColor: 'rgba(239, 71, 67, 0.13) !important',
      boxShadow: 'inset 3px 0 0 #ef4743',
    },
  },
  { dark: false }
);

// ── Error Line Highlighting Extension ─────────────────────────────────────────

const setErrorLineEffect = StateEffect.define();
const errorLineDeco = Decoration.line({ class: 'cm-error-line' });

const errorLineField = StateField.define({
  create() {
    return Decoration.none;
  },
  update(decos, tr) {
    if (tr.docChanged) return Decoration.none;
    for (const e of tr.effects) {
      if (e.is(setErrorLineEffect)) {
        const lineNum = e.value;
        if (!lineNum || lineNum < 1 || lineNum > tr.state.doc.lines) {
          return Decoration.none;
        }
        const line = tr.state.doc.line(lineNum);
        return Decoration.set([errorLineDeco.range(line.from)]);
      }
    }
    return decos;
  },
  provide: (f) => EditorView.decorations.from(f),
});

// ── Public Mount Helper ───────────────────────────────────────────────────────

export function mountCodeEditor({
  container,
  value = '',
  language = 'verilog',
  minHeight = 290,
  errorLine = null,
  onChange,
  onRun,
  onCursorChange,
}) {
  const langExt = language === 'asm6502' ? asm6502Language : verilogLanguage;

  const customKeys = [
    {
      key: 'Mod-Enter',
      run: () => {
        if (onRun) {
          onRun();
          return true;
        }
        return false;
      },
    },
    {
      key: 'Mod-/',
      run: toggleComment,
    },
    indentWithTab,
  ];

  const state = EditorState.create({
    doc: value,
    extensions: [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightSpecialChars(),
      history(),
      foldGutter(),
      drawSelection(),
      rectangularSelection(),
      indentOnInput(),
      bracketMatching(),
      highlightActiveLine(),
      highlightSelectionMatches(),
      errorLineField,
      langExt,
      syntaxHighlighting(vscodeHighlightStyle),
      vscodeTheme,
      EditorView.theme({
        '.cm-scroller': {
          minHeight: `${minHeight}px`,
        },
      }),
      EditorState.tabSize.of(2),
      keymap.of([...customKeys, ...defaultKeymap, ...historyKeymap, ...foldKeymap, ...searchKeymap]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && onChange) {
          onChange(update.state.doc.toString());
        }
        if ((update.selectionSet || update.docChanged) && onCursorChange) {
          const head = update.state.selection.main.head;
          const line = update.state.doc.lineAt(head);
          onCursorChange({ line: line.number, col: head - line.from + 1 });
        }
      }),
    ],
  });

  const view = new EditorView({ state, parent: container });

  const applyErrorLine = (lineNum) => {
    view.dispatch({ effects: setErrorLineEffect.of(lineNum || null) });
    if (lineNum && lineNum >= 1 && lineNum <= view.state.doc.lines) {
      const pos = view.state.doc.line(lineNum).from;
      view.dispatch({ effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
    }
  };

  if (errorLine) {
    applyErrorLine(errorLine);
  }

  return {
    view,
    getValue: () => view.state.doc.toString(),
    setValue: (nextVal) => {
      const current = view.state.doc.toString();
      if (current === nextVal) return;
      view.dispatch({
        changes: { from: 0, to: current.length, insert: nextVal },
      });
    },
    setErrorLine: applyErrorLine,
    destroy: () => view.destroy(),
  };
}
