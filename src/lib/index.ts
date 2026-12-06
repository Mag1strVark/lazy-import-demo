/**
 * Публичный баррель библиотеки и реестр ленивых модулей.
 *
 * Каждый экспорт загружается отдельным динамическим импортом. Чтобы добавить
 * новый элемент, зарегистрируйте его в `createLazyFunctions` или
 * `createLazyComponents` и расширьте публичный API.
 */
export type * from './components/Button';
export type * from './components/Chart';
export type * from './utils/format';
export type * from './utils/date';

import { createLazyComponents } from './lazyComponents';
import { createLazyFunctions } from './lazyFunctions';

/** Реестр лениво загружаемых функций демонстрационной библиотеки. */
const functions = createLazyFunctions({
  formatBytes: () =>
    import('./utils/format').then((module) => module.formatBytes),
  formatDate: () =>
    import('./utils/date').then((module) => module.formatDate),
});

/** Реестр лениво загружаемых компонентов демонстрационной библиотеки. */
const components = createLazyComponents({
  Button: () =>
    import('./components/Button').then((module) => module.Button),
  Chart: () =>
    import('./components/Chart').then((module) => module.Chart),
});

/**
 * Лениво загружаемые функции библиотеки. Результат и ошибка передаются в
 * колбэки onSuccess/onError.
 */
export const { formatBytes, formatDate } = functions;

/**
 * Лениво загружаемые компоненты библиотеки. Они сами показывают состояние
 * загрузки, поэтому `Suspense` в месте использования не нужен.
 */
export const { Button, Chart } = components;

/** Тип публичного API библиотеки. */
export type LibAPI = typeof components & typeof functions;

/** Ключи публичного API библиотеки. */
export type LibKey = keyof LibAPI;
