"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "./icons";
import { Interest, showDemo } from "./actions";
import type { Slide, PageSlug } from "./landing.types";

function Route({ slug }: { slug: PageSlug }) {
  return (
    <svg className="route" viewBox="0 0 860 620" fill="none" aria-hidden="true">
      {slug === "engineering" ? (
        <>
          <path d="M40 536H194Q218 536 218 512V440Q218 413 245 413H520Q555 413 555 378V222Q555 193 584 193H954" />
          <circle cx="40" cy="536" r="7" />
          <circle cx="555" cy="292" r="7" />
        </>
      ) : slug === "management" ? (
        <>
          <path d="M940 385Q825 475 730 399T516 414T259 414T-40 445" />
          <path
            d="M920 426Q820 510 723 430T520 451T257 450T5 473"
            opacity=".45"
          />
        </>
      ) : slug === "automatizalas" ? (
        <>
          <path d="M920 410H706Q645 410 622 457L585 520Q561 560 500 560H298Q254 560 230 515L190 445Q165 410 121 410H24" />
          <circle cx="24" cy="410" r="6" />
        </>
      ) : (
        <>
          <path d="M928 148C809 196 700 470 522 463 361 457 215 303 158 389 93 487 286 532 292 401 298 269 126 316 64 527" />
          <path className="tip" d="m62 505 1 24 19-16" />
        </>
      )}
    </svg>
  );
}
export function Hero({
  slug,
  slides,
  audience,
  action,
  secondary,
}: {
  slug: PageSlug;
  slides: Slide[];
  audience: string;
  action: string;
  secondary?: string;
}) {
  const home = slug === "index";
  const digital = slug === "engineering";
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(() =>
    slides.findIndex((s) => s.slug === slug),
  );
  const slide = slides[current];
  const start = useRef<React.Touch | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function close(event: MouseEvent) {
      if (!toggle.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  function turn(direction: number) {
    const next = (current + direction + slides.length) % slides.length;
    setCurrent(next);
    return next;
  }
  return (
    <div
      className="cover"
      id="kezdes"
      onPointerMove={(event) => {
        if (
          event.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const style = event.currentTarget.style;
        style.setProperty(
          "--dx",
          (event.clientX / innerWidth - 0.5) * 23 + "px",
        );
        style.setProperty(
          "--dy",
          (event.clientY / innerHeight - 0.5) * 16 + "px",
        );
      }}
    >
      <header className="wrap">
        <Link className="brand" href="/" aria-label="Welle kezdőlap">
          <Image src="/assets/welle.svg" width={48} height={42} alt="" />
          Welle
        </Link>
        <nav id="menu" className={open ? "open" : ""} aria-label="Főmenü">
          {slides.slice(1).map((item) => (
            <Link
              key={item.slug}
              href={"/" + item.slug}
              aria-current={slug === item.slug ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          {home ? (
            <a href="#tamogatas">Havi támogatás</a>
          ) : (
            <a href="#roi">ROI-kalkulátor</a>
          )}
        </nav>
        <Interest />
        <button
          ref={toggle}
          className="toggle"
          aria-controls="menu"
          aria-expanded={open}
          aria-label="Menü"
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </header>
      <section
        className="hero wrap"
        aria-label="Bemutatkozás"
        aria-roledescription={home ? "képgaléria" : undefined}
      >
        <div className="heroText">
          <div
            aria-live="polite"
            aria-atomic="true"
            id="intro"
            className={home && slide.slug === "management" ? "teamTitle" : ""}
          >
            <div className="audience">{audience}</div>
            <h1 key={slide.slug}>
              {slide.heading[0]}
              <br />
              <em>{slide.heading[1]}</em>
            </h1>
            <p>{slide.description}</p>
          </div>
          <div className="actions">
            <Link
              className="pill primary"
              href={home && current !== 0 ? "/" + slide.slug : "#workshopok"}
              id="showOffers"
            >
              <span>{home ? slide.label : action}</span>
              <Icon direction="se" />
            </Link>
            {digital ? (
              <a className="try" href="#tananyag">
                {secondary}
                <Icon direction="ne" />
              </a>
            ) : (
              !home && (
                <button className="try" onClick={showDemo}>
                  <svg viewBox="0 0 36 36" aria-hidden="true">
                    <circle cx="18" cy="18" r="16.8" />
                    <path d="m15 12 9 6-9 6Z" />
                  </svg>
                  {secondary}
                </button>
              )
            )}
          </div>
        </div>
        <div
          className="flight"
          onTouchStart={(e) => {
            start.current = e.touches[0];
          }}
          onTouchEnd={(e) => {
            if (!home || !start.current) return;
            const touch = e.changedTouches[0],
              dx = start.current.clientX - touch.clientX;
            if (
              Math.abs(dx) >
              Math.max(46, Math.abs(start.current.clientY - touch.clientY))
            )
              turn(Math.sign(dx));
          }}
        >
          <Route slug={slug} />
          <div className="paper">
            {(home ? slides : [slide]).map((item) => (
              <Image
                unoptimized
                key={item.slug}
                className={item.slug === slide.slug ? "current" : ""}
                aria-hidden={item.slug !== slide.slug}
                src={"/assets/" + item.image}
                width={1254}
                height={1254}
                alt={item.alt}
                loading={item.slug === slide.slug ? "eager" : "lazy"}
                fetchPriority={item.slug === slide.slug ? "high" : "auto"}
              />
            ))}
          </div>
        </div>
        <div className="heroFoot">
          <a className="down" href={home ? "#workshopok" : "#modszer"}>
            <Icon />
            Görgess tovább
          </a>
          {home ? (
            <div
              className="controls"
              role="group"
              aria-label="Bemutatkozó oldalak"
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  const i = turn(e.key === "ArrowLeft" ? -1 : 1);
                  e.currentTarget
                    .querySelectorAll<HTMLButtonElement>("#steps button")
                    [i].focus();
                }
              }}
            >
              <button
                aria-label="Előző kép"
                className="round back"
                onClick={() => turn(-1)}
              >
                <Icon />
              </button>
              <div id="steps">
                {slides.map((item, i) => (
                  <button
                    key={item.slug}
                    aria-label={item.heading.join(" ")}
                    aria-current={current === i ? true : undefined}
                    onClick={() => setCurrent(i)}
                  />
                ))}
              </div>
              <button
                aria-label="Következő kép"
                className="round"
                onClick={() => turn(1)}
              >
                <Icon />
              </button>
            </div>
          ) : (
            <div className="minor">
              {digital ? (
                <a href="#tananyag">Tananyag</a>
              ) : (
                <a href="#tamogatas">Utánkövetés</a>
              )}
              <a href="#gyik">GYIK</a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
