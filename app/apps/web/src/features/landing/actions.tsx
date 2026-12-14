"use client";
import { useState } from "react";
import { Icon } from "./icons";
import { apiRequest } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { CreateInquiryDtoSchema } from "@/generated/api.schemas";
import type { Phase, PageSlug } from "./landing.types";
import skills from "../../../messages/landing/skills.hu.json";

export function showDemo() {
  document.querySelector<HTMLDialogElement>("#demo")?.showModal();
}
export function closeOutside(event: React.MouseEvent<HTMLDialogElement>) {
  const box = event.currentTarget;
  if (event.target !== box) return;
  const rect = box.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    box.close();
}
export function Close() {
  return (
    <button
      className="round close"
      aria-label="Bezárás"
      onClick={(e) => e.currentTarget.closest("dialog")?.close()}
    >
      <Icon name="cross" />
    </button>
  );
}
export function Interest({
  name,
  footer = false,
  primary = false,
}: {
  name?: string;
  footer?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      className={
        primary
          ? "pill primary"
          : name
            ? undefined
            : footer
              ? "pill light"
              : "pill dark contact"
      }
      onClick={() => {
        const box = document.querySelector<HTMLDialogElement>("#contact")!;
        const select = box.querySelector("select")!;
        select.selectedIndex = name
          ? Array.from(select.options).findIndex(
              (option) => option.value.split(" · ")[0] === name,
            )
          : 0;
        box.showModal();
      }}
    >
      {name ? "Érdekel" : footer ? "Beszéljünk" : "Kapcsolat"}{" "}
      <Icon direction="ne" />
    </button>
  );
}
export function Contact({
  page,
  options,
  question,
  choose,
  placeholder,
}: {
  page: PageSlug;
  options: string[];
  question: string;
  choose: string;
  placeholder: string;
}) {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const input = CreateInquiryDtoSchema.safeParse({
      page,
      program: data.get("program"),
      email: String(data.get("email")).trim(),
      task: String(data.get("task")).trim(),
    });
    if (!input.success) {
      setError("Ellenőrizd az e-mail-címet és a megadott adatokat.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await apiRequest<void>("/api/inquiries", {
        method: "POST",
        body: JSON.stringify(input.data),
      });
      form.reset();
      if (form.closest("dialog")?.open) {
        setSent(true);
        requestAnimationFrame(() =>
          document.getElementById("received")?.focus(),
        );
      }
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 429
          ? "Túl sok kérés érkezett. Próbáld újra egy perc múlva."
          : "Az üzenetet nem sikerült menteni. Próbáld újra később.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <dialog
      id="contact"
      aria-labelledby="contactTitle"
      onClick={closeOutside}
      onClose={() => {
        setSent(false);
        setError("");
      }}
    >
      <Close />
      <h2 id="contactTitle">{sent ? "Köszönjük!" : "Beszéljünk."}</h2>
      <form method="post" hidden={sent} onSubmit={submit}>
        <p>{question}</p>
        <label htmlFor="program">Ami érdekel</label>
        <select name="program" id="program" disabled={pending}>
          {[choose, ...options].map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <label htmlFor="email">E-mail-címed</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          placeholder="neved@ceged.hu"
          required
          disabled={pending}
        />
        <label htmlFor="task">A feladat röviden</label>
        <textarea
          id="task"
          name="task"
          rows={3}
          maxLength={850}
          placeholder={placeholder}
          disabled={pending}
        />
        <small>
          Az adataidat az érdeklődésed megválaszolásához mentjük.{" "}
          <a href="/privacy" target="_blank" rel="noopener">
            Adatkezelési tájékoztató
          </a>
        </small>
        {error && <p role="alert">{error}</p>}
        <button className="pill dark" type="submit" disabled={pending}>
          {pending ? "Küldés…" : "Érdeklődés elküldése"} <Icon />
        </button>
      </form>
      {sent && (
        <p role="status" tabIndex={-1} id="received">
          Megkaptuk az érdeklődésedet. A megadott e-mail-címen keresünk.
        </p>
      )}
    </dialog>
  );
}
export function SeeSkills() {
  return (
    <a
      className="seeSkills"
      href="#offers"
      onClick={() => {
        if (!document.querySelector("#offers details[open]"))
          document.querySelector("#offers details")?.setAttribute("open", "");
      }}
    >
      AI-skillek sorrendje <span aria-hidden="true">↓</span>
    </a>
  );
}
export function SkillPath({
  phases,
  support,
  automation,
  approval,
}: {
  phases: Phase[];
  support?: boolean;
  automation?: boolean;
  approval?: boolean;
}) {
  const [selected, setSelected] = useState<{
    row: number;
    index: number;
    skill: string;
  }>();
  const Box = support ? "details" : "section",
    Heading = support ? "summary" : "h4";
  return (
    <Box className="skillPath">
      <Heading>AI-skillek sorrendje</Heading>
      <div className="pathIntro">
        {support
          ? "A végső jóváhagyás a felelősé. Válassz egy skillt a részletekhez."
          : automation
            ? "A mintaprojektet mi valósítjuk meg. Válassz egy skillt, és nézd meg, hogyan használnád az adott lépésben." +
              (approval
                ? " A második szakasz után csak a jóváhagyásoddal kezdjük a kivitelezést."
                : "")
            : "A skill egy újrahasználható utasítássor az AI-nak. A következő lépésben az általad ellenőrzött eredményt használod. Válassz egy skillt, és nézd meg, mit ad tovább."}
      </div>
      <ol>
        {phases.map(({ title, optional, skills: names }, row) => (
          <li key={title}>
            <div className="phaseLabel">
              {title}
              {optional && <i>Kihagyható</i>}
            </div>
            <div className="chain">
              {names.map((skill, index) => {
                const active =
                  selected?.row === row && selected.index === index;
                return (
                  <span className="linkStep" key={index}>
                    {index > 0 && <span aria-hidden="true">→</span>}
                    <button
                      type="button"
                      aria-expanded={active}
                      onClick={() =>
                        setSelected(active ? undefined : { row, index, skill })
                      }
                    >
                      {skill}
                    </button>
                  </span>
                );
              })}
            </div>
            <div
              className="stepInfo"
              hidden={selected?.row !== row}
              aria-live="polite"
            >
              {selected?.row === row &&
                skills[selected.skill as keyof typeof skills]}
            </div>
          </li>
        ))}
      </ol>
    </Box>
  );
}
export function ProgramActions({
  name,
  index,
}: {
  name: string;
  index: number;
}) {
  return (
    <div className="programActions">
      <Interest primary name={name} />
      <button
        onClick={() => {
          const select = document.querySelector<HTMLSelectElement>("#course")!;
          select.selectedIndex = index;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          document.getElementById("roi")?.scrollIntoView();
          select.focus({ preventScroll: true });
        }}
      >
        Megtérülés <Icon direction="se" />
      </button>
    </div>
  );
}
