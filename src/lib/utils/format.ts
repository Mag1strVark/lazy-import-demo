/**
 * Форматирует размер в байтах в человекочитаемую строку.
 *
 * Использует двоичные единицы измерения (1 KB = 1024 B), округляет значения
 * до одной цифры после запятой и убирает незначащий ноль.
 *
 * @param n - Размер в байтах.
 * @returns Размер с единицей измерения, например `1.5 KB`.
 *
 * @example
 * formatBytes(1536); // '1.5 KB'
 */
export function formatBytes(n: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'] as const;
  let value = n;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  const formatted =
    unitIndex === 0
      ? String(Math.round(value))
      : value.toFixed(1).replace(/\.0$/, '');

  return `${formatted} ${units[unitIndex]}`;
}
