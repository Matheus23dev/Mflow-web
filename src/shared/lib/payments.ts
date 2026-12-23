import type { Charge, Loan, Payment } from "@/shared/types";
import { daysOverdueAt } from "@/shared/lib/charges";

export const paymentMethodLabels: Record<Payment["paymentMethod"], string> = {
  PIX: "Pix",
  CASH: "Dinheiro",
  TRANSFER: "Transferência",
  OTHER: "Outro",
};

export function paymentsForCharge(loan: Loan, charge: Charge) {
  const direct = directPaymentsForCharge(loan, charge);
  if (direct.length) return direct;

  if (charge.status === "PAID") {
    const payoff = loan.payments.filter((payment) => payment.type === "PAYOFF");
    if (payoff.length) return payoff;
  }
  return [];
}

function directPaymentsForCharge(loan: Loan, charge: Charge) {
  return loan.payments.filter((payment) =>
    charge.number
      ? payment.installmentId === charge.id
      : payment.monthlyChargeId === charge.id,
  );
}

export function chargePaymentDetails(loan: Loan, charge: Charge) {
  const direct = directPaymentsForCharge(loan, charge);
  const payments = direct.length ? direct : paymentsForCharge(loan, charge);
  const newestPayment = [...payments].sort(
    (a, b) =>
      new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime(),
  )[0];
  const basePaidAt =
    charge.basePaidAt ||
    charge.paidAt ||
    (charge.status === "PAID" ? newestPayment?.paymentDate : null) ||
    null;
  const settledAt = charge.paidAt || null;
  let lateFeePaid = direct.reduce(
    (sum, payment) => sum + Number(payment.lateFeeAmount || 0),
    0,
  );

  if (!direct.length && payments.some((payment) => payment.type === "PAYOFF")) {
    const payoffFee = payments.reduce(
      (sum, payment) => sum + Number(payment.lateFeeAmount || 0),
      0,
    );
    if (payoffFee > 0 && basePaidAt) {
      lateFeePaid = Math.min(
        payoffFee,
        daysOverdueAt(charge.dueDate, basePaidAt) *
          Number(loan.lateFeePerDay || 0),
      );
    }
  }

  const lateFeeWaived = direct.reduce(
    (sum, payment) => sum + Number(payment.lateFeeWaivedAmount || 0),
    0,
  );

  return {
    payments,
    basePaidAt,
    settledAt,
    lateFeePaid,
    lateFeeWaived,
    totalPaid: Number(charge.paidAmount || 0) + lateFeePaid,
  };
}

export function paymentMethodSummary(payments: Payment[]) {
  const methods = [
    ...new Set(
      payments.map((payment) => paymentMethodLabels[payment.paymentMethod]),
    ),
  ];
  return methods.join(" + ");
}

export function pixReceiptsForPayments(loan: Loan, payments: Payment[]) {
  const pixPaymentIds = new Set(
    payments
      .filter((payment) => payment.paymentMethod === "PIX")
      .map((payment) => payment.id),
  );
  return loan.receipts.filter(
    (receipt) => receipt.paymentId && pixPaymentIds.has(receipt.paymentId),
  );
}
