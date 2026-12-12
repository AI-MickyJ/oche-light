#!/usr/bin/env node
/* ============================================================================
   OCHE LIGHT — Layer 2 Zero-Dependency Static Code, Scope & Contract Linter
   Catches the exact JS bug classes that `node --check` misses:
     1. Undeclared identifiers (`no-undef`, e.g. `sp.scores[turn]` vs `idx`)
     2. Engine return-shape & extra-challenge property/outcome contract drift
        (e.g. `ec.st.targetScore`, `nextSt.outcome === 'checkout'`, `pref.dbl`)
     3. Non-canonical dartboard bed codes (`'OBULL'`, `'S-1'`, `'S21'`, etc.)
     4. Duplicated inline rule magic numbers in `src/main.mjs`
   Run standalone: `node sim/static-lint.mjs`
   ============================================================================ */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const JS_KEYWORDS = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger',
  'default', 'delete', 'do', 'else', 'export', 'extends', 'false', 'finally', 'for',
  'from', 'function', 'get', 'if', 'import', 'in', 'instanceof', 'let', 'new', 'null',
  'of', 'return', 'set', 'static', 'super', 'switch', 'this', 'throw', 'true', 'try',
  'typeof', 'undefined', 'var', 'void', 'while', 'with', 'yield', 'as',
]);

const KNOWN_GLOBALS = new Set([
  // ECMAScript built-ins
  'Array', 'ArrayBuffer', 'BigInt', 'Boolean', 'DataView', 'Date', 'Error', 'EvalError',
  'Float32Array', 'Float64Array', 'Function', 'Infinity', 'Int8Array', 'Int16Array',
  'Int32Array', 'Intl', 'JSON', 'Map', 'Math', 'NaN', 'Number', 'Object', 'Promise',
  'Proxy', 'RangeError', 'ReferenceError', 'Reflect', 'RegExp', 'Set', 'SharedArrayBuffer',
  'String', 'Symbol', 'SyntaxError', 'TypeError', 'URIError', 'Uint8Array', 'Uint8ClampedArray',
  'Uint16Array', 'Uint32Array', 'WeakMap', 'WeakSet', 'arguments', 'decodeURI',
  'decodeURIComponent', 'encodeURI', 'encodeURIComponent', 'eval', 'globalThis',
  'isFinite', 'isNaN', 'parseFloat', 'parseInt', 'structuredClone', 'queueMicrotask',
  // Browser & Web Audio / WebGL / DOM APIs
  'window', 'document', 'navigator', 'location', 'history', 'screen', 'self', 'caches',
  'localStorage', 'sessionStorage', 'console', 'performance', 'crypto', 'fetch', 'Headers',
  'Request', 'Response', 'URL', 'URLSearchParams', 'Blob', 'File', 'FileReader', 'FormData',
  'AbortController', 'AbortSignal', 'Event', 'CustomEvent', 'EventTarget', 'MessageChannel',
  'Audio', 'AudioContext', 'webkitAudioContext', 'OfflineAudioContext', 'Image', 'ImageData',
  'OffscreenCanvas', 'HTMLCanvasElement', 'HTMLElement', 'Element', 'Node', 'DOMParser',
  'ResizeObserver', 'IntersectionObserver', 'MutationObserver', 'WebGLRenderingContext',
  'WebGL2RenderingContext', 'Path2D', 'CanvasGradient', 'CSS', 'getComputedStyle',
  'matchMedia', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout',
  'setInterval', 'clearInterval', 'atob', 'btoa', 'alert', 'confirm', 'prompt', 'speechSynthesis',
  'SpeechSynthesisUtterance', 'PointerEvent', 'MouseEvent', 'KeyboardEvent', 'TouchEvent',
  'FontFace', 'TextEncoder', 'TextDecoder', 'ReadableStream', 'WritableStream', 'BroadcastChannel',
  'Worker', 'ServiceWorker', 'Notification',
]);

function walkMjs(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkMjs(full));
    else if (ent.name.endsWith('.mjs')) out.push(full);
  }
  return out.sort();
}

