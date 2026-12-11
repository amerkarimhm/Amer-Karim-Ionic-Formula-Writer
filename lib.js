// Amer Karim Ionic Formula Writer - build the formula and the name from the two ions (no DOM)
(function (root) {
  'use strict';

  // Relative atomic masses from the course sheet
  var ELEMENTS = {
    H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, P: 31, S: 32,
    Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 63.5, Zn: 65, Ag: 108, Ba: 137, Pb: 207, Br: 80, I: 127
  };

  // The ions the course works with. poly: the group must be bracketed when it is taken more than once
  var CATIONS = [
    { id: 'Na', symbol: 'Na', charge: 1, nameEn: 'sodium', nameAr: 'صوديوم', poly: false },
    { id: 'K', symbol: 'K', charge: 1, nameEn: 'potassium', nameAr: 'بوتاسيوم', poly: false },
    { id: 'Ag', symbol: 'Ag', charge: 1, nameEn: 'silver', nameAr: 'فضة', poly: false },
    { id: 'NH4', symbol: 'NH4', charge: 1, nameEn: 'ammonium', nameAr: 'أمونيوم', poly: true },
    { id: 'Mg', symbol: 'Mg', charge: 2, nameEn: 'magnesium', nameAr: 'ماغنسيوم', poly: false },
    { id: 'Ca', symbol: 'Ca', charge: 2, nameEn: 'calcium', nameAr: 'كالسيوم', poly: false },
    { id: 'Ba', symbol: 'Ba', charge: 2, nameEn: 'barium', nameAr: 'باريوم', poly: false },
    { id: 'Zn', symbol: 'Zn', charge: 2, nameEn: 'zinc', nameAr: 'زنك', poly: false },
    { id: 'Cu2', symbol: 'Cu', charge: 2, nameEn: 'copper(II)', nameAr: 'نحاس II', poly: false },
    { id: 'Fe2', symbol: 'Fe', charge: 2, nameEn: 'iron(II)', nameAr: 'حديد II', poly: false },
    { id: 'Fe3', symbol: 'Fe', charge: 3, nameEn: 'iron(III)', nameAr: 'حديد III', poly: false },
    { id: 'Al', symbol: 'Al', charge: 3, nameEn: 'aluminium', nameAr: 'ألومنيوم', poly: false }
  ];

  var ANIONS = [
    { id: 'Cl', symbol: 'Cl', charge: 1, nameEn: 'chloride', nameAr: 'كلوريد', poly: false },
    { id: 'Br', symbol: 'Br', charge: 1, nameEn: 'bromide', nameAr: 'بروميد', poly: false },
    { id: 'I', symbol: 'I', charge: 1, nameEn: 'iodide', nameAr: 'يوديد', poly: false },
    { id: 'OH', symbol: 'OH', charge: 1, nameEn: 'hydroxide', nameAr: 'هيدروكسيد', poly: true },
    { id: 'NO3', symbol: 'NO3', charge: 1, nameEn: 'nitrate', nameAr: 'نترات', poly: true },
    { id: 'HCO3', symbol: 'HCO3', charge: 1, nameEn: 'hydrogencarbonate', nameAr: 'بيكربونات', poly: true },
    { id: 'O', symbol: 'O', charge: 2, nameEn: 'oxide', nameAr: 'أكسيد', poly: false },
    { id: 'S', symbol: 'S', charge: 2, nameEn: 'sulphide', nameAr: 'كبريتيد', poly: false },
    { id: 'SO4', symbol: 'SO4', charge: 2, nameEn: 'sulphate', nameAr: 'كبريتات', poly: true },
    { id: 'CO3', symbol: 'CO3', charge: 2, nameEn: 'carbonate', nameAr: 'كربونات', poly: true },
    { id: 'PO4', symbol: 'PO4', charge: 3, nameEn: 'phosphate', nameAr: 'فوسفات', poly: true }
  ];

  function findIon(list, id) {
    var key = String(id || '').trim();
    for (var i = 0; i < list.length; i++) if (list[i].id === key || list[i].symbol === key) return list[i];
    throw new Error('الأيون ' + id + ' مش في الجدول');
  }
  function cation(id) { return findIon(CATIONS, id); }
  function anion(id) { return findIon(ANIONS, id); }

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }

  // Cross the charges and reduce, so Ca(2+) with Cl(-) gives CaCl2
  function crossFormula(cationId, anionId) {
    var c = cation(cationId);
    var a = anion(anionId);
    var g = gcd(c.charge, a.charge);
    var cCount = a.charge / g;
    var aCount = c.charge / g;
    var cPart = c.symbol + (cCount > 1 ? cCount : '');
    if (c.poly && cCount > 1) cPart = '(' + c.symbol + ')' + cCount;
    var aPart = a.symbol + (aCount > 1 ? aCount : '');
    if (a.poly && aCount > 1) aPart = '(' + a.symbol + ')' + aCount;
    return {
      formula: cPart + aPart,
      cationCount: cCount,
      anionCount: aCount,
      positiveCharge: c.charge * cCount,
      negativeCharge: a.charge * aCount,
      nameEn: c.nameEn + ' ' + a.nameEn,
      nameAr: a.nameAr + ' ' + c.nameAr
    };
  }

  // How many of each element the formula holds, read back out of the crossed formula
  function countAtoms(formula) {
    var text = String(formula || '');
    var counts = {};
    var i = 0;
    function number() {
      var start = i;
      while (i < text.length && /[0-9]/.test(text[i])) i++;
      return start === i ? 1 : Number(text.slice(start, i));
    }
    function group() {
      var inner = {};
      function add(sym, n) { inner[sym] = (inner[sym] || 0) + n; }
      while (i < text.length) {
        var ch = text[i];
        if (ch === '(') {
          i++;
          var sub = group();
          if (text[i] !== ')') throw new Error('قوس مش مقفول في ' + text);
          i++;
          var mult = number();
          Object.keys(sub).forEach(function (k) { add(k, sub[k] * mult); });
        } else if (ch === ')') {
          return inner;
        } else if (/[A-Z]/.test(ch)) {
          var sym = ch; i++;
          while (i < text.length && /[a-z]/.test(text[i])) { sym += text[i]; i++; }
          if (!ELEMENTS[sym]) throw new Error('العنصر ' + sym + ' مش في الجدول');
          add(sym, number());
        } else {
          throw new Error('حرف مش متوقع في الصيغة: ' + ch);
        }
      }
      return inner;
    }
    counts = group();
    return counts;
  }

  function formulaMass(formula) {
    var counts = countAtoms(formula);
    var total = 0;
    Object.keys(counts).forEach(function (sym) { total += ELEMENTS[sym] * counts[sym]; });
    if (!(total > 0)) throw new Error('الصيغة ' + formula + ' مفيهاش ذرات معروفة');
    return total;
  }

  // The charge on the formula, which must be zero for a neutral compound
  function netCharge(cationId, anionId) {
    var f = crossFormula(cationId, anionId);
    return f.positiveCharge - f.negativeCharge;
  }

  function listCations() { return CATIONS.map(function (c) { return { id: c.id, label: c.nameAr + ' (' + c.symbol + (c.charge > 1 ? c.charge + '+' : '+') + ')' }; }); }
  function listAnions() { return ANIONS.map(function (a) { return { id: a.id, label: a.nameAr + ' (' + a.symbol + (a.charge > 1 ? a.charge + '-' : '-') + ')' }; }); }

  var api = {
    ELEMENTS: ELEMENTS,
    CATIONS: CATIONS,
    ANIONS: ANIONS,
    cation: cation,
    anion: anion,
    crossFormula: crossFormula,
    countAtoms: countAtoms,
    formulaMass: formulaMass,
    netCharge: netCharge,
    listCations: listCations,
    listAnions: listAnions
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Ionic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);