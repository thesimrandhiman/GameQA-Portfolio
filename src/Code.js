import React from "react";

const TOKENS = /(\/\/.*$|"[^"]*"|`[^`]*`|\b(?:test|async|await|const|for|of|return|expect)\b)/g;
const kind = (t) => (t.startsWith("//") ? "note" : /^["`]/.test(t) ? "text" : "word");

// Shows a piece of test code. Lines listed in `marked` are picked out.
export default function Code({ children, label, marked = [] }) {
  return (
    <pre className="code" tabIndex={0} aria-label={label}>
      <code>
        {children.split("\n").map((line, i) => (
          <span key={i} className={marked.includes(i) ? "line marked" : "line"}>
            {line.split(TOKENS).map((t, j) =>
              j % 2 ? (
                <span key={j} className={`code-${kind(t)}`}>
                  {t}
                </span>
              ) : (
                t
              ),
            )}
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  );
}
