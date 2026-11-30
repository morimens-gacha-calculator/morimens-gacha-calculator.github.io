// Arithmetic in number fields (src/expr.js)
import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, isExpression } from "../src/expr.js";

test("the four operations, brackets, signs and powers, in the usual order", () => {
  const cases = {
    "100 + 200": 300, "300 - 120": 180, "12 * 10": 120, "9000 / 200": 45, "100+200*3": 700, "(100+200)*3": 900,
    "2^10": 1024, "2^3^2": 512, "-5 + 20": 15, "-(3 + 4) * 2": -14, "--4": 4, "+7": 7, "-2^2": -4, "2^-1": 0.5,
    "10 - 4 - 3": 3, "100 / 4 / 5": 5, "((1))": 1, " 42 ": 42, "0.5 * 4": 2, ".5 + .5": 1, "7.": 7,
  };
  for (const [text, want] of Object.entries(cases)) assert.equal(evaluate(text), want, text);
});

test("the other spellings: × x · ÷ : − and a decimal comma", () => {
  const cases = { "12 × 10": 120, "12x10": 120, "12 X 10": 120, "3 · 4": 12, "90 ÷ 3": 30, "90 : 3": 30, "50 − 8": 42, "50 – 8": 42, "4,5 * 2": 9, "1 000 + 1": 1001 };
  for (const [text, want] of Object.entries(cases)) assert.equal(evaluate(text), want, text);
});

test("not an expression, or no finite value: null", () => {
  for (const text of ["", "   ", "abc", "1 +", "* 2", "(1 + 2", "1 + 2)", "1 2", "2 / 0", "0 / 0", "1e5", "10^400", "1..2", "Infinity", "1 +* 2"]) {
    assert.equal(evaluate(text), null, JSON.stringify(text));
  }
});

test("a plain number isn't shown as an expression", () => {
  for (const t of ["300", " 42 ", "-5", "4.5", "4,5"]) assert.equal(isExpression(t), false, t);
  for (const t of ["100 + 200", "-5 + 1", "2^3", "(4)", "3x2", "8 ÷ 2"]) assert.equal(isExpression(t), true, t);
});
