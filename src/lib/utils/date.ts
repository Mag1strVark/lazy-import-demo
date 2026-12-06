/**
 * Форматирует дату в строку `ДД.ММ.ГГГГ`.
 *
 * @param d - Дата для форматирования.
 * @returns Дата в локальном часовом поясе, например `05.12.2026`.
 *
 * @example
 * formatDate(new Date(2026, 11, 5)); // '05.12.2026'
 */
export function formatDate(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');

  return `${day}.${month}.${d.getFullYear()}`;
}
