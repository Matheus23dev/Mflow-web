import type { Charge } from "@/shared/types";

function chargeAmount(charge: Charge) {
  return Number(charge.amount || charge.interestAmount || 0);
}

function normalizedDate(value: string | Date) {
  if (value instanceof Date) return value;
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00.000Z`)
    : new Date(value);
}

export function daysOverdueAt(
  dueDate: string,
  referenceDate: string | Date = new Date(),
) {
  const due = new Date(dueDate);
  const reference = normalizedDate(referenceDate);
  const dueUtc = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  const referenceUtc = Date.UTC(
    reference.getUTCFullYear(),
    reference.getUTCMonth(),
    reference.getUTCDate(),
  );
  return Math.max(0, Math.floor((referenceUtc - dueUtc) / 86_400_000));
}

export function chargeValues(
  charge: Charge,
  lateFeePerDay: string,
  referenceDate: string | Date = new Date(),
) {
  const original = chargeAmount(charge);
  const paid = Number(charge.paidAmount || 0);
  const outstanding = Math.max(0, original - paid);
  const frozenLateFee = Number(charge.lateFeeBalance || 0);
  const overdue =
    charge.status === "OVERDUE"
      ? daysOverdueAt(
          charge.dueDate,
          frozenLateFee > 0 && charge.basePaidAt
            ? charge.basePaidAt
            : referenceDate,
        )
      : 0;
  const lateFee =
    frozenLateFee > 0
      ? frozenLateFee
      : outstanding > 0
        ? overdue * Number(lateFeePerDay || 0)
        : 0;

  return { original, paid, outstanding, overdue, lateFee, updatedAmount: outstanding + lateFee };
}
