export interface LoanInputs {
  principal: number;
  annualRatePercent: number;
  tenureYears: number;
  extraMonthlyPayment: number;
}

export interface AmortizationSummary {
  months: number;
  totalInterest: number;
  totalPaid: number;
}

export interface LoanComparisonResult {
  isValid: boolean;
  validationError?: string;
  regularMonthlyEmi: number;
  newMonthlyPayment: number;
  originalMonths: number;
  newMonths: number;
  monthsReduced: number;
  originalTotalInterest: number;
  newTotalInterest: number;
  interestSaved: number;
  originalTotalPayable: number;
  newTotalPayable: number;
}

export interface CashFlowInputs {
  dailySales: number;
  dailyExpenses: number;
  pendingDues: number;
  daysInMonth: number;
}

export interface CashFlowResult {
  isValid: boolean;
  validationError?: string;
  monthlySales: number;
  monthlyExpenses: number;
  operatingProfit: number;
  pendingDues: number;
  estimatedCashInHand: number;
  isCashNegative: boolean;
  isOperatingLoss: boolean;
}

/**
 * Calculates reducing-balance regular EMI.
 * Handles 0% interest rate cleanly.
 */
export function calculateReducingBalanceEmi(
  principal: number,
  annualRatePercent: number,
  totalMonths: number
): number {
  if (principal <= 0 || totalMonths <= 0) return 0;

  const monthlyRate = annualRatePercent / 12 / 100;
  if (monthlyRate <= 0) {
    return principal / totalMonths;
  }

  const factor = Math.pow(1 + monthlyRate, totalMonths);
  if (!Number.isFinite(factor) || factor === 1) {
    return principal / totalMonths;
  }

  return (principal * monthlyRate * factor) / (factor - 1);
}

/**
 * Simulates a month-by-month reducing-balance amortization schedule.
 * Caps the final payment to outstanding principal + accrued interest,
 * prevents negative balances, and guards against infinite loops.
 */
export function simulateAmortizationSchedule(
  principal: number,
  annualRatePercent: number,
  regularEmi: number,
  extraMonthlyPayment: number,
  scheduledMonths: number
): AmortizationSummary {
  const monthlyRate = Math.max(0, annualRatePercent) / 12 / 100;
  const safeExtra = Math.max(0, extraMonthlyPayment);
  const targetPayment = regularEmi + safeExtra;

  let balance = principal;
  let months = 0;
  let totalInterest = 0;
  let totalPaid = 0;

  // Hard cap prevents infinite loops on extreme/edge inputs
  const maxIterations = Math.max(scheduledMonths * 2, 1200);
  const EPSILON = 0.005;

  while (balance > EPSILON && months < maxIterations) {
    const interestForMonth = balance * monthlyRate;
    const totalDueThisMonth = balance + interestForMonth;

    // Ensure payment at least covers interest if regularEmi is valid,
    // and cap the final installment at exact outstanding principal + interest.
    const actualPayment = Math.min(totalDueThisMonth, targetPayment);

    // Safety guard if payment cannot amortize principal
    if (actualPayment <= interestForMonth && monthlyRate > 0) {
      break;
    }

    const principalPaid = actualPayment - interestForMonth;
    balance = Math.max(0, balance - principalPaid);
    totalInterest += interestForMonth;
    totalPaid += actualPayment;
    months += 1;
  }

  return {
    months,
    totalInterest,
    totalPaid,
  };
}

/**
 * Compares the baseline loan schedule against the accelerated prepayment schedule.
 */
