"use client";
import { useT } from "@/i18n/use-t";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, CircleCheck, UsersRound } from "lucide-react";
import { authClient } from "@/features/auth/client/auth-client";
import { apiRequest } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { forints, type Batch, type Course } from "./courses.types";
import { organizationSlugFromName } from "@/features/organization/client/slug";

export function Account({ email }: { email: string }) {
  const t = useT();

  const router = useRouter();
  return (
    <details className="account">
      <summary>
        {t("courses.account")} <ChevronDown size={16} />
      </summary>
      <div>
        <strong>{email}</strong>
        <Link href="/orders">{t("courses.orders")}</Link>
        <button
          onClick={async () => {
            await authClient.signOut();
            router.replace("/courses");
            router.refresh();
          }}
        >
          {t("courses.signOut")}{" "}
        </button>
      </div>
    </details>
  );
}
class TeamError extends Error {}
function useAction() {
  const t = useT();

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function run(work: () => Promise<void>) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await work();
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 403
          ? t("courses.denied")
          : e instanceof ApiError && e.status === 409
            ? t("courses.stale")
            : e instanceof TeamError
              ? e.message
              : t("courses.failed"),
      );
      setPending(false);
    }
  }
  return { pending, run, error };
}

function Teams({ checkout }: { checkout?: number }) {
  const t = useT();

  const { data: teams, isPending } = authClient.useListOrganizations();
  const { data: active } = authClient.useActiveOrganization();
  const { run, error, pending } = useAction();
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  async function select(id: string) {
    const response = await authClient.organization.setActive({
      organizationId: id,
    });
    if (response.error) throw new TeamError(t("courses.selectionFailed"));
    window.location.assign(
      checkout ? window.location.pathname + "?seats=" + checkout : "/team",
    );
  }
  if (isPending) return <p>{t("courses.loadingTeams")}</p>;
  return (
    <div className="teams">
      {teams?.length ? (
        <>
          <label>
            {t("courses.team")}{" "}
            <select
              disabled={pending}
              value={active?.id ?? ""}
              onChange={(e) => void run(() => select(e.target.value))}
            >
              <option disabled value="">
                {t("courses.selectTeam")}{" "}
              </option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </label>
          {!creating && (
            <button
              type="button"
              className="textButton"
              onClick={() => setCreating(true)}
            >
              {t("courses.newTeam")}{" "}
            </button>
          )}
        </>
      ) : null}
      {(creating || !teams?.length) && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              const result = await authClient.organization.create({
                name: name.trim(),
                country: "HU",
                slug: organizationSlugFromName(name),
              });
              if (!result.data)
                throw new TeamError(t("courses.creationFailed"));
              await select(result.data.id);
            });
          }}
        >
          <label>
            {t("courses.teamName")}{" "}
            <input
              required
              maxLength={70}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button className="cta ink" disabled={pending || !name.trim()}>
            {t("courses.createTeam")}{" "}
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
export function Checkout({
  course,
  requestId,
  owned,
  login,
  seats,
}: {
  seats?: string;
  course: Course;
  requestId: string;
  owned: boolean;
  login: string | null;
}) {
  const t = useT();

  const [teamSelected, setTeamSelected] = useState(!!seats);
  const team = owned || teamSelected;
  const [quantity, setQuantity] = useState(seats ?? "5");
  const { data: active } = authClient.useActiveOrganization();
  const { pending, error, run } = useAction();
  const amount = team ? Number(quantity) : 1;
  const valid = Number.isInteger(amount) && amount > 0 && amount <= 100;
  const submit = () =>
    run(async () => {
      await apiRequest("/api/courses/orders/" + (team ? "team" : "personal"), {
        method: "POST",
        body: JSON.stringify({
          course: course.slug,
          requestId,
          ...(team ? { teamId: active?.id, quantity: amount } : {}),
        }),
      });
      window.location.assign(team ? "/team" : "/learn/" + course.slug);
    });
  const checkout = (
    <div
      className="checkout"
      id="course-checkout"
      hidden={owned && !teamSelected}
    >
      <p className="eyebrow">{owned ? t("courses.share") : t("courses.fee")}</p>
      <h2>
        {forints(course.price)} <small>{t("courses.vatPerPerson")}</small>
      </h2>
      <p>{t("courses.perpetual")}</p>
      {!owned && (
        <label className="check">
          <input
            type="checkbox"
            checked={team}
            onChange={(e) => setTeamSelected(e.target.checked)}
          />
          {t("courses.buyTeam")}{" "}
        </label>
      )}
      {team && (
        <>
          <label>
            {t("courses.seats")}{" "}
            <input
              type="number"
              min={1}
              max={100}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </label>
          {!login && <Teams checkout={valid ? amount : 5} />}
          <p>{t("courses.distribution")} </p>
        </>
      )}
      <div className="total">
        {t("courses.netTotal")}{" "}
        <b>{valid ? forints(amount * course.price) : t("courses.seatLimit")}</b>
      </div>
      {login ? (
        <a
          className="cta"
          href={
            team && valid
              ? login + encodeURIComponent("?seats=" + amount)
              : login
          }
        >
          {t("courses.loginToBuy")} <ArrowRight />
        </a>
      ) : (
        <button
          className="cta"
          onClick={submit}
          disabled={pending || !valid || (team && !active)}
        >
          {pending ? t("courses.pending") : t("courses.simulate")}{" "}
          <ArrowRight />
        </button>
      )}
      <small>{t("courses.noCharge")}</small>
      {error && <p role="alert">{error}</p>}
    </div>
  );
  return (
    <aside className={owned ? "box ownedCourse" : "box"}>
      {owned && (
        <>
          <div className="ownership">
            <CircleCheck size={20} aria-hidden="true" />
            {t("courses.owned")}
          </div>
          <Link className="cta" href={"/learn/" + course.slug}>
            {t("courses.resume")} <ArrowRight aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="teamPurchaseToggle"
            aria-expanded={teamSelected}
            aria-controls="course-checkout"
            disabled={pending}
            onClick={() => setTeamSelected(!teamSelected)}
          >
            <UsersRound size={19} aria-hidden="true" />
            {t("courses.buyTeam")}
            <ChevronDown size={18} aria-hidden="true" />
          </button>
        </>
      )}
      {checkout}
    </aside>
  );
}
export function Claim({ link, course }: { link: string; course: string }) {
  const t = useT();

  const router = useRouter();
  const { pending, error, run } = useAction();
  return (
    <>
      <button
        className="cta"
        disabled={pending}
        onClick={() =>
          void run(async () => {
            await apiRequest("/api/courses/claims/" + link, {
              method: "POST",
              body: "{}",
            });
            router.replace("/learn/" + course);
          })
        }
      >
        {t("courses.activate")} <ArrowRight />
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
function BatchActions({ item, origin }: { item: Batch; origin: string }) {
  const t = useT();

  const link = origin + "/redeem/" + item.link;
  const { run, pending, error } = useAction();
  const [copied, setCopied] = useState(false);
  function change(action: "replace" | "disable") {
    if (!window.confirm(t("courses.changeConfirmation"))) return;
    void run(async () => {
      await apiRequest("/api/courses/batches/" + item.link + "/" + action, {
        method: "POST",
        body: "{}",
      });
      window.location.reload();
    });
  }
  return (
    <>
      {!item.disabled && item.remaining > 0 && (
        <>
          <label>
            {t("courses.activationLink")}{" "}
            <input readOnly value={link} onFocus={(e) => e.target.select()} />
          </label>
          <div className="row">
            <button
              className="cta"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
            >
              {copied ? t("courses.copied") : t("courses.copy")}
            </button>
            <a href={link}>{t("courses.selfClaim")}</a>
          </div>
        </>
      )}
      {item.remaining > 0 && (
        <div className="row">
          <button
            className="textButton"
            disabled={pending}
            onClick={() => change("replace")}
          >
            {t("courses.replace")}{" "}
          </button>
          {!item.disabled && (
            <button
              className="textButton"
              disabled={pending}
              onClick={() => change("disable")}
            >
              {t("courses.disable")}{" "}
            </button>
          )}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function TeamArea({
  items,
  courses,
  origin,
}: {
  items: Batch[] | null;
  courses: Course[];
  origin: string;
}) {
  const t = useT();

  return (
    <div className="columns">
      <aside className="box">
        <h2>{t("courses.switchTeam")}</h2>
        <Teams />
      </aside>
      <section>
        {items?.length ? (
          items.map((item) => (
            <div key={item.orderId} className="box">
              <p className="eyebrow">
                {item.disabled
                  ? t("courses.disabled")
                  : t("courses.remaining", { count: item.remaining })}
              </p>
              <h2>{courses.find((c) => c.slug === item.course)?.title}</h2>
              <p>
                {t("courses.claimed", {
                  count: item.quantity,
                  used: item.quantity - item.remaining,
                })}
              </p>
              <BatchActions origin={origin} item={item} />
            </div>
          ))
        ) : (
          <div className="box">
            <h2>{t("courses.teamCourses")}</h2>
            <p>
              {items ? t("courses.noPurchases") : t("courses.managerRequired")}
            </p>
            <Link className="cta" href="/courses">
              {t("courses.catalog")} <ArrowRight />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
