const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const money = (value) => inr.format(Number(value || 0));

// Mirrors backend/app/core/config.py
export const LIMITS = { deposit: 50000, withdraw: 20000, transfer: 100000 };

// acc_no is a signed 32-bit INT column in MySQL
export const MAX_ACCOUNT_NUMBER = 2147483647;

export const isActive = (account) => account.status === "ACTIVE";

export function amountError(value, limit) {
  if (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0) {
    return "Enter an amount above zero, with at most 2 decimals.";
  }
  if (Number(value) > limit) return `The limit is ${money(limit)} at a time.`;
  return null;
}

export function accountNumberError(value) {
  const n = Number(value);
  if (!/^\d+$/.test(value) || n < 1 || n > MAX_ACCOUNT_NUMBER) {
    return `Enter an account number between 1 and ${MAX_ACCOUNT_NUMBER}.`;
  }
  return null;
}
