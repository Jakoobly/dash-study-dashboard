export type NumericInputKind = 'integer' | 'decimal';

export function isNumericInput(kind: NumericInputKind, value: string): boolean {
  const pattern = kind === 'integer' ? /^\d*$/ : /^\d*(?:[.,]\d*)?$/;
  return pattern.exec(value)?.[0] === value;
}

// Leere Pflichtzahlen bleiben ungültig; Dezimalkommas sind im Formular erlaubt.
export const parseFormNumber = (value: string): number =>
  value.trim() ? Number(value.replace(',', '.')) : NaN;
