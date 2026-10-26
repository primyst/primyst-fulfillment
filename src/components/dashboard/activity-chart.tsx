"use client";

type Point = {
  label: string;
  value: number;
};

export function ActivityChart({ data }: { data: Point[] }) {
  const max = Math.max(...data.map((point) => point.value), 1);

  return (
    <div className="chart-wrap" aria-label="Orders created over the last seven days">
      <div className="chart-bars">
        {data.map((point) => {
          const height = point.value === 0 ? 4 : Math.max(10, (point.value / max) * 100);
          return (
            <div className="chart-column" key={point.label}>
              <span className="chart-value">{point.value}</span>
              <div className="chart-track">
                <div className="chart-bar" style={{ height: `${height}%` }} />
              </div>
              <span className="chart-label">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
