import {
  createElement,
  useEffect,
  useState,
  type ComponentProps,
  type ComponentType,
} from 'react';
import { loadModule, type LazyLoaders } from './lazy';

/** Публичные компоненты, построенные по реестру загрузчиков. */
type ComponentExports<S extends LazyLoaders> = {
  [K in keyof S]: S[K] extends () => Promise<infer C>
    ? C extends ComponentType<any>
      ? ComponentType<ComponentProps<C>>
      : never
    : never;
};

type AnyComponent = ComponentType<any>;

/**
 * Создаёт компонент, который сам запускает загрузку модуля и показывает
 * заглушку до её завершения.
 *
 * В отличие от `React.lazy`, такой компонент не приостанавливает рендер через
 * `Suspense`: загрузка начинается в эффекте, а после успешного импорта
 * компонент перерисовывается. Ошибка пробрасывается в ближайшую границу
 * ошибок, поэтому её можно обработать на уровне приложения.
 *
 * @param key - Имя компонента для текста загрузки.
 * @param loadComponent - Загрузчик компонента.
 * @returns Компонент-обёртка с тем же контрактом пропсов.
 */
function createLazyComponent(
  key: string,
  loadComponent: () => Promise<AnyComponent>,
): AnyComponent {
  let resolvedComponent: AnyComponent | null = null;

  return function LazyComponent(props: any) {
    const [Component, setComponent] = useState<AnyComponent | null>(
      () => resolvedComponent,
    );
    const [error, setError] = useState<unknown>(null);

    useEffect(() => {
      if (Component) {
        return;
      }

      let active = true;

      loadModule(loadComponent).then(
        (loadedComponent) => {
          resolvedComponent = loadedComponent;

          if (active) {
            setComponent(() => loadedComponent);
          }
        },
        (reason: unknown) => {
          if (active) {
            setError(reason);
          }
        },
      );

      return () => {
        active = false;
      };
    }, [Component, loadComponent]);

    if (error) {
      throw error;
    }

    if (!Component) {
      return createElement('p', { className: 'status' }, `Загрузка ${key}…`);
    }

    return createElement(Component, props);
  };
}

/**
 * Создаёт ленивую библиотеку React-компонентов с кэшированием загруженных
 * модулей.
 *
 * Каждый компонент загружает свой модуль при первом рендере и не требует
 * `Suspense` в месте использования. Успешные загрузки кэшируются, а ошибки
 * удаляются из кэша, чтобы следующий вызов мог повторить загрузку.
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
 *
 * // Suspense не нужен:
 * <Button>Готово</Button>;
 */
export function createLazyComponents<const S extends LazyLoaders>(
  spec: S,
): ComponentExports<S> {
  const keys = Object.keys(spec) as (keyof S & string)[];
  const libraryExports = {} as ComponentExports<S>;

  for (const key of keys) {
    const loadComponent = spec[key] as () => Promise<AnyComponent>;
    const LazyComponent = createLazyComponent(key, loadComponent);

    (libraryExports as Record<string, unknown>)[key] = LazyComponent;
  }

  return libraryExports;
}
