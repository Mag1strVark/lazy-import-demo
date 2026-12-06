import { loadModule, type LazyLoaders } from './lazy';

/** Колбэки завершения ленивого вызова функции. */
export interface LazyFunctionCallbacks<R> {
  /** Получает результат после загрузки модуля и выполнения функции. */
  onSuccess: (result: R) => void;
  /** Получает ошибку загрузки модуля или выполнения функции. */
  onError: (error: unknown) => void;
}

/** Публичные функции, построенные по реестру загрузчиков. */
type FunctionExports<S extends LazyLoaders> = {
  [K in keyof S]: S[K] extends () => Promise<infer F>
    ? F extends (...args: any[]) => any
      ? (
          ...args: [
            ...Parameters<F>,
            LazyFunctionCallbacks<Awaited<ReturnType<F>>>,
          ]
        ) => void
      : never
    : never;
};

type AnyFunction = (...args: any[]) => any;

/**
 * Создаёт функцию, которая загружает модуль при вызове и сообщает результат
 * через колбэки, не возвращая Promise наружу.
 *
 * @param key - Имя функции для текста ошибки.
 * @param loadFunction - Загрузчик реализации.
 * @returns Обёртка, принимающая аргументы функции и колбэки завершения.
 */
function createLazyFunction(
  key: string,
  loadFunction: () => Promise<AnyFunction>,
): (...args: any[]) => void {
  return (...args) => {
    const callbacks = args.pop() as
      | Partial<LazyFunctionCallbacks<unknown>>
      | undefined;

    if (
      !callbacks ||
      typeof callbacks.onSuccess !== 'function' ||
      typeof callbacks.onError !== 'function'
    ) {
      throw new TypeError(
        `Ленивая функция ${key} ожидает последним аргументом объект с onSuccess и onError.`,
      );
    }

    const { onSuccess, onError } = callbacks;

    void (async () => {
      try {
        const implementation = await loadModule(loadFunction);
        const result = await implementation(...args);
        onSuccess(result);
      } catch (error) {
        onError(error);
      }
    })();
  };
}

/**
 * Создаёт ленивую библиотеку функций с кэшированием загруженных модулей.
 *
 * Каждая функция принимает аргументы реализации и последним аргументом
 * объект с `onSuccess` и `onError`. Промисы наружу не выходят, но модуль
 * по-прежнему загружается при первом вызове. Успешные загрузки кэшируются, а
 * ошибки удаляются из кэша, чтобы следующий вызов мог повторить загрузку.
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
 *
 * formatDate(new Date(2026, 11, 5), {
 *   onSuccess: (value) => console.log(value),
 *   onError: (error) => console.error(error),
 * });
 */
export function createLazyFunctions<const S extends LazyLoaders>(
  spec: S,
): FunctionExports<S> {
  const keys = Object.keys(spec) as (keyof S & string)[];
  const libraryExports = {} as FunctionExports<S>;

  for (const key of keys) {
    const loadFunction = spec[key] as () => Promise<AnyFunction>;
    const lazyFunction = createLazyFunction(key, loadFunction);

    (libraryExports as Record<string, unknown>)[key] = lazyFunction;
  }

  return libraryExports;
}
