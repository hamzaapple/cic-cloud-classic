import React from "react";

const CONTROL_KEYWORDS = new Set([
  "if",
  "else",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "for",
  "foreach",
  "while",
  "do",
  "return",
  "try",
  "catch",
  "finally",
  "throw",
  "using",
  "namespace",
  "new",
  "in",
  "sizeof",
  "typeof",
  "async",
  "await",
  "yield",
]);

const TYPE_AND_MOD_KEYWORDS = new Set([
  "void",
  "int",
  "long",
  "short",
  "unsigned",
  "signed",
  "float",
  "double",
  "decimal",
  "char",
  "string",
  "bool",
  "_Bool",
  "const",
  "static",
  "readonly",
  "var",
  "object",
  "class",
  "struct",
  "interface",
  "enum",
  "public",
  "private",
  "protected",
  "internal",
  "virtual",
  "override",
  "abstract",
  "sealed",
  "partial",
  "ref",
  "out",
  "params",
  "this",
  "base",
  "get",
  "set",
  "true",
  "false",
  "null",
  "NULL",
]);

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^[ \t]*#[ \t]*(?:include|define|ifdef|ifndef|endif|pragma)\b[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[fFlLuUmM]?\b|\b[A-Za-z_]\w*\b(?=\s*\()|\b[A-Za-z_]\w*\b)/gm;

function renderStringLiteral(lit: string, keyPrefix: string): React.ReactNode {
  // Highlight C printf format specifiers (%d, %.2f, %s) & escape sequences (\n, \t) inside string literals
  const parts = lit.split(/(%(?:[-+ #0]*\d*(?:\.\d+)?(?:hh|h|ll|l|z|L)?[diuoxXfFeEgGcsp]|%)|\\[ntr\\"'\a0])/g);
  if (parts.length === 1) {
    return (
      <span key={keyPrefix} className="text-amber-300">
        {lit}
      </span>
    );
  }
  return (
    <span key={keyPrefix} className="text-amber-300">
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="text-cyan-300 font-semibold">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </span>
  );
}

function highlightLine(line: string, lineIdx: number): React.ReactNode[] {
  if (!line) return [" "];
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_RE.exec(line)) !== null) {
    const start = match.index;
    const tok = match[0];
    if (start > lastIndex) {
      nodes.push(line.slice(lastIndex, start));
    }

    const k = `${lineIdx}-${start}`;
    if (tok.startsWith("//") || tok.startsWith("/*")) {
      nodes.push(
        <span key={k} className="text-slate-400 italic">
          {tok}
        </span>
      );
    } else if (/^[ \t]*#/.test(tok)) {
      nodes.push(
        <span key={k} className="text-fuchsia-400">
          {tok}
        </span>
      );
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      nodes.push(renderStringLiteral(tok, k));
    } else if (/^\d/.test(tok)) {
      nodes.push(
        <span key={k} className="text-violet-300">
          {tok}
        </span>
      );
    } else if (CONTROL_KEYWORDS.has(tok)) {
      nodes.push(
        <span key={k} className="text-pink-400 font-semibold">
          {tok}
        </span>
      );
    } else if (TYPE_AND_MOD_KEYWORDS.has(tok)) {
      nodes.push(
        <span key={k} className="text-sky-400 font-semibold">
          {tok}
        </span>
      );
    } else if (line[start + tok.length] === "(" || /^\s*\(/.test(line.slice(start + tok.length))) {
      nodes.push(
        <span key={k} className="text-yellow-200">
          {tok}
        </span>
      );
    } else {
      nodes.push(tok);
    }

    lastIndex = start + tok.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes;
}

interface HighlightedCodeBlockProps {
  code: string;
  showLineNumbers?: boolean;
  className?: string;
}

/**
 * Lightweight, zero-dependency syntax-highlighted code viewer for C & C#.
 * Uses a clean VS Code / GitHub Dark palette with non-selectable line numbers.
 */
export function HighlightedCodeBlock({
  code,
  showLineNumbers = true,
  className = "",
}: HighlightedCodeBlockProps) {
  const lines = code.replace(/\r\n/g, "\n").split("\n");
  // Trim trailing empty line if present
  if (lines.length > 1 && lines[lines.length - 1] === "") {
    lines.pop();
  }
  const showGutter = showLineNumbers && lines.length >= 2;

  return (
    <pre
      dir="ltr"
      className={`rounded-xl bg-[#0d1117] text-[#e6edf3] p-3.5 text-xs sm:text-[13px] font-mono overflow-x-auto leading-relaxed ${className}`}
    >
      <code className="block">
        {lines.map((line, i) => (
          <div key={i} className="flex">
            {showGutter && (
              <span
                aria-hidden="true"
                className="select-none w-7 pe-3 text-right text-slate-600 shrink-0 text-[11px] leading-relaxed"
              >
                {i + 1}
              </span>
            )}
            <span className="flex-1 whitespace-pre">{highlightLine(line, i)}</span>
          </div>
        ))}
      </code>
    </pre>
  );
}
