import { AppError } from "./AppError";

/** Path parametresini pozitif tam sayıya çevirir; olmazsa 400 fırlatır. */
export const parseIdParam = (value: unknown, label: string): number => {
  const n = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isInteger(n) || n <= 0 || n > 2147483647) {
    throw new AppError(`Geçersiz ${label} ID!`, 400);
  }
  return n;
};
