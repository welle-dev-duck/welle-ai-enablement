import Image from "next/image";
import type { ReactNode } from "react";
import type { Course } from "../../courses.types";

export function CourseHero({
  art,
  title,
  accent,
  eyebrow,
  description,
  children,
}: {
  art: Course["cover"];
  title: string;
  accent: string;
  eyebrow: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="courseHero">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>
          {title}
          {accent !== "." && <br />}
          <em>{accent}</em>
        </h1>
        <p>{description}</p>
        <div className="heroActions">{children}</div>
      </div>
      <div className={"flightArt " + art} aria-hidden="true">
        <svg viewBox="0 0 600 380">
          <path d="M8 334H155Q180 334 180 309V247Q180 222 205 222H350Q375 222 375 197V115Q375 90 400 90H680" />
          <circle cx="8" cy="334" r="6" />
          <circle cx="180" cy="268" r="6" />
        </svg>
        <Image
          loading="eager"
          unoptimized
          width={560}
          height={560}
          src={"/assets/" + art + ".webp"}
          alt=""
        />
      </div>
    </section>
  );
}
