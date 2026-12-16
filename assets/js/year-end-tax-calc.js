/* ============================================================
   2026년 귀속 연말정산 모의 계산 — 계산 로직만 담당
   금액 단위: 만원 (내부 계산), 화면 표시는 원 단위로 환산
   기준일: 2026-12-17 (2026년 귀속 · 2027년 1~2월 정산 기준)

   근거
   - 4대보험 요율: 4대사회보험 정보연계센터 2026년 기준, 국민연금공단 안내
     국민연금 9.5%(근로자 4.75%) · 건강보험 7.19%(3.595%)
     장기요양 0.9448%(건강보험료의 13.14%) · 고용보험 실업급여 1.8%(0.9%)
     국민연금 기준소득월액 상한 659만원(2026.7.1~2027.6.30)
   - 근로소득공제: 소득세법 제47조 (한도 2,000만원)
   - 신용카드 등: 조세특례제한법 제126조의2 (2026년 개정 반영)
   - 세율: 소득세법 제55조 / 근로소득세액공제: 제59조
   - 연금계좌: 제59조의3 / 특별세액공제: 제59조의4 / 자녀: 제59조의2
   - 월세: 조세특례제한법 제95조의2
   요율·한도가 바뀌면 아래 CAPS를 고치면 된다.
   ============================================================ */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.YearEndTaxCalc = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CAPS = {
    rates2026: { np: 4.75, hi: 3.595, ltc: 13.14, ei: 0.9 }, // 근로자 부담 %
    npCapMonth: 659,        // 국민연금 기준소득월액 상한(만원)
    earnedDedCap: 2000,     // 근로소득공제 한도(만원)
    personalBase: 150,      // 기본공제 1명당
    seniorAdd: 100,         // 경로우대(70세 이상)
    disabledAdd: 200,       // 장애인
    deductionCap: 2500,     // 소득공제 종합한도
    cardMinRate: 0.25,      // 최저사용금액 25%
    pensionSavingsCap: 600, // 연금저축 한도
    pensionTotalCap: 900,   // 연금저축+IRP 한도
    insuranceCap: 100,      // 보장성보험료 한도
    medicalCap: 700,        // 일반 의료비 한도
    eduMinorCap: 300,       // 취학전·초중고 1명당 한도
    eduCollegeCap: 900,     // 대학생 1명당 한도
    donationLine: 1000,     // 기부금 15%/30% 경계
    rentCap: 1000,          // 월세 한도
    rentIncomeLimit: 8000,  // 월세 공제 총급여 상한
    rentHighRate: 5500,     // 월세 17% 총급여 상한
    standardCredit: 13      // 표준세액공제
  };

  /* ---------- 4대보험 (연간, 만원) ---------- */
  function insurances(gross, rates, useNpCap) {
    rates = rates || CAPS.rates2026;
    var monthly = gross > 0 ? gross / 12 : 0;
    var npBase = monthly;
    if (useNpCap !== false && monthly > CAPS.npCapMonth) npBase = CAPS.npCapMonth;
    var np = npBase * rates.np / 100 * 12;
    var hi = monthly * rates.hi / 100 * 12;
    var ltc = hi * rates.ltc / 100;
    var ei = monthly * rates.ei / 100 * 12;
    return {
      monthly: monthly, npBase: npBase,
      np: np, hi: hi, ltc: ltc, ei: ei,
      total: np + hi + ltc + ei
    };
  }

  /* ---------- 근로소득공제 (소득세법 제47조) ---------- */
  function earnedDeduction(gross) {
    var d;
    if (gross <= 500) d = gross * 0.7;
    else if (gross <= 1500) d = 350 + (gross - 500) * 0.4;
    else if (gross <= 4500) d = 750 + (gross - 1500) * 0.15;
    else if (gross <= 10000) d = 1200 + (gross - 4500) * 0.05;
    else d = 1475 + (gross - 10000) * 0.02;
    return Math.min(d, CAPS.earnedDedCap);
  }

  /* ---------- 신용카드 등 사용금액 소득공제 (조특법 제126조의2) ---------- */
  function cardDeduction(gross, s, d, t, p, c, kids) {
    var total = s + d + t + p + c;
    var minimum = gross * CAPS.cardMinRate;
    var out = { total: total, minimum: minimum, over: 0, limit: 0, extra: 0, calc: 0, amount: 0 };
    if (total <= minimum || gross <= 0) return out;
    out.over = total - minimum;
    var base, sub;
    if (gross <= 7000) {
      base = t * 0.4 + p * 0.4 + c * 0.3 + d * 0.3 + s * 0.15;
      if (minimum <= s) sub = minimum * 0.15;
      else if (minimum <= s + d + c) sub = s * 0.15 + (minimum - s) * 0.3;
      else sub = s * 0.15 + (d + c) * 0.3 + (minimum - s - d - c) * 0.4;
    } else {
      base = t * 0.4 + p * 0.4 + d * 0.3 + s * 0.15;
      if (minimum <= s) sub = minimum * 0.15;
      else if (minimum <= s + d) sub = s * 0.15 + (minimum - s) * 0.3;
      else sub = s * 0.15 + d * 0.3 + (minimum - s - d) * 0.4;
    }
    var calc = Math.max(0, base - sub);
    var limit;
    if (gross <= 7000) limit = 300 + (kids === 1 ? 50 : kids >= 2 ? 100 : 0);
    else limit = 250 + (kids === 1 ? 25 : kids >= 2 ? 50 : 0);
    var fixed = Math.min(calc, limit);
    var pool = t * 0.4 + p * 0.4 + (gross <= 7000 ? c * 0.3 : 0);
    var poolCap = gross <= 7000 ? 300 : 200;
    var extra = Math.min(Math.max(0, calc - limit), pool, poolCap);
    out.calc = calc; out.limit = limit; out.extra = extra;
    out.amount = fixed + extra;
    return out;
  }

  /* ---------- 기본세율 (소득세법 제55조) ---------- */
  var BRACKETS = [
    { cap: 1400, rate: 0.06, sub: 0 },
    { cap: 5000, rate: 0.15, sub: 84 },
    { cap: 8800, rate: 0.24, sub: 624 },
    { cap: 15000, rate: 0.35, sub: 1536 },
    { cap: 30000, rate: 0.38, sub: 3706 },
    { cap: 50000, rate: 0.40, sub: 9406 },
    { cap: 100000, rate: 0.42, sub: 17406 },
    { cap: Infinity, rate: 0.45, sub: 38406 }
  ];

  function incomeTax(base) {
    if (base <= 0) return 0;
    for (var i = 0; i < BRACKETS.length; i++) {
      if (base <= BRACKETS[i].cap) return Math.max(0, base * BRACKETS[i].rate - BRACKETS[i].sub);
    }
    return 0;
  }

  /* ---------- 근로소득세액공제 (소득세법 제59조) ---------- */
  function earnedTaxCredit(tax, gross) {
    if (tax <= 0) return 0;
    var credit = tax <= 130 ? tax * 0.55 : 71.5 + (tax - 130) * 0.3;
    var cap;
    if (gross <= 3300) cap = 74;
    else if (gross <= 7000) cap = Math.max(66, 74 - (gross - 3300) * 0.008);
    else if (gross <= 12000) cap = Math.max(50, 66 - (gross - 7000) * 0.005);
    else cap = Math.max(20, 50 - (gross - 12000) * 0.005);
    return Math.min(credit, cap);
  }

  function num(v) { var n = Number(v); return isFinite(n) && n > 0 ? n : 0; }

  /* ---------- 전체 계산 ---------- */
  function calcAll(input) {
    var gross = num(input.gross);
    var rates = input.rates || CAPS.rates2026;
    var ins = insurances(gross, rates, input.useNpCap);
    var earnedDed = earnedDeduction(gross);
    var earnedIncome = Math.max(0, gross - earnedDed);

    var people = Math.max(1, num(input.people) || 1);
    var kids = num(input.kids);
    var personal = people * CAPS.personalBase + num(input.seniors) * CAPS.seniorAdd + num(input.disabled) * CAPS.disabledAdd;

    var pensionDed = ins.np;
    var specialDed = ins.hi + ins.ltc + ins.ei;

    var card = cardDeduction(gross, num(input.cardS), num(input.cardD), num(input.cardT), num(input.cardP), num(input.cardC), kids);
    var otherDed = card.amount;
    var overLimit = Math.max(0, otherDed - CAPS.deductionCap);
    var deduction = personal + pensionDed + specialDed + otherDed - overLimit;
    if (deduction > earnedIncome) deduction = earnedIncome;
    var taxBase = Math.max(0, earnedIncome - deduction);
    var tax = incomeTax(taxBase);

    /* --- 세액공제 --- */
    var cEarned = earnedTaxCredit(tax, gross);
    var cChild = kids === 0 ? 0 : (kids === 1 ? 25 : kids === 2 ? 55 : 55 + 40 * (kids - 2));
    var birthAmounts = { none: 0, first: 30, second: 50, third: 70 };
    var cBirth = birthAmounts[input.birth] || 0;

    var pensionBase = Math.min(num(input.pension), CAPS.pensionSavingsCap) + num(input.irp);
    pensionBase = Math.min(pensionBase, CAPS.pensionTotalCap);
    var cPension = pensionBase * (gross <= 5500 ? 0.15 : 0.12);

    var cInsurance = Math.min(num(input.insurance), CAPS.insuranceCap) * 0.12;

    var threshold = gross * 0.03;
    var medGeneral = num(input.medGeneral);
    var medSpecial = num(input.medSpecial);
    var g = medGeneral > threshold ? Math.min(medGeneral - threshold, CAPS.medicalCap) : 0;
    var short = Math.max(0, threshold - medGeneral);
    var sp = Math.max(0, medSpecial - short);
    var cMedical = g * 0.15 + sp * 0.15 + num(input.medInfertility) * 0.3;

    var eduAmount = Math.min(num(input.eduMinor), num(input.eduMinorN) * CAPS.eduMinorCap)
      + Math.min(num(input.eduCollege), num(input.eduCollegeN) * CAPS.eduCollegeCap)
      + num(input.eduSelf);
    var cEdu = eduAmount * 0.15;

    var donation = num(input.donation);
    var cDonation = Math.min(donation, CAPS.donationLine) * 0.15 + Math.max(0, donation - CAPS.donationLine) * 0.3;

    var rent = num(input.rent);
    var cRent = 0;
    if (gross > 0 && gross <= CAPS.rentIncomeLimit && rent > 0) {
      cRent = Math.min(rent, CAPS.rentCap) * (gross <= CAPS.rentHighRate ? 0.17 : 0.15);
    }

    var specialCredits = cInsurance + cMedical + cEdu + cDonation;
    var cStandard = (specialCredits < CAPS.standardCredit && cRent === 0) ? CAPS.standardCredit : 0;

    var credits = cEarned + cChild + cBirth + cPension + specialCredits + cRent + cStandard;
    var used = Math.min(credits, tax);
    var final = tax - used;
    var local = final * 0.1;
    var prepaid = num(input.prepaid);

    return {
      gross: gross, ins: ins,
      earnedDed: earnedDed, earnedIncome: earnedIncome,
      personal: personal, people: people,
      pensionDed: pensionDed, specialDed: specialDed,
      card: card, otherDed: otherDed, overLimit: overLimit,
      deduction: deduction, taxBase: taxBase, tax: tax,
      cEarned: cEarned, cChild: cChild, cBirth: cBirth,
      cPension: cPension, pensionBase: pensionBase,
      cInsurance: cInsurance, cMedical: cMedical,
      medBase: g + sp, cEdu: cEdu, eduAmount: eduAmount,
      cDonation: cDonation, cRent: cRent, cStandard: cStandard,
      specialCredits: specialCredits,
      credits: credits, used: used, final: final, local: local,
      totalTax: final + local,
      prepaid: prepaid,
      refund: prepaid > 0 ? prepaid - (final + local) : null
    };
  }

  return {
    CAPS: CAPS,
    insurances: insurances,
    earnedDeduction: earnedDeduction,
    cardDeduction: cardDeduction,
    incomeTax: incomeTax,
    earnedTaxCredit: earnedTaxCredit,
    calcAll: calcAll
  };
});
