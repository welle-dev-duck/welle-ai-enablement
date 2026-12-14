"use client";
import { Fragment, useState } from "react";
import { Icon } from "./icons";
import type { CalculatorData } from "./landing.types";
import { estimate, money, format } from "./estimate";
import { Timeline } from "./timeline";

const ranges = [
  ["seats", "fő", 1, 100, 1],
  ["volume", "db", 1, 500, 1],
  ["minutes", "perc", 0, 120, 1],
  ["rate", "Ft", 1000, 50000, 500],
] as const;
const clampCost = (value: string) =>
  Math.min(999999999, Math.max(0, Math.round(Number(value) || 0)));
export function Calculator({
  data,
  plans,
}: {
  data: CalculatorData;
  plans: { name: string; price: number }[];
}) {
  const initial = {
    seats: 1,
    ...data.defaults,
    course: 0,
    monthlySupport: 0,
    extra: "0",
  };
  const [fields, setFields] = useState(initial);
  const { annual, hours, total, fee, percentage, period, required, balance } =
    estimate({
      ...fields,
      price: plans[fields.course].price,
      extra: clampCost(fields.extra),
    });
  return (
    <section className="folder roi" id="roi" aria-labelledby="roiTitle">
      <div className="wrap pad">
        <div className="spread">
          <h2 id="roiTitle">
            Mikor <em>térül meg?</em>
          </h2>
          <p className="lead">{data.intro}</p>
        </div>
        <div className="calculation">
          <form
            id="inputs"
            onSubmit={(e) => e.preventDefault()}
            onReset={(e) => {
              e.preventDefault();
              setFields(initial);
            }}
          >
            <label htmlFor="course">
              {data.labels.course}{" "}
              <output htmlFor="course">{money(fee)}</output>
            </label>
            <select
              id="course"
              value={fields.course}
              onChange={(e) =>
                setFields({ ...fields, course: e.target.selectedIndex })
              }
            >
              {plans.map(({ name }, i) => (
                <option value={i} key={name}>
                  {name}
                </option>
              ))}
            </select>
            {"package" in data.labels && (
              <>
                <label htmlFor="package">{data.labels.package}</label>
                <select
                  id="package"
                  value={fields.monthlySupport}
                  onChange={(e) =>
                    setFields({
                      ...fields,
                      monthlySupport: Number(e.target.value),
                    })
                  }
                >
                  {data.packages.map((option) => (
                    <option value={option.price} key={option.price}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </>
            )}
            {ranges.map(([key, unit, min, max, step]) => {
              const title =
                key === "seats"
                  ? "seats" in data.labels
                    ? data.labels.seats
                    : null
                  : data.labels[key];
              const value = format(fields[key]) + " " + unit;
              return (
                title && (
                  <Fragment key={key}>
                    <label htmlFor={key}>
                      {title} <output htmlFor={key}>{value}</output>
                    </label>
                    <input
                      id={key}
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={fields[key]}
                      aria-valuetext={value}
                      onChange={(e) =>
                        setFields({ ...fields, [key]: e.target.valueAsNumber })
                      }
                    />
                  </Fragment>
                )
              );
            })}
            <label htmlFor="extra">{data.labels.extra}</label>
            <input
              id="extra"
              type="number"
              step={1}
              min={0}
              max={999999999}
              inputMode="numeric"
              value={fields.extra}
              onChange={(e) => setFields({ ...fields, extra: e.target.value })}
              onBlur={() =>
                setFields({ ...fields, extra: String(clampCost(fields.extra)) })
              }
              aria-describedby="hint"
            />
            <small id="hint">{data.hint}</small>
            <button type="reset" className="reset">
              Példa visszaállítása
            </button>
          </form>
          <div className="returns">
            <div className="numbers" aria-live="polite" aria-atomic="true">
              <div>
                Első éves ROI
                <strong
                  id="percentage"
                  className={percentage.length > 7 ? "compact" : ""}
                >
                  {percentage}
                </strong>
              </div>
              <div>
                Megtérülési idő
                <strong
                  id="months"
                  className={period.length > 7 ? "compact" : ""}
                >
                  {period}
                </strong>
              </div>
            </div>
            <figure className="estimate">
              <figcaption>
                <span>Idő értéke</span>
                <span>Teljes költség</span>
              </figcaption>
              <Timeline annual={annual} total={total} period={period} />
              <p id="minimum">
                Az egyéves megtérüléshez feladatonként legalább{" "}
                <strong>{format(required, 1)} percet</strong> kell nyerni.
              </p>
              <p id="hintMonth">
                {balance < 0
                  ? "Az első évben " +
                    money(-balance) +
                    " hiányzik a megtérüléshez."
                  : "Válassz hónapot a grafikonon az addigi egyenleghez."}
              </p>
            </figure>
            <dl>
              <div>
                <dt>Felszabaduló idő havonta</dt>
                <dd id="saved">
                  {hours < 1
                    ? Math.round(hours * 60) + " perc"
                    : format(hours, 2) + " óra"}
                </dd>
              </div>
              <div>
                <dt>Az idő értéke egy év alatt</dt>
                <dd id="annual">{money(annual)}</dd>
              </div>
              <div>
                <dt>Első éves költség</dt>
                <dd id="total">{money(total)}</dd>
              </div>
              <div>
                <dt>Egyenleg egy év után</dt>
                <dd id="balance">{money(balance)}</dd>
              </div>
            </dl>
            <details className="formula">
              <summary>
                Hogyan számolunk?
                <Icon name="plus" />
              </summary>
              {data.formula.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </details>
          </div>
        </div>
        <p className="note">{data.note}</p>
      </div>
    </section>
  );
}
