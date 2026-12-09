// Project evenly spaced contours of the career map into an isometric wireframe.
function project(x: number, z: number) {
  const peaks = [
    [0.23, 0.6, 0.68],
    [0.51, 0.42, 0.96],
    [0.74, 0.6, 0.78],
    [0.94, 0.34, 0.52],
  ]
  const height = peaks.reduce(
    (sum, [cx, cz, h]) => sum + h * Math.exp(-((x - cx) ** 2 * 70 + (z - cz) ** 2 * 12)),
    0,
  )
  const ridge = height * (1 + 0.06 * Math.sin(31 * x + 9 * z) + 0.05 * Math.sin(17 * z - 23 * x))
  return [30 + x * 430 + z * 95, 119 + z * 46 - x * 14 - ridge * 91]
    .map((v) => v.toFixed(1))
    .join(',')
}
export function Terrain() {
  return (
    <svg
      className="terrain"
      viewBox="0 0 570 175"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      {Array.from({ length: 24 }, (_, i) => (
        <polyline
          key={'x' + i}
          points={Array.from({ length: 65 }, (_, j) => project(j / 64, i / 23)).join(' ')}
        />
      ))}
      {Array.from({ length: 47 }, (_, i) => (
        <polyline
          key={'z' + i}
          points={Array.from({ length: 30 }, (_, j) => project(i / 46, j / 29)).join(' ')}
        />
      ))}
      <g className="survey-marks">
        {[
          [75, 34],
          [460, 33],
          [493, 123],
          [151, 111],
        ].map(([x, y]) => (
          <path key={x} d={`M${x - 3} ${y}h6m-3 -3v6`} />
        ))}
      </g>
    </svg>
  )
}
