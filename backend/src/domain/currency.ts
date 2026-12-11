import { BadRequestError } from "./errors.js";

export function isValidCurrencyPrecision(amount: number): boolean {
  if (!Number.isFinite(amount) || amount < 0) {
    return false;
  }
  const scaled = amount * 100;
  return Math.abs(scaled - Math.round(scaled)) < 1e-8;
}

export function toMinorUnits(amount: number): number {
  if (!isValidCurrencyPrecision(amount)) {
    throw new BadRequestError(
      "Price must be a non-negative number with at most 2 decimal places"
    );
  }
  return Math.round(amount * 100);
}

export function fromMinorUnits(minorUnits: number): number {
  return minorUnits / 100;
}
