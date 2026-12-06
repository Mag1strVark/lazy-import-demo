import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * Пропсы библиотечной кнопки.
 *
 * Дополняет стандартные атрибуты HTML-кнопки обязательным содержимым.
 */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Содержимое кнопки. */
  children: ReactNode;
}

/**
 * Кнопка из лениво загружаемой библиотеки.
 *
 * @param props - Пропсы кнопки, включая стандартные атрибуты `<button>`.
 * @returns Кнопка с базовыми классами библиотеки.
 */
export function Button({ children, className, ...props }: ButtonProps) {
  const classes = ['lib-button', className].filter(Boolean).join(' ');

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
