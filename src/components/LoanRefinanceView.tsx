"use client";

import React, { useState } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import {
  EditableSectionHeader,
  CalculatedSectionHeader,
  CurrencyInput,
} from "./workspace/FormField";
import { KeyFigure, KeyFigureGroup } from "./ui/KeyFigure";

export const LoanRefinanceView: React.FC = () => {
  const { profile, currency, isPrivacyMode } = useFinancialStore();
  const { liabilities } = profile;

  const [selectedLoanId, setSelectedLoanId] = useState<string>(
    liabilities.length > 0 ? liabilities[0].id : ""
  );

  const selectedLoan = liabilities.find((l) => l.id === selectedLoanId) || liabilities[0];
  const currentRate = selectedLoan ? selectedLoan.interestRate : 3.5;

  const [newRefinanceRate, setNewRefinanceRate] = useState<number>(
    Math.max(1.5, currentRate - 1.0)
  );
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState<number>(150);
  const [lumpSumPrepayment, setLumpSumPrepayment] = useState<number>(0);

  if (!selectedLoan || liabilities.length === 0) {
    return (
      <div className="calc-panel p-8 text-center text-xs text-fna-subtext">
        <p className="font-semibold text-sm text-fna-text">Zero Outstanding Loans</p>
        <p className="mt-1">You are debt-free. There are no loan interest costs to optimize.</p>
      </div>
    );
  }

  const balance = Number(selectedLoan.outstandingBalance) || 0;
  const tenureYears = Number(selectedLoan.tenureYearsRemaining) || 20;
  const tenureMonths = tenureYears * 12;

  const calculatePMT = (principal: number, annualRatePct: number, months: number) => {
    if (principal <= 0 || months <= 0) return 0;
    const r = annualRatePct / 100 / 12;
    if (r <= 0.00001) return principal / months;
    return (principal * (r * Math.pow(1 + r, months))) / (Math.pow(1 + r, months) - 1);
  };

  const currentPMT = calculatePMT(balance, currentRate, tenureMonths);
  const currentTotalLifetimeInterest = Math.max(0, currentPMT * tenureMonths - balance);

  const refinancedPMT = calculatePMT(balance, newRefinanceRate, tenureMonths);
  const refinancedTotalInterest = Math.max(0, refinancedPMT * tenureMonths - balance);
  const totalInterestSavedFromRefinance = Math.max(0, currentTotalLifetimeInterest - refinancedTotalInterest);
  const monthlySavingsFromRefinance = Math.max(0, currentPMT - refinancedPMT);

  const simulateEarlyPayoff = () => {
    let remBalance = Math.max(0, balance - lumpSumPrepayment);
    const mRate = currentRate / 100 / 12;
    const totalMonthly = currentPMT + extraMonthlyPayment;
    let monthsPassed = 0;
    let totalInterestPaidAccelerated = 0;

    while (remBalance > 0 && monthsPassed < 480) {
      monthsPassed++;
      const interestMonth = remBalance * mRate;
      const principalMonth = Math.min(remBalance, Math.max(0.01, totalMonthly - interestMonth));
      totalInterestPaidAccelerated += interestMonth;
      remBalance = Math.max(0, remBalance - principalMonth);
    }

    return {
      newPayoffYears: Math.round((monthsPassed / 12) * 10) / 10,
      yearsSaved: Math.round(Math.max(0, (tenureMonths - monthsPassed) / 12) * 10) / 10,
      interestSaved: Math.round(Math.max(0, currentTotalLifetimeInterest - totalInterestPaidAccelerated)),
    };
  };

  const earlyPayoffResult = simulateEarlyPayoff();

  return (
    <div className="space-y-5">
      {/* 1. INPUT FIRST: Loan Selector, Refinance Rate & Prepayment Inputs */}
      <section aria-label="Refinance and Prepayment Inputs" className="form-panel p-4 sm:p-5 space-y-4">
        <EditableSectionHeader
          title="Loan Refinance & Prepayment Levers"
          description="Model a lower interest rate or extra monthly / lump-sum payments to see interest saved."
          revisionKey={`${selectedLoan.id}:${newRefinanceRate}:${extraMonthlyPayment}:${lumpSumPrepayment}`}
        />

        {liabilities.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {liabilities.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setSelectedLoanId(l.id);
                  setNewRefinanceRate(Math.max(1.5, l.interestRate - 1.0));
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  selectedLoan.id === l.id
                    ? "bg-[#171D35] dark:bg-[#5148D8] text-white border-transparent"
                    : "bg-fna-card text-fna-subtext border-fna-border hover:text-fna-text"
                }`}
              >
                {l.description} ({l.interestRate}%)
              </button>
            ))}
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-fna-text tabular-nums">
            <label htmlFor="refinance-rate-slider">New Refinanced Interest Rate</label>
            <span className="font-semibold text-[#16A47B]">
              {newRefinanceRate.toFixed(1)}% p.a. (Current: {currentRate}%)
            </span>
          </div>
          <input
            id="refinance-rate-slider"
            type="range"
            min={1.0}
            max={Math.max(1.0, currentRate)}
            step={0.1}
            value={newRefinanceRate}
            onChange={(e) => setNewRefinanceRate(Number(e.target.value))}
            className="w-full accent-[#5148D8] h-2 bg-fna-surface rounded-lg cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <CurrencyInput
            label="Extra Monthly Payment"
            currency={currency}
            value={extraMonthlyPayment}
            onChange={(val) => setExtraMonthlyPayment(Math.max(0, val))}
            placeholder="150"
          />
          <CurrencyInput
            label="One-Time Lump Sum Payoff"
            currency={currency}
            value={lumpSumPrepayment}
            onChange={(val) => setLumpSumPrepayment(Math.max(0, val))}
            placeholder="0"
          />
        </div>
      </section>

      {/* 2. CALCULATION SECOND: Flat Baseline & Savings Summary */}
      <section aria-label="Baseline Loan Cost" className="calc-panel p-4 sm:p-5 space-y-3">
        <CalculatedSectionHeader
          title={`Current Loan Cost · ${selectedLoan.description}`}
          subtitle={`${selectedLoan.interestRate}% p.a. · ${tenureYears} yrs remaining`}
        />
        <KeyFigureGroup>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
          <div className="min-w-0">
            <span className="text-[11px] text-fna-subtext block">Remaining Principal</span>
            <KeyFigure
              value={balance}
              formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
              isMasked={isPrivacyMode}
              size="lg"
              className="mt-0.5"
            />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] text-fna-subtext block">Bank Interest</span>
            <KeyFigure
              value={currentTotalLifetimeInterest}
              formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
              prefix="+"
              isMasked={isPrivacyMode}
              size="lg"
              tone="error"
              className="mt-0.5"
            />
          </div>
          <div className="col-span-2 sm:col-span-1 min-w-0">
            <span className="text-[11px] text-fna-subtext block">Total to Clear</span>
            <KeyFigure
              value={balance + currentTotalLifetimeInterest}
              formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
              isMasked={isPrivacyMode}
              size="lg"
              className="mt-0.5"
            />
          </div>
        </div>
        </KeyFigureGroup>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="calc-panel p-4 sm:p-5 space-y-3">
          <CalculatedSectionHeader title="Refinancing Savings" subtitle="Strategy 1" />
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="min-w-0">
              <span className="text-[11px] text-fna-subtext block">Total Interest Saved</span>
              <KeyFigure
                value={totalInterestSavedFromRefinance}
                formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                isMasked={isPrivacyMode}
                size="lg"
                tone="success"
                className="mt-0.5"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-fna-subtext block">Monthly Drop</span>
              <KeyFigure
                value={monthlySavingsFromRefinance}
                formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                prefix="-"
                suffix="/mo"
                isMasked={isPrivacyMode}
                size="lg"
                tone="indigo"
                className="mt-0.5"
              />
            </div>
          </div>
        </section>

        <section className="calc-panel p-4 sm:p-5 space-y-3">
          <CalculatedSectionHeader title="Early Prepayment Savings" subtitle="Strategy 2" />
          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="min-w-0">
              <span className="text-[11px] text-fna-subtext block">Years Shaved Off</span>
              <KeyFigure
                value={earlyPayoffResult.yearsSaved}
                formatFn={(v) => v.toFixed(1)}
                suffix=" yrs"
                size="lg"
                tone="success"
                className="mt-0.5"
              />
              <span className="text-[10px] text-fna-muted">
                Debt-free in {earlyPayoffResult.newPayoffYears} yrs
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-fna-subtext block">Interest Saved</span>
              <KeyFigure
                value={earlyPayoffResult.interestSaved}
                formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                isMasked={isPrivacyMode}
                size="lg"
                tone="indigo"
                className="mt-0.5"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
