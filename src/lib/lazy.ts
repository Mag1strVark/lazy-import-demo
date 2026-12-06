/**
 * Реестр загрузчиков. Возвращаемый тип `unknown` не сужает тип загрузчика,
 * поэтому конкретные типы функций и компонентов сохраняются.
 */
export type LazyLoaders = Record<string, () => unknown>;

const moduleCache = new WeakMap<object, Promise<unknown>>();

/**
 * Загружает модуль или возвращает уже закэшированный Promise.
 *
 * Неудачная загрузка удаляется из кэша, чтобы её можно было повторить.
 *
 * @template M - Тип загружаемого модуля.
 * @param loader - Функция динамического импорта.
 * @returns Promise модуля.
 */
export function loadModule<M>(loader: () => Promise<M>): Promise<M> {
  const cached = moduleCache.get(loader) as Promise<M> | undefined;

  if (cached) {
    return cached;
  }

  const promise = loader().catch((error) => {
    moduleCache.delete(loader); // не кэшируем ошибку, чтобы можно было повторить
    throw error;
  });

  moduleCache.set(loader, promise);
  return promise;
}