// Fast, accurate JS tokenizer preserving line/col, handling comments, strings,
// nested template-literal `${...}` expressions, and regex literals cleanly.
export function tokenizeJS(src) {
  const tokens = [];
  let i = 0;
  let line = 1;
  let col = 1;
  const n = src.length;
  const tplBraceStack = []; // tracks brace depth inside `${ ... }`

  const adv = (cnt = 1) => {
    for (let k = 0; k < cnt; k++) {
      if (src[i] === '\n') { line++; col = 1; } else { col++; }
      i++;
    }
  };

  const prevNonSpace = () => tokens.length ? tokens[tokens.length - 1] : null;
  const canStartRegex = () => {
    const prev = prevNonSpace();
    if (!prev) return true;
    if (prev.type === 'punct') {
      return ![']', ')', '++', '--'].includes(prev.value);
    }
    if (prev.type === 'id') {
      return ['return', 'case', 'throw', 'typeof', 'void', 'delete', 'in', 'of', 'new', 'yield', 'await', 'else', 'do'].includes(prev.value);
    }
    return false;
  };

  const scanTemplateChunk = (startLine, startCol) => {
    let text = '';
    while (i < n) {
      const ch = src[i];
      if (ch === '\\') { text += ch; adv(); if (i < n) { text += src[i]; adv(); } continue; }
      if (ch === '`') { adv(); tokens.push({ type: 'string', value: text, line: startLine, col: startCol }); return; }
      if (ch === '$' && src[i + 1] === '{') {
        tokens.push({ type: 'string', value: text, line: startLine, col: startCol });
        tokens.push({ type: 'punct', value: '${', line, col });
        adv(2);
        tplBraceStack.push(0);
        return;
      }
      text += ch;
      adv();
    }
  };

  while (i < n) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') { adv(); continue; }
    // Line comment
    if (ch === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') adv();
      continue;
    }
    // Block comment
    if (ch === '/' && src[i + 1] === '*') {
      adv(2);
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) adv();
      if (i < n) adv(2);
      continue;
    }
    // Hashbang
    if (ch === '#' && src[i + 1] === '!' && i === 0) {
      while (i < n && src[i] !== '\n') adv();
      continue;
    }
    // Single / double quoted string
    if (ch === '\'' || ch === '"') {
      const q = ch;
      const sl = line, sc = col;
      let val = '';
      adv();
      while (i < n && src[i] !== q) {
        if (src[i] === '\\') { val += src[i]; adv(); if (i < n) { val += src[i]; adv(); } }
        else { val += src[i]; adv(); }
      }
      if (i < n) adv();
      tokens.push({ type: 'string', value: val, quote: q, line: sl, col: sc });
      continue;
    }
    // Template literal start
    if (ch === '`') {
      const sl = line, sc = col;
      adv();
      scanTemplateChunk(sl, sc);
      continue;
    }
    // Regex literal
    if (ch === '/' && canStartRegex()) {
      const sl = line, sc = col;
      adv();
      let inClass = false;
      while (i < n) {
        if (src[i] === '\\') { adv(2); continue; }
        if (src[i] === '[') { inClass = true; adv(); continue; }
        if (src[i] === ']') { inClass = false; adv(); continue; }
        if (src[i] === '/' && !inClass) { adv(); break; }
        if (src[i] === '\n') break;
        adv();
      }
      while (i < n && /[a-z]/i.test(src[i])) adv();
      tokens.push({ type: 'regex', value: '/re/', line: sl, col: sc });
      continue;
    }
    // Numbers
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      const sl = line, sc = col;
      let raw = '';
      while (i < n && /[0-9a-fA-FxXoObBeE._n]/.test(src[i])) {
        if ((src[i] === 'e' || src[i] === 'E') && (src[i + 1] === '+' || src[i + 1] === '-')) {
          raw += src[i] + src[i + 1]; adv(2); continue;
        }
        raw += src[i]; adv();
      }
      tokens.push({ type: 'num', value: raw, line: sl, col: sc });
      continue;
    }
    // Identifiers (incl. private #field)
    if (/[A-Za-z_$#]/.test(ch)) {
      const sl = line, sc = col;
      let id = '';
      while (i < n && /[A-Za-z0-9_$#]/.test(src[i])) { id += src[i]; adv(); }
      tokens.push({ type: 'id', value: id, line: sl, col: sc });
      continue;
    }
    // Template interpolation closing brace `}`
    if (ch === '}' && tplBraceStack.length > 0 && tplBraceStack[tplBraceStack.length - 1] === 0) {
      tokens.push({ type: 'punct', value: '}$', line, col });
      tplBraceStack.pop();
      adv();
      scanTemplateChunk(line, col);
      continue;
    }
    if (ch === '{' && tplBraceStack.length > 0) tplBraceStack[tplBraceStack.length - 1]++;
    if (ch === '}' && tplBraceStack.length > 0) tplBraceStack[tplBraceStack.length - 1]--;

    // Multi-char punctuators
    const sl = line, sc = col;
    const three = src.slice(i, i + 3);
    const two = src.slice(i, i + 2);
    if (['===', '!==', '...', '>>>', '&&=', '||=', '??=', '**=', '<<=', '>>='].includes(three)) {
      tokens.push({ type: 'punct', value: three, line: sl, col: sc }); adv(3); continue;
    }
    if (['=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '**', '<<', '>>', '&=', '|=', '^='].includes(two)) {
      tokens.push({ type: 'punct', value: two, line: sl, col: sc }); adv(2); continue;
    }
    tokens.push({ type: 'punct', value: ch, line: sl, col: sc });
    adv();
  }
  return tokens;
}

// Parse a binding pattern (identifier, `{ a, b: c = 1, ...rest }`, `[x, y = 2]`) starting at idx
// and return { names: string[], nextIdx: number }.
function parseBindingPattern(tokens, idx) {
  const names = [];
  const t = tokens[idx];
  if (!t) return { names, nextIdx: idx };
  if (t.type === 'punct' && t.value === '...') idx++;
  const cur = tokens[idx];
  if (!cur) return { names, nextIdx: idx };

  if (cur.type === 'id' && !JS_KEYWORDS.has(cur.value)) {
    names.push(cur.value);
    return { names, nextIdx: idx + 1 };
  }
  if (cur.type === 'punct' && cur.value === '{') {
    idx++;
    while (idx < tokens.length && !(tokens[idx].type === 'punct' && tokens[idx].value === '}')) {
      if (tokens[idx].type === 'punct' && tokens[idx].value === ',') { idx++; continue; }
      if (tokens[idx].type === 'punct' && tokens[idx].value === '...') {
        idx++;
        if (tokens[idx]?.type === 'id') { names.push(tokens[idx].value); idx++; }
        continue;
      }
      // Computed property `[expr]: target`
      if (tokens[idx].type === 'punct' && tokens[idx].value === '[') {
        let d = 1; idx++;
        while (idx < tokens.length && d > 0) {
          if (tokens[idx].type === 'punct' && tokens[idx].value === '[') d++;
          else if (tokens[idx].type === 'punct' && tokens[idx].value === ']') d--;
          idx++;
        }
        if (tokens[idx]?.type === 'punct' && tokens[idx].value === ':') {
          idx++;
          const sub = parseBindingPattern(tokens, idx);
          names.push(...sub.names);
          idx = sub.nextIdx;
        }
      } else if (tokens[idx].type === 'id' || tokens[idx].type === 'string' || tokens[idx].type === 'num') {
        const keyTok = tokens[idx];
        idx++;
        if (tokens[idx]?.type === 'punct' && tokens[idx].value === ':') {
          idx++;
          const sub = parseBindingPattern(tokens, idx);
          names.push(...sub.names);
          idx = sub.nextIdx;
        } else if (keyTok.type === 'id' && !JS_KEYWORDS.has(keyTok.value)) {
          names.push(keyTok.value);
        }
      } else {
        idx++;
      }
      // Skip default value `= expr` up to `,` or `}` at depth 0
      if (tokens[idx]?.type === 'punct' && tokens[idx].value === '=') {
        idx++;
        let p = 0, b = 0, br = 0;
        while (idx < tokens.length) {
          const v = tokens[idx].value;
          if (tokens[idx].type === 'punct') {
            if (p === 0 && b === 0 && br === 0 && (v === ',' || v === '}')) break;
            if (v === '(') p++; else if (v === ')') p--;
            else if (v === '[') b++; else if (v === ']') b--;
            else if (v === '{' || v === '${') br++; else if (v === '}' || v === '}$') br--;
          }
          idx++;
        }
      }
    }
    return { names, nextIdx: idx < tokens.length ? idx + 1 : idx };
  }
  if (cur.type === 'punct' && cur.value === '[') {
    idx++;
    while (idx < tokens.length && !(tokens[idx].type === 'punct' && tokens[idx].value === ']')) {
      if (tokens[idx].type === 'punct' && tokens[idx].value === ',') { idx++; continue; }
      const sub = parseBindingPattern(tokens, idx);
      names.push(...sub.names);
      idx = sub.nextIdx;
      if (tokens[idx]?.type === 'punct' && tokens[idx].value === '=') {
        idx++;
        let p = 0, b = 0, br = 0;
        while (idx < tokens.length) {
          const v = tokens[idx].value;
          if (tokens[idx].type === 'punct') {
            if (p === 0 && b === 0 && br === 0 && (v === ',' || v === ']')) break;
            if (v === '(') p++; else if (v === ')') p--;
            else if (v === '[') b++; else if (v === ']') b--;
            else if (v === '{' || v === '${') br++; else if (v === '}' || v === '}$') br--;
          }
          idx++;
        }
      }
    }
    return { names, nextIdx: idx < tokens.length ? idx + 1 : idx };
  }
  return { names, nextIdx: idx + 1 };
}

// Parse parameter list `(a, { b }, ...rest)` starting at `(` -> returns { names, closeIdx }
function parseParamList(tokens, openParenIdx) {
  const names = [];
  let i = openParenIdx + 1;
  while (i < tokens.length && !(tokens[i].type === 'punct' && tokens[i].value === ')')) {
    if (tokens[i].type === 'punct' && tokens[i].value === ',') { i++; continue; }
    const sub = parseBindingPattern(tokens, i);
    names.push(...sub.names);
    i = sub.nextIdx;
    if (tokens[i]?.type === 'punct' && tokens[i].value === '=') {
      i++;
      let p = 0, b = 0, br = 0;
      while (i < tokens.length) {
        const v = tokens[i].value;
        if (tokens[i].type === 'punct') {
          if (p === 0 && b === 0 && br === 0 && (v === ',' || v === ')')) break;
          if (v === '(') p++; else if (v === ')') p--;
          else if (v === '[') b++; else if (v === ']') b--;
          else if (v === '{' || v === '${') br++; else if (v === '}' || v === '}$') br--;
        }
        i++;
      }
    }
  }
  return { names, closeIdx: i };
}

function findMatching(tokens, openIdx, openChar, closeChar) {
  let d = 0;
  for (let i = openIdx; i < tokens.length; i++) {
    if (tokens[i].type === 'punct') {
      if (tokens[i].value === openChar) d++;
      else if (tokens[i].value === closeChar) {
        d--;
        if (d === 0) return i;
      }
    }
  }
  return -1;
}

// Lexical scope undeclared-identifier scanner (`no-undef`) for ES modules
export function findUndeclaredIdentifiers(src, relPath = '<input>') {
  const tokens = tokenizeJS(src);
  const moduleDecls = new Set();

  // Pass 1: collect all module-level imports, function/class names, and top-level var/let/const declarations
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'punct') {
      if (t.value === '{' || t.value === '${') depth++;
      else if (t.value === '}' || t.value === '}$') depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth === 0 && t.type === 'id') {
      if (t.value === 'import') {
        let j = i + 1;
        while (j < tokens.length && !(tokens[j].type === 'id' && tokens[j].value === 'from') && !(tokens[j].type === 'punct' && tokens[j].value === ';')) {
          if (tokens[j].type === 'id' && tokens[j].value === 'as' && tokens[j + 1]?.type === 'id') {
            moduleDecls.add(tokens[j + 1].value);
            j += 2;
            continue;
          }
          if (tokens[j].type === 'id' && !JS_KEYWORDS.has(tokens[j].value)) {
            if (!(tokens[j + 1]?.type === 'id' && tokens[j + 1].value === 'as')) {
              moduleDecls.add(tokens[j].value);
            }
          }
          j++;
        }
        i = j;
        continue;
      }
      if ((t.value === 'function' || t.value === 'class') && tokens[i + 1]?.type === 'id' && !JS_KEYWORDS.has(tokens[i + 1].value)) {
        moduleDecls.add(tokens[i + 1].value);
      } else if (t.value === 'function' && tokens[i + 1]?.type === 'punct' && tokens[i + 1].value === '*' && tokens[i + 2]?.type === 'id') {
        moduleDecls.add(tokens[i + 2].value);
      }
      if (t.value === 'const' || t.value === 'let' || t.value === 'var') {
        let j = i + 1;
        while (j < tokens.length) {
          const pat = parseBindingPattern(tokens, j);
          pat.names.forEach(nm => moduleDecls.add(nm));
          j = pat.nextIdx;
          // Skip initializer up to top-level `,` or `;`
          let p = 0, b = 0, br = 0;
          while (j < tokens.length) {
            const tk = tokens[j];
            if (tk.type === 'punct') {
              if (p === 0 && b === 0 && br === 0 && (tk.value === ',' || tk.value === ';')) break;
              if (tk.value === '(') p++; else if (tk.value === ')') p--;
              else if (tk.value === '[') b++; else if (tk.value === ']') b--;
              else if (tk.value === '{' || tk.value === '${') br++; else if (tk.value === '}' || tk.value === '}$') br--;
            } else if (p === 0 && b === 0 && br === 0 && tk.type === 'id' && (tk.value === 'in' || tk.value === 'of')) {
              break;
            }
            // Stop at newline statement start if no semicolon
            if (p === 0 && b === 0 && br === 0 && j > i + 1 && tokens[j].line > tokens[j - 1].line) {
              const prev = tokens[j - 1];
              const isCont = prev.type === 'punct' && !['}', ']', ')', '++', '--'].includes(prev.value);
              const isCurrOp = tk.type === 'punct' && ['.', '?.', '?', ':', '+', '-', '*', '/', '&&', '||', '??', ',', ';'].includes(tk.value);
              if (!isCont && !isCurrOp) break;
            }
            j++;
          }
          if (tokens[j]?.type === 'punct' && tokens[j].value === ',') { j++; continue; }
          break;
        }
      }
    }
  }

  // Pass 2: walk every token with a lexical scope stack + brace classification (block vs object literal vs class body)
  const scopes = [new Set([...KNOWN_GLOBALS, ...moduleDecls])];
  const braceKindStack = []; // 'block' | 'obj' | 'class' | 'tpl'
  const pendingNextBlockDecls = []; // params / catch var / for-loop vars attached to the next `{` or single expression
  let singleExprArrowScopeEnd = []; // stack of paren/comma/semicolon depths for `x => expr`
  const issues = [];

  const isDeclared = (name) => {
    for (let s = scopes.length - 1; s >= 0; s--) {
      if (scopes[s].has(name)) return true;
    }
    return false;
  };
  const declareInCurrent = (names) => {
    const cur = scopes[scopes.length - 1];
    for (const nm of names) cur.add(nm);
  };

  // Pre-scan nested function declarations inside each block `{ ... }` so hoisted inner functions are known!
  const blockHoistedFns = new Map();
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === 'punct' && tokens[i].value === '{') {
      const end = findMatching(tokens, i, '{', '}');
      if (end < 0) continue;
      const hoisted = [];
      let d = 0;
      for (let j = i + 1; j < end; j++) {
        if (tokens[j].type === 'punct') {
          if (tokens[j].value === '{' || tokens[j].value === '${') d++;
          else if (tokens[j].value === '}' || tokens[j].value === '}$') d--;
        } else if (d === 0 && tokens[j].type === 'id' && tokens[j].value === 'function') {
          const nm = tokens[j + 1]?.type === 'punct' && tokens[j + 1].value === '*' ? tokens[j + 2] : tokens[j + 1];
          if (nm?.type === 'id' && !JS_KEYWORDS.has(nm.value)) hoisted.push(nm.value);
        }
      }
      if (hoisted.length) blockHoistedFns.set(i, hoisted);
    }
  }

  // Determine if a `{` at index `idx` starts a block/class body vs an object literal
  const classifyOpenBrace = (idx) => {
    const prev = tokens[idx - 1];
    if (!prev) return 'block';
    if (prev.type === 'punct') {
      if (prev.value === ')' || prev.value === '=>' || prev.value === ';' || prev.value === '{' || prev.value === '}') {
        // Distinguish `foo({ a: 1 })`? Here prev is `(` not `)`. What about `if (x) {` -> prev is `)`.
        // What about `({ a }) =>` -> prev is `(`.
        return 'block';
      }
      return 'obj'; // after `=`, `:`, `(`, `[`, `,`, `?`, `&&`, `||`, `??`, `return`, etc.
    }
    if (prev.type === 'id') {
      if (['else', 'try', 'finally', 'do', 'catch'].includes(prev.value)) return 'block';
      if (['return', 'throw', 'case', 'yield', 'await', 'of', 'in', 'default'].includes(prev.value)) return 'obj';
      // `class Foo {` or `class Foo extends Bar {`
      if (tokens[idx - 2]?.type === 'id' && (tokens[idx - 2].value === 'class' || tokens[idx - 2].value === 'extends')) return 'class';
      // `export { ... }`
      if (prev.value === 'export') return 'export';
      return 'block';
    }
    return 'obj';
  };

  // Track single-expression arrow scopes: `{ names, parenDepth, bracketDepth, braceDepth }`
  let parenD = 0, bracketD = 0, braceD = 0;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const prev = tokens[i - 1];
    const next = tokens[i + 1];

    // Close any single-expression arrow scope when returning to enclosing delimiter
    while (singleExprArrowScopeEnd.length > 0) {
      const top = singleExprArrowScopeEnd[singleExprArrowScopeEnd.length - 1];
      const atBoundary =
        (parenD < top.parenD) ||
        (bracketD < top.bracketD) ||
        (braceD < top.braceD) ||
        (parenD === top.parenD && bracketD === top.bracketD && braceD === top.braceD &&
          t.type === 'punct' && [',', ';', ')', ']', '}', '}$'].includes(t.value));
      if (atBoundary) {
        scopes.pop();
        singleExprArrowScopeEnd.pop();
      } else {
        break;
      }
    }

    // Skip import/export specifier lists completely
    if (t.type === 'id' && t.value === 'import' && !(next?.type === 'punct' && next.value === '(')) {
      while (i < tokens.length && !(tokens[i].type === 'punct' && tokens[i].value === ';') && tokens[i].type !== 'string') i++;
      continue;
    }
    if (t.type === 'id' && t.value === 'export' && next?.type === 'punct' && next.value === '{') {
      const end = findMatching(tokens, i + 1, '{', '}');
      if (end > i) { i = end; continue; }
    }

    // Handle punctuators & scope transitions
    if (t.type === 'punct') {
      if (t.value === '(') {
        // Check for arrow function `(params) =>`
        const closeP = findMatching(tokens, i, '(', ')');
        if (closeP > i && tokens[closeP + 1]?.type === 'punct' && tokens[closeP + 1].value === '=>') {
          const { names } = parseParamList(tokens, i);
          if (tokens[closeP + 2]?.type === 'punct' && tokens[closeP + 2].value === '{') {
            pendingNextBlockDecls.push(...names);
            i = closeP + 1; // land on `=>`, next iteration hits `{`
            continue;
          } else {
            // Single-expression arrow `(a, b) => expr` (note: check inside default param values? skip to `=>` and push scope)
            scopes.push(new Set(names));
            singleExprArrowScopeEnd.push({ parenD, bracketD, braceD });
            i = closeP + 1; // land on `=>`
            continue;
          }
        }
        parenD++;
      } else if (t.value === ')') {
        parenD = Math.max(0, parenD - 1);
      } else if (t.value === '[') {
        bracketD++;
      } else if (t.value === ']') {
        bracketD = Math.max(0, bracketD - 1);
      } else if (t.value === '${') {
        braceD++;
        braceKindStack.push('tpl');
      } else if (t.value === '}$') {
        braceD = Math.max(0, braceD - 1);
        braceKindStack.pop();
      } else if (t.value === '{') {
        braceD++;
        let kind = classifyOpenBrace(i);
        // Inside a class body, method bodies after `)` are blocks
        if (braceKindStack[braceKindStack.length - 1] === 'class' && prev?.type === 'punct' && prev.value === ')') {
          kind = 'block';
        }
        braceKindStack.push(kind);
        if (kind === 'block') {
          const sc = new Set(pendingNextBlockDecls.splice(0));
          const hoisted = blockHoistedFns.get(i);
          if (hoisted) hoisted.forEach(nm => sc.add(nm));
          scopes.push(sc);
        }
      } else if (t.value === '}') {
        braceD = Math.max(0, braceD - 1);
        const kind = braceKindStack.pop();
        if (kind === 'block' && scopes.length > 1) {
          scopes.pop();
        }
      }
      continue;
    }

    if (t.type !== 'id') continue;

    // Single-param arrow function `x => ...`
    if (!JS_KEYWORDS.has(t.value) && next?.type === 'punct' && next.value === '=>') {
      if (tokens[i + 2]?.type === 'punct' && tokens[i + 2].value === '{') {
        pendingNextBlockDecls.push(t.value);
        i = i + 1; // land on `=>`
      } else {
        scopes.push(new Set([t.value]));
        singleExprArrowScopeEnd.push({ parenD, bracketD, braceD });
        i = i + 1; // land on `=>`
      }
      continue;
    }

    // `function [name](params) {`
    if (t.value === 'function') {
      let j = i + 1;
      if (tokens[j]?.type === 'punct' && tokens[j].value === '*') j++;
      if (tokens[j]?.type === 'id' && !JS_KEYWORDS.has(tokens[j].value)) {
        declareInCurrent([tokens[j].value]);
        pendingNextBlockDecls.push(tokens[j].value);
        j++;
      }
      if (tokens[j]?.type === 'punct' && tokens[j].value === '(') {
        const { names, closeIdx } = parseParamList(tokens, j);
        pendingNextBlockDecls.push(...names);
        i = closeIdx;
      }
      continue;
    }

    // `class Name [extends Base] {`
    if (t.value === 'class') {
      if (next?.type === 'id' && !JS_KEYWORDS.has(next.value)) {
        declareInCurrent([next.value]);
        i++;
      }
      continue;
    }

    // Class method / object shorthand method `foo(params) {`
    const curBraceKind = braceKindStack[braceKindStack.length - 1];
    if ((curBraceKind === 'class' || curBraceKind === 'obj') && next?.type === 'punct' && next.value === '(') {
      const closeP = findMatching(tokens, i + 1, '(', ')');
      if (closeP > i && tokens[closeP + 1]?.type === 'punct' && tokens[closeP + 1].value === '{') {
        const { names } = parseParamList(tokens, i + 1);
        pendingNextBlockDecls.push(...names);
        i = closeP;
        continue;
      }
    }

    // `catch (err) {`
    if (t.value === 'catch' && next?.type === 'punct' && next.value === '(') {
      const { names, closeIdx } = parseParamList(tokens, i + 1);
      pendingNextBlockDecls.push(...names);
      i = closeIdx;
      continue;
    }

    // `for (const/let/var ...)`
    if (t.value === 'for' && next?.type === 'punct' && next.value === '(') {
      const declTok = tokens[i + 2];
      if (declTok?.type === 'id' && (declTok.value === 'const' || declTok.value === 'let' || declTok.value === 'var')) {
        const closeP = findMatching(tokens, i + 1, '(', ')');
        if (closeP > i) {
          // Extract binding pattern(s) inside `for (const x = 0, y = 1; ...)` or `for (const [k, v] of ...)`
          const pat = parseBindingPattern(tokens, i + 3);
          const forDecls = [...pat.names];
          // Check for comma-separated declarators before `;`
          let k = pat.nextIdx;
          let p = 0, b = 0, br = 0;
          while (k < closeP) {
            const tk = tokens[k];
            if (tk.type === 'punct') {
              if (p === 0 && b === 0 && br === 0 && tk.value === ';') break;
              if (p === 0 && b === 0 && br === 0 && tk.value === ',') {
                const sub = parseBindingPattern(tokens, k + 1);
                forDecls.push(...sub.names);
                k = sub.nextIdx;
                continue;
              }
              if (tk.value === '(') p++; else if (tk.value === ')') p--;
              else if (tk.value === '[') b++; else if (tk.value === ']') b--;
              else if (tk.value === '{' || tk.value === '${') br++; else if (tk.value === '}' || tk.value === '}$') br--;
            } else if (p === 0 && b === 0 && br === 0 && tk.type === 'id' && (tk.value === 'of' || tk.value === 'in')) {
              break;
            }
            k++;
          }
          // Make loop vars visible both inside the `for (...)` header and in its body block (or single statement)
          declareInCurrent(forDecls);
          if (tokens[closeP + 1]?.type === 'punct' && tokens[closeP + 1].value === '{') {
            pendingNextBlockDecls.push(...forDecls);
          }
        }
      }
      continue;
    }

    // `const` / `let` / `var` declarations inside current scope
    if (t.value === 'const' || t.value === 'let' || t.value === 'var') {
      let j = i + 1;
      const decls = [];
      // Declare the pattern bindings in current scope while still visiting initializer expressions!
      const pat = parseBindingPattern(tokens, j);
      decls.push(...pat.names);
      // Also capture comma-separated bindings in `let a = 1, b = 2;`
      let k = pat.nextIdx;
      let p = 0, b = 0, br = 0;
      while (k < tokens.length) {
        const tk = tokens[k];
        if (tk.type === 'punct') {
          if (p === 0 && b === 0 && br === 0 && tk.value === ';') break;
          if (p === 0 && b === 0 && br === 0 && tk.value === ',') {
            const sub = parseBindingPattern(tokens, k + 1);
            decls.push(...sub.names);
            k = sub.nextIdx;
            continue;
          }
          if (tk.value === '(') p++; else if (tk.value === ')') p--;
          else if (tk.value === '[') b++; else if (tk.value === ']') b--;
          else if (tk.value === '{' || tk.value === '${') br++; else if (tk.value === '}' || tk.value === '}$') br--;
        } else if (p === 0 && b === 0 && br === 0 && tk.type === 'id' && (tk.value === 'of' || tk.value === 'in')) {
          break;
        }
        if (p === 0 && b === 0 && br === 0 && k > j && tokens[k].line > tokens[k - 1].line) {
          const pr = tokens[k - 1];
          const isCont = pr.type === 'punct' && !['}', ']', ')', '++', '--'].includes(pr.value);
          const isOp = tk.type === 'punct' && ['.', '?.', '?', ':', '+', '-', '*', '/', '&&', '||', '??', ',', ';'].includes(tk.value);
          if (!isCont && !isOp) break;
        }
        k++;
      }
      declareInCurrent(decls);
      // Advance past the first binding pattern so destructured key names like `{ a: b }` aren't flagged as references
      i = pat.nextIdx - 1;
      continue;
    }

    // Ignore JS keywords & private fields (`#foo`)
    if (JS_KEYWORDS.has(t.value) || t.value.startsWith('#')) continue;

    // Ignore property accesses (`obj.prop`, `obj?.prop`)
    if (prev?.type === 'punct' && (prev.value === '.' || prev.value === '?.')) continue;

    // Ignore object literal keys `{ foo: bar }` and labeled statements `outer: for (...)`
    if (next?.type === 'punct' && next.value === ':') {
      // Check if we're in a ternary `cond ? foo : bar` — only in ternary is `foo` an expression!
      // Inside `{ ... }` after `{` or `,`, `foo:` is ALWAYS an object key.
      if (prev?.type === 'punct' && (prev.value === '{' || prev.value === ',' || prev.value === ';')) continue;
      if (curBraceKind === 'obj' && prev?.type !== 'punct') continue;
      if (curBraceKind === 'obj' && prev?.value !== '?') continue;
      // Statement label (`loop: while (...)`)
      if (tokens[i + 2]?.type === 'id' && ['for', 'while', 'do', 'switch'].includes(tokens[i + 2].value)) continue;
    }

    // Ignore class field names (`class X { foo = 1; }`)
    if (curBraceKind === 'class') continue;

    // Ignore `break label` / `continue label`
    if (prev?.type === 'id' && (prev.value === 'break' || prev.value === 'continue')) continue;

    // Ignore `typeof undeclaredVar` (intentionally safe JS idiom!)
    if (prev?.type === 'id' && prev.value === 'typeof') continue;

    if (!isDeclared(t.value)) {
      issues.push({ file: relPath, line: t.line, col: t.col, name: t.value });
    }
  }

  return issues;
}

