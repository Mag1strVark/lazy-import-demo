// Демо-данные для графика.
const DEMO_VALUES = [12, 18, 15, 27, 24, 34, 30, 42, 38, 47, 44, 52];

const WIDTH = 320;
const HEIGHT = 160;
const PADDING = 16;

/**
 * Демонстрационный график по фиксированному массиву значений.
 *
 * @returns SVG-график с осями и точками данных.
 */
export function Chart() {
  const min = Math.min(...DEMO_VALUES);
  const max = Math.max(...DEMO_VALUES);
  const range = max - min || 1;
  const step = (WIDTH - PADDING * 2) / (DEMO_VALUES.length - 1);

  const points = DEMO_VALUES.map((value, index) => {
    const x = PADDING + index * step;
    const y =
      HEIGHT -
      PADDING -
      ((value - min) / range) * (HEIGHT - PADDING * 2);

    return { x, y };
  });

  const polyline = points.map(({ x, y }) => `${x},${y}`).join(' ');

  return (
    <svg
      className="chart"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Демонстрационный график по массиву чисел"
    >
      <title>Демонстрационный график</title>
      <line
        x1={PADDING}
        y1={HEIGHT - PADDING}
        x2={WIDTH - PADDING}
        y2={HEIGHT - PADDING}
        stroke="#2a3b4f"
        strokeWidth="1"
      />
      <line
        x1={PADDING}
        y1={PADDING}
        x2={PADDING}
        y2={HEIGHT - PADDING}
        stroke="#2a3b4f"
        strokeWidth="1"
      />
      <polyline
        points={polyline}
        fill="none"
        stroke="#60a5fa"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {points.map(({ x, y }, index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r="2.5"
          fill="#93c5fd"
        />
      ))}
    </svg>
  );
}
