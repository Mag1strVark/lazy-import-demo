import { loadModule, type LazyLoaders } from './lazy';

/** Публичные функции, построенные по реестру загрузчиков. */
type FunctionExports<S extends LazyLoaders> = {
  [K in keyof S]: S[K] extends () => Promise<infer F>
    ? F extends (...args: any[]) => any
      ? (...args: Parameters<F>) => Promise<Awaited<ReturnType<F>>>
      : never
    : never;
};

/**
 * Создаёт ленивую библиотеку функций с кэшированием загруженных модулей.
 *
 * Каждая функция становится асинхронной обёрткой. Успешные загрузки
 * кэшируются, а ошибки удаляются из кэша, чтобы следующий вызов мог повторить
 * загрузку.
 *
 * @template S - Реестр загрузчиков функций.
 * @param spec - Ленивые функции.
 * @returns Публичные функции.
 *
 * @example
 * const functions = createLazyFunctions({
 *   formatDate: () =>
 *     import('./utils/date').then((module) => module.formatDate),
 * });
 *
 * const { formatDate } = functions;
 */
export function createLazyFunctions<const S extends LazyLoaders>(
  spec: S,
): FunctionExports<S> {
  const keys = Object.keys(spec) as (keyof S & string)[];
  const libraryExports = {} as FunctionExports<S>;

  for (const key of keys) {
    const loadFunction = spec[key] as () => Promise<
      (...args: unknown[]) => unknown
    >;
    const asyncFunction = async (...args: unknown[]) => {
      const implementation = await loadModule(loadFunction);
      return implementation(...args);
    };

    (libraryExports as Record<string, unknown>)[key] = asyncFunction;
  }

  return libraryExports;
}
