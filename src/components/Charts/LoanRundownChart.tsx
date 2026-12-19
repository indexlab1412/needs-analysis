"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { LoanRundownPoint, LiabilityItem } from "@/lib/fna/types";
import { useFinancialStore } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import { KeyFigure, KeyFigureGroup } from "../ui/KeyFigure";
import { Building2, CalendarCheck, Percent, ArrowDownRight } from "lucide-react";

interface LoanRundownChartProps {
  trajectory: LoanRundownPoint[];
  liabilities: LiabilityItem[];
  currency: string;
  totalLifetimeInterest: number;
}

export const LoanRundownChart: React.FC<LoanRundownChartProps> = ({
  trajectory,
  liabilities,
  currency,
  totalLifetimeInterest,
}) => {
  const { isPrivacyMode } = useFinancialStore();
  const totalBalance = liabilities.reduce((sum, l) => sum + (Number(l.outstandingBalance) || 0), 0);
  const totalMonthlyRepayment = liabilities.reduce((sum, l) => sum + (Number(l.monthlyRepayment) || 0), 0);

  const payoffPoint = trajectory.find((p) => p.remainingBalance === 0) || trajectory[trajectory.length - 1];
  const yearsToFreedom = payoffPoint ? payoffPoint.yearIndex : 0;
  const debtFreeAge = payoffPoint ? payoffPoint.clientAge : 0;

  if (totalBalance <= 0) {
    return (
      <div className="p-6 text-center bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200 dark:border-emerald-900">
        <span className="text-2xl">🎉</span>
        <h4 className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 mt-1">
          Zero Outstanding Debts
        </h4>
        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
          You are 100% debt-free! Every dollar of your savings goes towards your future freedom.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Loan Summary Chips */}
      <KeyFigureGroup>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div className="p-3 sm:p-4 bg-[#D9534F]/[0.06] dark:bg-[#D9534F]/15 rounded-xl border border-[#D9534F]/20 min-w-0 space-y-1">
          <span className="text-[11px] font-medium text-[#D9534F] block">Outstanding Debt</span>
          <KeyFigure
            value={totalBalance}
            formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
            isMasked={isPrivacyMode}
            size="lg"
            tone="error"
          />
          <span className="text-[10px] text-fna-subtext block">{liabilities.length} active loan(s)</span>
        </div>

        <div className="p-3 sm:p-4 bg-[#16A47B]/[0.06] dark:bg-[#16A47B]/15 rounded-xl border border-[#16A47B]/20 min-w-0 space-y-1">
          <span className="text-[11px] font-medium text-[#16A47B] block">Debt-Free Milestone</span>
          <KeyFigure
            value={debtFreeAge}
            formatFn={(v) => `Age ${Math.round(v)}`}
            size="lg"
            tone="success"
          />
          <span className="text-[10px] text-fna-subtext block">In ~{yearsToFreedom} years</span>
        </div>

        <div className="col-span-2 sm:col-span-1 p-3 sm:p-4 bg-[#EEF1F6] dark:bg-[#101524] rounded-xl border border-[#D5DCE8] dark:border-[#25304C] min-w-0 space-y-1">
          <span className="text-[11px] font-medium text-fna-subtext block">Lifetime Interest</span>
          <KeyFigure
            value={totalLifetimeInterest}
            formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
            isMasked={isPrivacyMode}
            size="lg"
          />
          <span className="text-[10px] text-fna-muted block">Total borrowing cost</span>
        </div>
      </div>
      </KeyFigureGroup>

      {/* Loan Rundown Chart */}
      <div className="fin-card p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-500" /> Loan Payoff & Amortization Run-Down
            </h4>
            <p className="text-[10px] text-slate-400">Balance reducing over time as monthly repayments are made</p>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-rose-600 font-bold">
            <span className="w-2 h-2 rounded-full bg-rose-500" /> Balance Left
          </div>
        </div>

        <div className="w-full h-52 sm:h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trajectory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.15)" />
              <XAxis
                dataKey="clientAge"
                tickFormatter={(age) => `Age ${age}`}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(val) => `$${Math.round(val / 1000)}k`}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as LoanRundownPoint;
                    return (
                      <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-xl border border-slate-800 space-y-1">
                        <div className="font-bold text-rose-300">Age {data.clientAge} (Year {data.yearIndex})</div>
                        <div className="flex justify-between gap-4 text-rose-400 font-bold">
                          <span>Remaining Debt:</span>
                          <span>{formatCurrency(data.remainingBalance, currency, 0, isPrivacyMode)}</span>
                        </div>
                        <div className="flex justify-between gap-4 text-emerald-300">
                          <span>Principal Paid:</span>
                          <span>{formatCurrency(data.principalPaidToDate, currency, 0, isPrivacyMode)}</span>
                        </div>
                        <div className="flex justify-between gap-4 text-slate-300">
                          <span>Interest Paid:</span>
                          <span>{formatCurrency(data.interestPaidToDate, currency, 0, isPrivacyMode)}</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey="remainingBalance"
                stroke="#e11d48"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#e11d48" }}
                activeDot={{ r: 6 }}
                name="Remaining Balance"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Individual Loan List with Interest % and Monthly Payment */}
      <div className="space-y-2.5">
        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          Your Loans & Mortgages
        </h4>

        {liabilities.map((loan) => (
          <div
            key={loan.id}
            className="p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {loan.description}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-[10px] text-rose-600 dark:text-rose-400 font-bold">
                  {loan.interestRate}% p.a.
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Balance: <strong className="text-slate-800 dark:text-slate-200">{formatCurrency(loan.outstandingBalance, currency, 0, isPrivacyMode)}</strong> • {loan.tenureYearsRemaining || 5} yrs remaining
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                {formatCurrency(loan.monthlyRepayment, currency, 0, isPrivacyMode)}/mo
              </span>
              <span className="text-[10px] text-slate-400">Repayment</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
