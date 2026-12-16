/* ============================================================
   2026 출산·육아휴직 급여 모의 계산 — 계산 로직만 담당
   금액 단위: 만원 (화면 표시용)
   기준일: 2026-12-16. 모든 상한·하한은 2026년 고시·법령 기준이며,
   제도가 바뀌면 이 파일의 CAPS만 고치면 된다.
   ============================================================ */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BenefitCalc = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CAPS = {
    birthLeave: 220,        // 출산전후휴가 급여 30일 상한(만원) — 2026년, 2025년 210만원에서 인상
    spouseLeave20: 168.421, // 배우자 출산휴가 20일 상한(만원) — 1,684,210원
    parentalMin: 70,        // 육아휴직 급여 월 하한(만원)
    singleParentCap: 300,   // 한부모 근로자 1~3개월 상한(만원)
    parental: [
      { until: 3, rate: 1, cap: 250 },
      { until: 6, rate: 1, cap: 200 },
      { until: 99, rate: 0.8, cap: 160 }
    ],
    sixSix: [250, 250, 300, 350, 400, 450], // 부모 함께 육아휴직(6+6) 부모 각각 1~6개월 상한
    parentBenefit: { y0: 100, y1: 50, months: 24 }, // 부모급여 0세 100·1세 50
    childAllowance: { metro: 10, other: 10.5, months: 24 }, // 아동수당(비수도권 +5,000원)
    firstMeet: { first: 200, more: 300 },
    wonjuBirth: { 1: 30, 2: 50, 3: 100 },
    gangwonChildcare: 50, // 강원 육아기본수당 12~47개월 월 50만원
    gangwonMonthsIn24: 12, // 0~24개월 구간에서 받는 달 수(12~23개월)
    uninsured: 150         // 고용보험 미적용자 출산급여
  };

  function leaveSpec(type) {
    if (type === 'multiple') return { days: 120, paidDays: 75, govDays: 45, label: '다태아 120일' };
    if (type === 'premature') return { days: 100, paidDays: 60, govDays: 40, label: '미숙아 100일' };
    return { days: 90, paidDays: 60, govDays: 30, label: '단태아 90일' };
  }

  /* 출산전후휴가 급여
     - 최초 60일(다태아 75일)은 통상임금 전액이 기준
     - 나머지 30일(미숙아 40일, 다태아 45일)은 고용보험이 30일 220만원 상한으로 지급
     - 우선지원대상기업: 90일 전부를 고용보험이 상한까지 지급하고, 상한 초과 차액은 회사가 최초 60일분만 보전
     - 대규모기업: 최초 60일을 회사가 직접 지급, 나머지는 고용보험
     두 경우 근로자가 받는 총액은 같다. */
  function calcBirthLeave(income, company, type) {
    var s = leaveSpec(type);
    var u = income;
    var paidByCompanyFull = u * s.paidDays / 30;      // 통상임금 100% 구간
    var govCostForRest = Math.min(u, CAPS.birthLeave) * s.govDays / 30;
    var total = paidByCompanyFull + govCostForRest;
    var gov, companyPay;
    if (company === 'large') {
      companyPay = paidByCompanyFull;
      gov = govCostForRest;
    } else {
      gov = Math.min(u, CAPS.birthLeave) * s.days / 30;
      companyPay = Math.max(0, u - CAPS.birthLeave) * s.paidDays / 30;
      total = gov + companyPay;
    }
    return {
      label: s.label,
      days: s.days,
      incomeFull: u,
      gov: Math.round(gov * 100) / 100,
      company: Math.round(companyPay * 100) / 100,
      total: Math.round(total * 100) / 100
    };
  }

  /* 육아휴직 급여 — 월 단위 구간 계산 */
  function calcParentalLeave(income, months, opts) {
    opts = opts || {};
    var u = income;
    var rows = [];
    var total = 0;
    for (var m = 1; m <= months; m++) {
      var rule;
      if (opts.sixSix && m <= 6) {
        rule = { rate: 1, cap: CAPS.sixSix[m - 1] };
      } else if (m <= 3) {
        rule = { rate: 1, cap: opts.singleParent ? CAPS.singleParentCap : 250 };
      } else if (m <= 6) {
        rule = { rate: 1, cap: 200 };
      } else {
        rule = { rate: 0.8, cap: 160 };
      }
      var raw = u * rule.rate;
      var capped = Math.min(raw, rule.cap);
      var amount = Math.max(CAPS.parentalMin, capped);
      var basis = '통상임금 ' + Math.round(rule.rate * 100) + '%';
      if (raw > rule.cap) basis += ' → 상한 적용';
      else if (capped < CAPS.parentalMin) basis += ' → 하한 적용';
      amount = Math.round(amount * 100) / 100;
      total += amount;
      rows.push({ month: m, rate: rule.rate, cap: rule.cap, amount: amount, basis: basis });
    }
    return { rows: rows, total: Math.round(total * 100) / 100, months: months };
  }

  function calcSupports(opts) {
    var order = opts.birthOrder || 1;
    var region = opts.region || 'metro';
    var items = [];
    items.push({
      key: 'firstMeet',
      name: '첫만남이용권',
      amount: order === 1 ? CAPS.firstMeet.first : CAPS.firstMeet.more,
      note: order === 1 ? '첫째 200만원(카드 포인트)' : '둘째 이상 300만원(카드 포인트)'
    });
    items.push({
      key: 'parentBenefit',
      name: '부모급여(0~23개월)',
      amount: CAPS.parentBenefit.y0 * 12 + CAPS.parentBenefit.y1 * 12,
      note: '0세 월 100만원 × 12 + 1세 월 50만원 × 12'
    });
    var monthly = region === 'metro' ? CAPS.childAllowance.metro : CAPS.childAllowance.other;
    items.push({
      key: 'childAllowance',
      name: '아동수당(0~23개월)',
      amount: Math.round(monthly * CAPS.childAllowance.months * 100) / 100,
      note: '월 ' + monthly + '만원 × 24개월' + (region === 'metro' ? ' (수도권)' : ' (비수도권 +5,000원)')
    });
    if (region === 'wonju') {
      items.push({
        key: 'wonjuBirth',
        name: '원주시 출생축하금',
        amount: CAPS.wonjuBirth[order] || CAPS.wonjuBirth[3],
        note: '첫째 30만원, 둘째 50만원, 셋째 이상 100만원'
      });
      items.push({
        key: 'gangwon',
        name: '강원 육아기본수당(12~23개월)',
        amount: CAPS.gangwonChildcare * CAPS.gangwonMonthsIn24,
        note: '월 50만원 × 12개월(0~24개월 구간 기준)'
      });
    }
    if (opts.uninsured) {
      items.push({
        key: 'uninsured',
        name: '고용보험 미적용자 출산급여',
        amount: CAPS.uninsured,
        note: '총 150만원(월 50만원 × 3개월분 일괄)'
      });
    }
    var total = 0;
    for (var i = 0; i < items.length; i++) total += items[i].amount;
    return { items: items, total: Math.round(total * 100) / 100 };
  }

  function calcAll(input) {
    var income = Number(input.income);
    if (!isFinite(income) || income < 0) income = 0;
    var months = Math.max(0, Math.min(12, Number(input.leaveMonths) || 0));
    var uninsured = !!input.uninsured;

    var birthLeave = uninsured ? null : calcBirthLeave(income, input.company || 'priority', input.leaveType || 'single');
    var parental = uninsured ? { rows: [], total: 0, months: 0 } : calcParentalLeave(income, months, {
      sixSix: !!input.sixSix,
      singleParent: !!input.singleParent
    });
    var spouse = 0;
    if (input.spouseLeave && !uninsured) {
      spouse = Math.round(Math.min(income / 30 * 20, CAPS.spouseLeave20) * 100) / 100;
    }
    var supports = calcSupports({
      region: input.region || 'metro',
      birthOrder: input.birthOrder || 1,
      uninsured: uninsured
    });

    var employeeTotal = (birthLeave ? birthLeave.total : 0) + parental.total + spouse;
    return {
      income: income,
      birthLeave: birthLeave,
      parental: parental,
      spouse: spouse,
      supports: supports,
      employeeTotal: Math.round(employeeTotal * 100) / 100,
      grandTotal: Math.round((employeeTotal + supports.total) * 100) / 100,
      caps: CAPS,
      uninsured: uninsured
    };
  }

  return { calcAll: calcAll, CAPS: CAPS, leaveSpec: leaveSpec };
});
