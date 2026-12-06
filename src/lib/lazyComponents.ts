import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { loadModule, type LazyLoaders } from './lazy';

/** Публичные компоненты, построенные по реестру загрузчиков. */
type ComponentExports<S extends LazyLoaders> = {
  [K in keyof S]: S[K] extends () => Promise<infer C>
    ? C extends ComponentType<any>
      ? LazyExoticComponent<C>
      : never
    : never;
};

/**
 * Создаёт ленивую библиотеку React-компонентов с кэшированием загруженных
 * модулей.
 *
 * Каждый компонент становится `React.lazy`-компонентом. Успешные загрузки
 * кэшируются, а ошибки удаляются из кэша, чтобы следующий вызов мог повторить
 * загрузку.
 *
 * @template S - Реестр загрузчиков компонентов.
 * @param spec - Ленивые компоненты.
 * @returns Публичные компоненты.
 *
 * @example
 * const components = createLazyComponents({
 *   Button: () =>
 *     import('./components/Button').then((module) => module.Button),
 * });
 *
 * const { Button } = components;
 */
export function createLazyComponents<const S extends LazyLoaders>(
  spec: S,
): ComponentExports<S> {
  const keys = Object.keys(spec) as (keyof S & string)[];
  const libraryExports = {} as ComponentExports<S>;

  for (const key of keys) {
    const loadComponent = spec[key] as () => Promise<ComponentType<any>>;
    const LazyComponent = lazy(() => {
      const promise = loadModule(loadComponent);
      return promise.then((Component) => ({ default: Component }));
    });

    (libraryExports as Record<string, unknown>)[key] = LazyComponent;
  }

  return libraryExports;
}
