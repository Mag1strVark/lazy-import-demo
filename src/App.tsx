import {
  Component,
  Suspense,
  useState,
  type ReactNode,
} from 'react';
import { Button, Chart, formatBytes, formatDate } from './lib';

type ComponentName = 'Button' | 'Chart';
type View =
  | { kind: 'text'; title: string; value: string }
  | { kind: 'component'; title: ComponentName };

// Демо-данные для вызовов утилит.
const DEMO_BYTES = 1536;
const DEMO_DATE = new Date(2026, 11, 5);

/**
 * Сообщение об ошибке загрузки ленивого компонента.
 *
 * @returns Текст ошибки для пользователя.
 */
function LoadError() {
  return <p className="status status-error">Не удалось загрузить компонент.</p>;
}

/** Пропсы границы ошибок для ленивых компонентов. */
interface LazyErrorBoundaryProps {
  children: ReactNode;
}

/** Состояние границы ошибок для ленивых компонентов. */
interface LazyErrorBoundaryState {
  hasError: boolean;
}

/**
 * Перехватывает ошибки загрузки и рендеринга ленивых компонентов.
 */
class LazyErrorBoundary extends Component<
  LazyErrorBoundaryProps,
  LazyErrorBoundaryState
> {
  state: LazyErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): LazyErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <LoadError />;
    }

    return this.props.children;
  }
}

/**
 * Приводит неизвестное значение ошибки к тексту для пользователя.
 *
 * @param error - Перехваченное значение ошибки.
 * @returns Сообщение ошибки или текст для неизвестного случая.
 */
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Неизвестная ошибка';
}

/**
 * Главная страница демонстрации ленивой загрузки модулей.
 *
 * Позволяет загружать компоненты и утилиты по требованию и показывает результат.
 *
 * @returns Интерфейс демонстрационного приложения.
 */
export default function App() {
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [demoClicks, setDemoClicks] = useState(0);

  async function loadFormatBytes() {
    setError(null);

    try {
      const value = await formatBytes(DEMO_BYTES);
      setView({
        kind: 'text',
        title: `formatBytes(${DEMO_BYTES})`,
        value,
      });
    } catch (reason) {
      setError(errorMessage(reason));
    }
  }

  async function loadFormatDate() {
    setError(null);

    try {
      const value = await formatDate(DEMO_DATE);
      setView({
        kind: 'text',
        title: 'formatDate(05.12.2026)',
        value,
      });
    } catch (reason) {
      setError(errorMessage(reason));
    }
  }

  function loadComponent(key: ComponentName) {
    setError(null);
    setView({ kind: 'component', title: key });
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Vite + React 19 + TypeScript</p>
        <h1>Грузим только нужный файл</h1>
        <p className="lead">
          Баррель <code>src/lib/index.ts</code> не тянет всю библиотеку: каждый
          пункт меню превращается в отдельный динамический импорт.
        </p>
        <p className="hint">
          Открой DevTools → Network → JS и нажми кнопку.
        </p>
      </header>

      <section className="panel" aria-labelledby="actions-title">
        <div className="section-heading">
          <h2 id="actions-title">Что загрузить?</h2>
          <span className="badge">lazy.ts кэширует Promise</span>
        </div>

        <div className="actions">
          <button type="button" className="action" onClick={loadFormatBytes}>
            <span className="action-name">formatBytes</span>
            <span className="action-file">utils/format.ts</span>
          </button>
          <button type="button" className="action" onClick={loadFormatDate}>
            <span className="action-name">formatDate</span>
            <span className="action-file">utils/date.ts</span>
          </button>
          <button
            type="button"
            className="action"
            onClick={() => loadComponent('Chart')}
          >
            <span className="action-name">Chart</span>
            <span className="action-file">components/Chart.tsx</span>
          </button>
          <button
            type="button"
            className="action"
            onClick={() => loadComponent('Button')}
          >
            <span className="action-name">Button</span>
            <span className="action-file">components/Button.tsx</span>
          </button>
        </div>
      </section>

      <section className="panel result-panel" aria-labelledby="result-title">
        <div className="section-heading">
          <h2 id="result-title">Результат</h2>
          {view ? <span className="badge">последний вызов</span> : null}
        </div>

        <div className="result" aria-live="polite">
          {error ? (
            <p className="status status-error">Ошибка: {error}</p>
          ) : view ? (
            <>
              <p className="result-title">
                <code>{view.title}</code>
              </p>
              {view.kind === 'text' ? (
                <p className="result-value">{view.value}</p>
              ) : (
                <LazyErrorBoundary key={view.title}>
                  <Suspense
                    fallback={<p className="status">Загрузка {view.title}…</p>}
                  >
                    {view.title === 'Chart' ? (
                      <Chart />
                    ) : (
                      <Button
                        onClick={() => setDemoClicks((count) => count + 1)}
                      >
                        Кнопка из библиотеки · нажатий: {demoClicks}
                      </Button>
                    )}
                  </Suspense>
                </LazyErrorBoundary>
              )}
            </>
          ) : (
            <p className="status">
              Пока ничего не загружено. Нажми любую кнопку выше.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
