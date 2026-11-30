import { useEffect, useRef, useState } from "react";
import { evaluate, isExpression } from "../expr.js";
import { useT } from "../i18n/index.js";

// A number field you can clear while typing. It reports a value only when the text
// is a valid number inside [min, max]; if you leave it empty or invalid, it falls back
// to `fallback` (default: min) when it loses focus.
//
// With `expr`, it also takes arithmetic ("100 + 200", "12 × 160 - 40", "(3 + 4) * 10"; see
// expr.js): while you type, what it comes to shows at the field's end ("= 300"), and on Enter or
// leaving the field the text becomes that number.
export default function NumberInput({ value, onChange, min = 0, max = Infinity, fallback, integer = true, expr = false, className = "", ...rest }) {
  const [text, setText] = useState(value == null ? "" : String(value));
  const [focused, setFocused] = useState(false);
  const locale = useT()?.numberLocale;
  const editing = useRef(false);

  // Follow outside changes (presets, imports) when the person isn't typing here
  useEffect(() => {
    if (!editing.current) setText(value == null ? "" : String(value));
  }, [value]);

  const parse = (s) => {
    if (String(s).trim() === "") return null;
    let v = expr ? evaluate(s) : Number(s);
    if (v == null || !Number.isFinite(v)) return null;
    v = Math.round(v * 1e9) / 1e9; // 0.29 * 100 is 28.999…: count it as 29
    return integer ? Math.floor(v) : v;
  };
  const settle = () => {
    let v = parse(text);
    // an unfinished sum ("1200 +") keeps the last good value; an empty field takes the fallback
    if (v == null) v = expr && String(text).trim() !== "" && value != null ? value : fallback ?? min;
    v = Math.min(max, Math.max(min, v));
    setText(String(v));
    if (v !== value) onChange(v);
  };

  // what an expression being typed comes to (null: not a whole expression yet)
  const preview = expr && focused && isExpression(text) ? parse(text) : undefined;
  const input = (
    <input
      type={expr ? "text" : "number"}
      inputMode={expr ? undefined : integer ? "numeric" : "decimal"}
      autoComplete={expr ? "off" : undefined}
      spellCheck={expr ? false : undefined}
      min={!expr && Number.isFinite(min) ? min : undefined}
      max={!expr && Number.isFinite(max) ? max : undefined}
      className={`${className}${preview !== undefined ? " has-preview" : ""}`}
      {...rest}
      value={text}
      onFocus={() => { editing.current = true; setFocused(true); }}
      onChange={(e) => {
        setText(e.target.value);
        const v = parse(e.target.value);
        if (v != null && v >= min && v <= max && v !== value) onChange(v);
      }}
      onKeyDown={expr ? (e) => { if (e.key === "Enter") settle(); } : undefined}
      onBlur={() => {
        // Alt-tab or another tab: the window lost focus, not the field. Keep the sum as typed (the
        // browser gives the field its focus back on return), so you can go and look up numbers.
        if (expr && (!document.hasFocus() || document.hidden)) return;
        editing.current = false;
        setFocused(false);
        settle();
      }}
    />
  );
  if (!expr) return input;
  return (
    <span className="expr-field">
      {input}
      {preview !== undefined && (
        <span className={`expr-preview${preview == null ? " is-bad" : ""}`} aria-live="polite">
          {preview == null ? "= ?" : `= ${preview.toLocaleString(locale)}`}
        </span>
      )}
    </span>
  );
}