function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, '');
}

// Extract the balanced `{ ... }` body of a named function from source text
function extractFunctionBody(src, fnName) {
  const re = new RegExp(`function\\s+${fnName}\\s*\\([^)]*\\)\\s*\\{`);
  const m = re.exec(src);
  if (!m) return null;
  let i = m.index + m[0].length - 1;
  let d = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === '{') d++;
    else if (src[j] === '}') {
      d--;
      if (d === 0) return src.slice(i, j + 1);
    }
  }
  return null;
}

// Extract all string literals returned as `outcome: '...'` or passed as outcome argument to `advanceTarget(..., '...', ...)` inside a named engine function
function extractOutcomeLiterals(engineSrc, fnName) {
  const body = extractFunctionBody(engineSrc, fnName);
  if (!body) return new Set();
  const out = new Set();
  for (const m of body.matchAll(/outcome:\s*'([^']+)'/g)) out.add(m[1]);
  for (const m of body.matchAll(/advanceTarget\s*\([^,]+,[^,]+,[^,]+,\s*'([^']+)'/g)) out.add(m[1]);
  return out;
}

// Verify every `<varName>.<prop>` access in a scope block against allowed runtime keys
function checkVarPropertyAccesses(code, varName, allowedKeys, ctxLabel, errors) {
  const stdProto = new Set(['toString', 'valueOf', 'hasOwnProperty']);
  const re = new RegExp(`\\b${varName}\\.([A-Za-z_$][A-Za-z0-9_$]*)`, 'g');
  for (const m of code.matchAll(re)) {
    const prop = m[1];
    if (!allowedKeys.has(prop) && !stdProto.has(prop)) {
      errors.push(`Contract mismatch in ${ctxLabel}: "${varName}.${prop}" does not exist on returned object (valid keys: ${[...allowedKeys].sort().join(', ')})`);
    }
  }
}

export async function runStaticLint({ silent = false, overrideFiles = null } = {}) {
  const t0 = performance.now();
  const engine = await import(pathToFileURL(path.join(ROOT, 'src', 'engine.mjs')).href);
  const srcDir = path.join(ROOT, 'src');
  const files = walkMjs(srcDir);
  const readSource = (absPath) => {
    const rel = path.relative(ROOT, absPath);
    if (overrideFiles && rel in overrideFiles) return overrideFiles[rel];
    return fs.readFileSync(absPath, 'utf8');
  };

  const errors = [];
  let totalUndefChecks = 0;

  // 1. Lexical Scope Undeclared Identifier Scan (`no-undef`) across ALL src/**/*.mjs
  for (const full of files) {
    const rel = path.relative(ROOT, full);
    const src = readSource(full);
    const undefs = findUndeclaredIdentifiers(src, rel);
    totalUndefChecks++;
    for (const u of undefs) {
      errors.push(`Undeclared identifier "${u.name}" at ${u.file}:${u.line}:${u.col}`);
    }
  }

  // 2. Canonical Dartboard Bed-Code Guard (bans 'OBULL', 'SBULL', 'DBULL', 'S-1', 'S0', 'S21', etc. in code contexts)
  const BAD_BED_RE = /['"](OBULL|SBULL|DBULL|S0|D0|T0|S21|D21|T21|S-\d+)['"]/g;
  for (const full of files) {
    const rel = path.relative(ROOT, full);
    const stripped = stripComments(readSource(full));
    const lines = stripped.split('\n');
    lines.forEach((ln, idx) => {
      for (const m of ln.matchAll(BAD_BED_RE)) {
        const tok = m[1];
        // Allow internal ring tag checks (`ring === 'OBULL'`, `ring: 'OBULL'`) and explicit legacy compat check in grade3BeatClinicThrow
        if (tok === 'OBULL' && (/\bring\s*(?:===|!==|:)\s*['"]OBULL['"]/.test(ln) || /landedCode\s*===\s*['"]OBULL['"]/.test(ln))) {
          continue;
        }
        errors.push(`Non-canonical bed code "${tok}" at ${rel}:${idx + 1} (use canonical "25" or "BULL" and valid S1..S20/D1..D20/T1..T20)`);
      }
    });
  }

  // 3. Engine Return-Shape & Extra-Challenge State/Outcome Contract Verification
  const engineSrc = readSource(path.join(ROOT, 'src', 'engine.mjs'));
  const mainSrc = stripComments(readSource(path.join(ROOT, 'src', 'main.mjs')));

  const contracts = {
    preferredDoubleSetup: new Set(Object.keys(engine.preferredDoubleSetup(49, 'D16'))),
    getOneDartSetup62to70: new Set(Object.keys(engine.getOneDartSetup62to70(62))),
    getBogeyCoverInfo: new Set(Object.keys(engine.getBogeyCoverInfo(188))),
    resolveMatchDart: new Set(Object.keys(engine.resolveMatchDart(40, engine.parseBedCode('D20')))),
    resolveFinishMissStep: new Set(Object.keys(engine.resolveFinishMissStep(40, engine.parseBedCode('D20'), engine.parseBedCode('S20'), 1))),
    getRealOcheAdvice: new Set(Object.keys(engine.getRealOcheAdvice(129, 3, 'D20'))),
    summarizeDoubleInVisit: new Set(Object.keys(engine.summarizeDoubleInVisit([]))),
  };

  // Scan every `const <var> = <helperFn>(...)` in src/main.mjs and verify every `<var>.<prop>` inside its enclosing block!
  const helperNames = Object.keys(contracts);
  const assignRe = new RegExp(`\\b(?:const|let)\\s+([A-Za-z_$][A-Za-z0-9_$]*)\\s*=\\s*(${helperNames.join('|')})\\s*\\(`, 'g');
  let contractChecks = 0;
  for (const m of mainSrc.matchAll(assignRe)) {
    const varName = m[1];
    const fnName = m[2];
    // Find enclosing `{ ... }` block end starting from m.index
    let d = 0;
    let endIdx = mainSrc.length;
    for (let j = m.index; j < mainSrc.length; j++) {
      if (mainSrc[j] === '{') d++;
      else if (mainSrc[j] === '}') {
        if (d === 0) { endIdx = j; break; }
        d--;
      }
    }
    const slice = mainSrc.slice(m.index, endIdx);
    checkVarPropertyAccesses(slice, varName, contracts[fnName], `src/main.mjs (${fnName} -> ${varName})`, errors);
    contractChecks++;
  }

  // Extra Challenge State Keys & Outcome Enum Contract Lock (`bobs27`, `catch40`, `climb121`)
  const bobsKeys = new Set([
    ...Object.keys(engine.createBobs27State()),
    ...Object.keys(engine.stepBobs27Dart(engine.createBobs27State(), engine.parseBedCode('D1'))),
    ...Object.keys(engine.stepBobs27Dart(engine.createBobs27State(), engine.parseBedCode('MISS'))),
  ]);
  const catchInit = engine.createCatch40State({ sprintCount: 2, scores: [64, 70] });
  const catchHit = engine.stepCatch40Dart(catchInit, engine.parseBedCode('T16'));
  const catchOut = engine.stepCatch40Dart(catchHit, engine.parseBedCode('D8'));
  const catchKeys = new Set([
    ...Object.keys(catchInit),
    ...Object.keys(catchHit),
    ...Object.keys(catchOut),
  ]);
  const climbKeys = new Set([
    ...Object.keys(engine.createClimb121State()),
    ...Object.keys(engine.stepClimb121Dart(engine.createClimb121State(), engine.parseBedCode('T20'))),
    ...Object.keys(engine.stepClimb121Dart(
      engine.stepClimb121Dart(engine.stepClimb121Dart(engine.createClimb121State(), engine.parseBedCode('T20')), engine.parseBedCode('T11')),
      engine.parseBedCode('D14')
    )),
  ]);
  const proEvInit = engine.createProEvDrillState({ tier: 'county' });
  const proEvStep = engine.stepProEvDrillDart(proEvInit, engine.parseBedCode(proEvInit.currentCard.proBed));
  const proEvKeys = new Set([
    ...Object.keys(proEvInit),
    ...Object.keys(proEvStep),
  ]);
  const bobsOutcomes = extractOutcomeLiterals(engineSrc, 'stepBobs27Dart');
  const catchOutcomes = extractOutcomeLiterals(engineSrc, 'stepCatch40Dart');
  const climbOutcomes = extractOutcomeLiterals(engineSrc, 'stepClimb121Dart');
  const proEvOutcomes = new Set(['done', 'pro_ev', 'shortcut', 'miss']);

  const commitEcBody = extractFunctionBody(mainSrc, 'commitExtraChallengeDart');
  if (!commitEcBody) {
    errors.push('Could not locate commitExtraChallengeDart() in src/main.mjs for contract verification');
  } else {
    // Split into the 4 branches: bobs27, catch40, pro_ev, climb121
    const iCatch = commitEcBody.indexOf("id === 'catch40'");
    const iProEv = commitEcBody.indexOf("id === 'pro_ev'");
    const iClimb = commitEcBody.indexOf('stepClimb121Dart(');
    const bobsPart = iCatch > 0 ? commitEcBody.slice(0, iCatch) : '';
    const catchPart = iCatch > 0 && iProEv > iCatch ? commitEcBody.slice(iCatch, iProEv) : '';
    const proEvPart = iProEv > 0 && iClimb > iProEv ? commitEcBody.slice(iProEv, iClimb) : '';
    const climbPart = iClimb > 0 ? commitEcBody.slice(iClimb, commitEcBody.indexOf('throwDartTo(', iClimb)) : '';

    for (const [label, part, keys, outcomes] of [
      ['commitExtraChallengeDart/bobs27', bobsPart, bobsKeys, bobsOutcomes],
      ['commitExtraChallengeDart/catch40', catchPart, catchKeys, catchOutcomes],
      ['commitExtraChallengeDart/pro_ev', proEvPart, proEvKeys, proEvOutcomes],
      ['commitExtraChallengeDart/climb121', climbPart, climbKeys, climbOutcomes],
    ]) {
      checkVarPropertyAccesses(part, 'nextSt', keys, label, errors);
      checkVarPropertyAccesses(part, 'prevSt', keys, label, errors);
      for (const om of part.matchAll(/nextSt\.outcome\s*===\s*'([^']+)'/g)) {
        if (!outcomes.has(om[1])) {
          errors.push(`Dead outcome check in ${label}: nextSt.outcome === '${om[1]}' is never returned (valid: ${[...outcomes].join(', ')})`);
        }
      }
      contractChecks++;
    }
  }

  // Verify `updateHudStats()` extra-challenge label accesses match each challenge's exact state keys!
  const hudBody = extractFunctionBody(mainSrc, 'updateHudStats');
  if (hudBody) {
    const ecLineMatch = hudBody.match(/elPipLabel\.textContent\s*=\s*ec\.id\s*===\s*'bobs27'[\s\S]*?;/);
    if (ecLineMatch) {
      const expr = ecLineMatch[0];
      const parts = expr.split(/\n/);
      for (const ln of parts) {
        if (ln.includes("BOB'S 27")) checkVarPropertyAccesses(ln, 'st', bobsKeys, 'updateHudStats/bobs27', errors);
        else if (ln.includes('CATCH 40')) checkVarPropertyAccesses(ln, 'st', catchKeys, 'updateHudStats/catch40', errors);
        else if (ln.includes('PRO EV')) checkVarPropertyAccesses(ln, 'st', proEvKeys, 'updateHudStats/pro_ev', errors);
        else if (ln.includes('121 CLIMB')) checkVarPropertyAccesses(ln, 'st', climbKeys, 'updateHudStats/climb121', errors);
      }
      contractChecks++;
    }
  }

  // 4. Single-Source-of-Truth Rule Duplication Guard on src/main.mjs
  const BANNED_INLINE_RULES = [
    { re: /startScore\s*<=\s*180\b/, why: 'Use shared canVisitBust(startScore) instead of inline <= 180 (181 can bust via 180!)' },
    { re: /\b(?:rem|liveAfter)\s*>=\s*179\s*&&\s*(?:rem|liveAfter)\s*<=\s*189\b/, why: 'Use shared isBogeyWatchScore(score) instead of inline 179..189 (180/181/184/187 are not bogey watch!)' },
    { re: /\bconst\s+sD16\s*=\s*rem\s*-\s*32\b/, why: 'Use shared preferredDoubleSetup(rem, favDouble) instead of inline rem - 32/36' },
  ];
  for (const rule of BANNED_INLINE_RULES) {
    if (rule.re.test(mainSrc)) {
      errors.push(`Single-source-of-truth rule violation in src/main.mjs: ${rule.why}`);
    }
  }

  const ms = Math.round(performance.now() - t0);
  if (errors.length > 0) {
    const err = new Error(`Static lint found ${errors.length} issue(s):\n  - ${errors.join('\n  - ')}`);
    err.issues = errors;
    throw err;
  }
  if (!silent) {
    console.log(`PASS [Layer 2 Static Lint]: ${totalUndefChecks} ES modules scanned (0 undeclared ids, 0 bad bed codes, ${contractChecks} return-shape/outcome contracts & single-source rules verified in ${ms}ms)`);
  }
  return { totalUndefChecks, contractChecks, ms };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runStaticLint().catch(err => {
    console.error('STATIC LINT FAILED:', err.message || err);
    process.exit(1);
  });
}
