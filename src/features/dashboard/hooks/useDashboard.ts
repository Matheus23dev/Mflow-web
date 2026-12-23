import { useCallback, useEffect, useState } from "react";
import type { DashboardData } from "@/shared/types";
import { loansService } from "@/features/loans/services/loans.service";
import { dashboardService } from "../services/dashboard.service";

export function useDashboard(refreshKey: number) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [monthlyInterestOnCapitalRate, setMonthlyInterestOnCapitalRate] =
    useState<number | null>(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const [result, monthlyLoans] = await Promise.all([
        dashboardService.get(),
        loansService
          .list({ status: "", type: "MONTHLY_INTEREST" })
          .catch(() => []),
      ]);
      setData(result);
      const activeMonthlyLoans = monthlyLoans
        .filter((loan) => ["ACTIVE", "OVERDUE"].includes(loan.status))
        .filter((loan) => Number(loan.principalAmount) > 0);
      const capitalLent = activeMonthlyLoans.reduce(
        (total, loan) => total + Number(loan.principalAmount),
        0,
      );
      const monthlyInterestExpected = activeMonthlyLoans.reduce(
        (total, loan) => {
          const rate = Number(loan.monthlyInterestRate || 0);
          const interest =
            rate > 0
              ? (Number(loan.principalBalance || loan.principalAmount) * rate) /
                100
              : Number(loan.monthlyInterestAmount || 0);
          return total + interest;
        },
        0,
      );
      setMonthlyInterestOnCapitalRate(
        capitalLent > 0
          ? (monthlyInterestExpected / capitalLent) * 100
          : null,
      );
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar o painel.");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void reload(), 0);
    return () => window.clearTimeout(timer);
  }, [reload, refreshKey]);

  return { data, error, reload, monthlyInterestOnCapitalRate };
}
