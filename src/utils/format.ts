const gradeFormatter = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export const formatGrade = (grade: number | null | undefined) =>
  grade == null || !Number.isFinite(grade) ? '–' : gradeFormatter.format(grade);
export const formatSemester = (semester: number | undefined) =>
  semester === undefined ? 'Nicht zugeordnet' : `${semester}. Sem.`;
export const formatNumber = (value: number) =>
  new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(value);
export const formatPercent = (value: number) => `${Math.round(value)} %`;
export const formatDelta = (value: number | null) =>
  value == null
    ? '–'
    : `${value > 0 ? '+' : value < 0 ? '−' : '±'} ${formatGrade(Math.abs(value))}`;
