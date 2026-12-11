import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const I = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("charges are crossed and reduced, so one of each gives one of each", () => {
  assert.equal(I.crossFormula("Na", "Cl").formula, "NaCl");
  assert.equal(I.crossFormula("K", "I").formula, "KI");
  assert.equal(I.crossFormula("Na", "Cl").nameEn, "sodium chloride");
});

test("a divalent metal with a monovalent anion takes two anions", () => {
  const f = I.crossFormula("Ca", "Cl");
  assert.equal(f.formula, "CaCl2");
  assert.equal(f.cationCount, 1);
  assert.equal(f.anionCount, 2);
  assert.equal(I.crossFormula("Mg", "NO3").formula, "Mg(NO3)2", "a polyatomic group is bracketed");
});

test("a trivalent metal and a divalent anion reduce to the smallest whole numbers", () => {
  assert.equal(I.crossFormula("Al", "SO4").formula, "Al2(SO4)3");
  assert.equal(I.crossFormula("Al", "O").formula, "Al2O3");
  assert.equal(I.crossFormula("Fe3", "O").formula, "Fe2O3");
  assert.equal(I.crossFormula("Fe3", "O").nameEn, "iron(III) oxide", "the roman numeral stays in the name");
});

test("a monovalent cation with a divalent anion needs two cations", () => {
  assert.equal(I.crossFormula("Na", "SO4").formula, "Na2SO4");
  assert.equal(I.crossFormula("NH4", "SO4").formula, "(NH4)2SO4");
  assert.equal(I.crossFormula("Ca", "OH").formula, "Ca(OH)2");
  assert.equal(I.crossFormula("Ca", "OH").nameAr, "هيدروكسيد كالسيوم");
});

test("the formula is neutral, whatever the two charges were", () => {
  const pairs = [["Na", "Cl"], ["Ca", "Cl"], ["Al", "SO4"], ["Ca", "OH"], ["Fe3", "PO4"], ["NH4", "CO3"], ["Cu2", "CO3"]];
  pairs.forEach(([c, a]) => assert.equal(I.netCharge(c, a), 0, `${c} with ${a} must come out neutral`));
});

test("the formula mass of each crossed formula is the course-sheet value", () => {
  close(I.formulaMass("NaCl"), 58.5, 1e-9, "sodium chloride");
  close(I.formulaMass("CaCl2"), 111, 1e-9, "calcium chloride");
  close(I.formulaMass("Al2(SO4)3"), 342, 1e-9, "aluminium sulphate");
  close(I.formulaMass("Ca(OH)2"), 74, 1e-9, "calcium hydroxide");
  close(I.formulaMass("(NH4)2SO4"), 132, 1e-9, "ammonium sulphate");
});

test("the atoms are read back out of the formula", () => {
  assert.deepEqual(I.countAtoms("Ca(OH)2"), { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(I.countAtoms("Al2(SO4)3"), { Al: 2, S: 3, O: 12 });
  assert.deepEqual(I.countAtoms("NaCl"), { Na: 1, Cl: 1 });
});

test("an ion that is not in the table is refused, not guessed", () => {
  assert.throws(() => I.cation("Xx"), /مش في الجدول/);
  assert.throws(() => I.anion("Cl2"), /مش في الجدول/);
  assert.throws(() => I.formulaMass("(H2O"), /قوس مش مقفول/);
});

test("the lists the page fills its menus from are complete", () => {
  assert.equal(I.listCations().length, I.CATIONS.length);
  assert.equal(I.listAnions().length, I.ANIONS.length);
  assert.ok(I.listCations().every(c => typeof c.label === "string" && c.label.length > 3));
});