export function calculateLoanPrepaymentComparison(
  inputs: LoanInputs
): LoanComparisonResult {
  const { principal, annualRatePercent, tenureYears, extraMonthlyPayment } =
    inputs;

  if (!Number.isFinite(principal) || principal <= 0) {
    return {
      isValid: false,
      validationError: "Please enter a loan amount greater than ₹0.",
      regularMonthlyEmi: 0,
      newMonthlyPayment: 0,
      originalMonths: 0,
      newMonths: 0,
      monthsReduced: 0,
      originalTotalInterest: 0,
      newTotalInterest: 0,
      interestSaved: 0,
      originalTotalPayable: 0,
      newTotalPayable: 0,
    };
  }

  if (
    !Number.isFinite(annualRatePercent) ||
    annualRatePercent < 0 ||
    annualRatePercent > 50
  ) {
    return {
      isValid: false,
      validationError: "Interest rate must be between 0% and 50%.",
      regularMonthlyEmi: 0,
      newMonthlyPayment: 0,
      originalMonths: 0,
      newMonths: 0,
      monthsReduced: 0,
      originalTotalInterest: 0,
      newTotalInterest: 0,
      interestSaved: 0,
      originalTotalPayable: 0,
      newTotalPayable: 0,
    };
  }

  if (!Number.isFinite(tenureYears) || tenureYears <= 0 || tenureYears > 50) {
    return {
      isValid: false,
      validationError: "Loan tenure must be between 1 and 50 years.",
      regularMonthlyEmi: 0,
      newMonthlyPayment: 0,
      originalMonths: 0,
      newMonths: 0,
      monthsReduced: 0,
      originalTotalInterest: 0,
      newTotalInterest: 0,
      interestSaved: 0,
      originalTotalPayable: 0,
      newTotalPayable: 0,
    };
  }

  if (!Number.isFinite(extraMonthlyPayment) || extraMonthlyPayment < 0) {
    return {
      isValid: false,
      validationError: "Extra monthly payment cannot be negative.",
      regularMonthlyEmi: 0,
      newMonthlyPayment: 0,
      originalMonths: 0,
      newMonths: 0,
      monthsReduced: 0,
      originalTotalInterest: 0,
      newTotalInterest: 0,
      interestSaved: 0,
      originalTotalPayable: 0,
      newTotalPayable: 0,
    };
  }

  const scheduledMonths = Math.max(1, Math.round(tenureYears * 12));
  const regularMonthlyEmi = calculateReducingBalanceEmi(
    principal,
    annualRatePercent,
    scheduledMonths
  );
  const safeExtra = Math.max(0, extraMonthlyPayment);

  const baseline = simulateAmortizationSchedule(
    principal,
    annualRatePercent,
    regularMonthlyEmi,
    0,
    scheduledMonths
  );

  const accelerated = simulateAmortizationSchedule(
    principal,
    annualRatePercent,
    regularMonthlyEmi,
    safeExtra,
    scheduledMonths
  );

  const monthsReduced = Math.max(0, baseline.months - accelerated.months);
  const interestSaved = Math.max(
    0,
    baseline.totalInterest - accelerated.totalInterest
  );

  return {
    isValid: true,
    regularMonthlyEmi,
    newMonthlyPayment: regularMonthlyEmi + safeExtra,
    originalMonths: baseline.months,
    newMonths: accelerated.months,
    monthsReduced,
    originalTotalInterest: baseline.totalInterest,
    newTotalInterest: accelerated.totalInterest,
    interestSaved,
    originalTotalPayable: baseline.totalPaid,
    newTotalPayable: accelerated.totalPaid,
  };
}

/**
 * Calculates simplified monthly small-business cash-flow metrics.
 */
export function calculateCashFlowEstimate(
  inputs: CashFlowInputs
): CashFlowResult {
  const { dailySales, dailyExpenses, pendingDues, daysInMonth } = inputs;

  if (!Number.isFinite(dailySales) || dailySales < 0) {
    return {
      isValid: false,
      validationError: "Average daily sales cannot be negative.",
      monthlySales: 0,
      monthlyExpenses: 0,
      operatingProfit: 0,
      pendingDues: 0,
      estimatedCashInHand: 0,
      isCashNegative: false,
      isOperatingLoss: false,
    };
  }

  if (!Number.isFinite(dailyExpenses) || dailyExpenses < 0) {
    return {
      isValid: false,
      validationError: "Average daily expenses cannot be negative.",
      monthlySales: 0,
      monthlyExpenses: 0,
      operatingProfit: 0,
      pendingDues: 0,
      estimatedCashInHand: 0,
      isCashNegative: false,
      isOperatingLoss: false,
    };
  }

  if (!Number.isFinite(pendingDues) || pendingDues < 0) {
    return {
      isValid: false,
      validationError: "Pending customer dues cannot be negative.",
      monthlySales: 0,
      monthlyExpenses: 0,
      operatingProfit: 0,
      pendingDues: 0,
      estimatedCashInHand: 0,
      isCashNegative: false,
      isOperatingLoss: false,
    };
  }

  if (!Number.isFinite(daysInMonth) || daysInMonth < 1 || daysInMonth > 31) {
    return {
      isValid: false,
      validationError: "Days in month must be between 1 and 31.",
      monthlySales: 0,
      monthlyExpenses: 0,
      operatingProfit: 0,
      pendingDues: 0,
      estimatedCashInHand: 0,
      isCashNegative: false,
      isOperatingLoss: false,
    };
  }

  const monthlySales = dailySales * daysInMonth;
  const monthlyExpenses = dailyExpenses * daysInMonth;
  const operatingProfit = monthlySales - monthlyExpenses;
  const estimatedCashInHand = operatingProfit - pendingDues;

  return {
    isValid: true,
    monthlySales,
    monthlyExpenses,
    operatingProfit,
    pendingDues,
    estimatedCashInHand,
    isCashNegative: estimatedCashInHand < 0,
    isOperatingLoss: operatingProfit < 0,
  };
}
