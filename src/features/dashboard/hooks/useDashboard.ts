import { useCallback, useEffect, useState } from "react";
import type { DashboardData } from "@/shared/types";
import { loansService } from "@/features/loans/services/loans.service";
import { dashboardService } from "../services/dashboard.service";

export function useDashboard(refreshKey: number) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [monthlyInterestRateAverage, setMonthlyInterestRateAverage] =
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
      const rates = monthlyLoans
        .filter((loan) => ["ACTIVE", "OVERDUE"].includes(loan.status))
        .map((loan) => Number(loan.monthlyInterestRate))
        .filter((rate) => Number.isFinite(rate) && rate > 0);
      setMonthlyInterestRateAverage(
        rates.length
          ? rates.reduce((total, rate) => total + rate, 0) / rates.length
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

  return { data, error, reload, monthlyInterestRateAverage };
}
