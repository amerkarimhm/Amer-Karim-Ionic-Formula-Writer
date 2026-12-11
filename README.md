# Amer Karim - Ionic Formula Writer

Write the formula of an ionic compound the way the exam asks for it: pick the cation and the anion,
cross the charges, reduce them, bracket a polyatomic group when it is taken more than once, and read
back the name and the formula mass.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **Cross the charges**: Ca(2+) with Cl(-) gives `CaCl2`, Al(3+) with SO4(2-) gives `Al2(SO4)3`,
  Ca(2+) with OH(-) gives `Ca(OH)2`, NH4(+) with SO4(2-) gives `(NH4)2SO4`.
- **The name** in English and in Arabic, keeping the roman numeral for copper(II) and iron(III).
- **The check that matters**: the positive and negative charge are both shown and the net charge comes
  out zero for every pair in the table.
- **Formula mass** from the course-sheet atomic masses, and the atom count read back out of the
  finished formula.
- **The ion table** the page knows, so nothing is guessed off-screen.
- Refusals: an ion that is not in the table and a formula with an unclosed bracket raise a clear
  message instead of a made-up answer.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the ion tables, the crossing and the formula reader, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/ionic.test.mjs` - the suite.

## License

MIT, Amer Karim.