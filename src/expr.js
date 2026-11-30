// Arithmetic typed into a number field: "100 + 200", "12 * 10 - 5", "(3 + 4) * 160",
// "9000 / 200", "2^10", "-5 + 20". Numbers with a decimal dot or comma ("4.5", "4,5") and spaces
// between groups of three digits ("12 000"); + − × ÷ in
// any common spelling (* x × ·, / ÷ :, - −); brackets; a sign before a number or bracket; ^ for
// powers (right to left: 2^3^2 = 2^9). Read by a small parser, never run as code. The value, or
// null when the text isn't a whole expression or its value isn't a finite number (2 / 0).
export function evaluate(text) {
  const src = String(text)
    .replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, "$1") // "1 000", as the site writes numbers in some languages
    .replace(/[×xX·]/g, "*").replace(/[÷:]/g, "/").replace(/[−–]/g, "-").replace(/,/g, ".");
  const tokens = [];
  for (let i = 0; i < src.length;) {
    const c = src[i];
    if (c === " " || c === "\t" || c === " " || c === " ") { i++; continue; }
    if ("+-*/^()".includes(c)) { tokens.push(c); i++; continue; }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i));
    if (!m) return null;
    tokens.push(Number(m[1]));
    i += m[1].length;
  }
  if (!tokens.length) return null;
  let at = 0;
  const peek = () => tokens[at];
  // sum := product (("+" | "-") product)*
  const sum = () => {
    let v = product();
    while (peek() === "+" || peek() === "-") { const op = tokens[at++]; const r = product(); v = op === "+" ? v + r : v - r; }
    return v;
  };
  // product := signed (("*" | "/") signed)*
  const product = () => {
    let v = signed();
    while (peek() === "*" || peek() === "/") { const op = tokens[at++]; const r = signed(); v = op === "*" ? v * r : v / r; }
    return v;
  };
  // signed := ("+" | "-") signed | power
  const signed = () => {
    if (peek() === "-") { at++; return -signed(); }
    if (peek() === "+") { at++; return signed(); }
    return power();
  };
  // power := atom ("^" signed)?
  const power = () => {
    const base = atom();
    if (peek() === "^") { at++; return base ** signed(); }
    return base;
  };
  // atom := number | "(" sum ")"
  const atom = () => {
    const t = tokens[at++];
    if (typeof t === "number") return t;
    if (t === "(") {
      const v = sum();
      if (tokens[at++] !== ")") throw new Error("no closing bracket");
      return v;
    }
    throw new Error("a number was expected");
  };
  try {
    const v = sum();
    if (at !== tokens.length) return null;
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

// Whether the text is more than a plain number (so a field shows what it comes to)
export const isExpression = (text) => /[-+*/^()×xX·÷:−–]/.test(String(text).trim().replace(/^[-−–]?\s*/, ""));
