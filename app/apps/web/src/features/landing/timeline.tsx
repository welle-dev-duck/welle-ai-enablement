"use client";
import { useEffect, useRef, useState } from "react";
import { money, format } from "./estimate";

function axis(value: number) {
  if (value >= 1e9) return format(value / 1e9, 2) + " Mrd Ft";
  if (value >= 1e6) return format(value / 1e6, 2) + " M Ft";
  return value ? format(value / 1000, 1) + " e Ft" : "0 Ft";
}
export function Timeline({
  annual,
  total,
  period,
}: {
  annual: number;
  total: number;
  period: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  const [month, setMonth] = useState(12);
  const [visible, show] = useState(false);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width)
        setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const height = width < 440 ? 238 : 270,
    left = width < 370 ? 69 : 79,
    right = width - 18,
    base = height - 31;
  const ceiling = Math.max(annual, total);
  const order = 10 ** Math.floor(Math.log10(ceiling / 4));
  const step =
    ([1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10].find(
      (s) => s * order * 4 >= ceiling,
    ) ?? 10) * order;
  const x = (m: number) => left + (m / 12) * (right - left),
    y = (n: number) => base - (n / (step * 4)) * (base - 42);
  const cost = y(total),
    line = "M" + left + " " + base + "L" + right + " " + y(annual);
  const crossing = annual >= total ? x((total / annual) * 12) : null;
  const value = Math.round((annual * month) / 12),
    balance = value - total;
  const badge = period.length * 7 + 25;
  function inspect(event: React.PointerEvent<HTMLInputElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setMonth(
      Math.round(
        12 * Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      ),
    );
    show(true);
  }
  return (
    <div className="timeline" ref={ref}>
      <svg
        id="plot"
        viewBox={"0 0 " + width + " " + height}
        role="img"
        aria-labelledby="plotTitle plotDesc"
      >
        <title id="plotTitle">
          A felszabaduló idő értéke és a teljes ráfordítás
        </title>
        <desc id="plotDesc">
          A teljes költség {money(total)}, a felszabaduló idő éves értéke{" "}
          {money(annual)}.
        </desc>
        <defs>
          <pattern
            id="gain"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <path d="M0 0V7" stroke="#8faeff" strokeWidth="2.2" opacity=".54" />
          </pattern>
        </defs>
        <g id="axes">
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <path
                d={"M" + left + " " + y(step * i) + "H" + right}
                stroke="#cedcff"
                opacity={i ? 0.18 : 0.38}
              />
              <text x={left - 10} y={y(step * i) + 4} textAnchor="end">
                {axis(step * i)}
              </text>
            </g>
          ))}
          {[0, 3, 6, 9, 12].map((i) => (
            <g key={i}>
              <path d={"M" + x(i) + " " + base + "v6"} stroke="#7793cb" />
              <text x={x(i)} y={base + 25} textAnchor="middle">
                {i ? i + ". hó" : "0"}
              </text>
            </g>
          ))}
        </g>
        <path d={line + "V" + base + "Z"} fill="#7ba5ff" opacity=".12" />
        {crossing !== null && (
          <path
            d={
              "M" +
              crossing +
              " " +
              cost +
              "L" +
              right +
              " " +
              y(annual) +
              "V" +
              cost +
              "Z"
            }
            fill="url(#gain)"
          />
        )}
        <path
          d={"M" + left + " " + cost + "H" + right}
          stroke="#ffc086"
          strokeWidth="2"
          strokeDasharray="6 5"
        />
        <path
          d={line}
          stroke="#96bbff"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {visible ? (
          <g>
            <path
              d={"M" + x(month) + " 15V" + base}
              stroke="white"
              opacity=".8"
              strokeDasharray="2 4"
            />
            <circle
              cx={x(month)}
              cy={y(value)}
              r="5"
              fill="#10192f"
              stroke="#bbd2ff"
              strokeWidth="3"
            />
          </g>
        ) : (
          crossing !== null && (
            <g>
              <path
                d={"M" + crossing + " " + cost + "V" + base}
                stroke="#ffc086"
                strokeDasharray="3 4"
              />
              <circle
                cx={crossing}
                cy={cost}
                r="6"
                stroke="#10192f"
                strokeWidth="2.5"
                fill="#ffc086"
              />
              <g
                transform={
                  "translate(" +
                  Math.min(
                    right - badge,
                    Math.max(left, crossing - badge / 2),
                  ) +
                  " " +
                  (cost - 38) +
                  ")"
                }
              >
                <rect width={badge} height="26" rx="13" fill="#ffc98d" />
                <text
                  x={badge / 2}
                  y="17.5"
                  textAnchor="middle"
                  fill="#111d39"
                  fontWeight="700"
                >
                  {period}
                </text>
              </g>
            </g>
          )
        )}
      </svg>
      <input
        id="month"
        type="range"
        min={0}
        max={12}
        value={month}
        aria-label="Hónap kiválasztása a grafikonon"
        aria-describedby="hintMonth"
        aria-valuetext={
          month +
          ". hónap · Időérték " +
          money(value) +
          " · Egyenleg " +
          money(balance)
        }
        style={{
          left: (left / width) * 100 + "%",
          width: ((right - left) / width) * 100 + "%",
        }}
        onFocus={() => show(true)}
        onBlur={() => show(false)}
        onChange={(e) => {
          setMonth(e.target.valueAsNumber);
          show(true);
        }}
        onPointerDown={inspect}
        onPointerMove={inspect}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") show(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") show(false);
        }}
      />
      {visible && (
        <div
          className="tooltip"
          style={{
            left: Math.max(0, Math.min(width - 240, x(month) - 120)),
            top: y(value) > 118 ? y(value) - 105 : y(value) + 14,
          }}
        >
          <strong>{month}. hónap</strong>
          <span>
            Időérték <b>{money(value)}</b>
          </span>
          <span>
            Egyenleg{" "}
            <b>
              {balance > 0 ? "+" : ""}
              {money(balance)}
            </b>
          </span>
        </div>
      )}
    </div>
  );
}
