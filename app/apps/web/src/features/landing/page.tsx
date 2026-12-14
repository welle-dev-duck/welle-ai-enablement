import "server-only";
import Image from "next/image";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { connection } from "next/server";
import {
  departments,
  type Catalogue,
  type PageSlug,
  type Slide,
  type DepartmentPage,
} from "./landing.types";
import { Icon } from "./icons";
import { Hero } from "./hero";
import {
  Contact,
  Interest,
  SkillPath,
  ProgramActions,
  SeeSkills,
} from "./actions";
import { Method } from "./method";
import { Calculator } from "./calculator";
import { money } from "./estimate";

async function catalogue(): Promise<Catalogue> {
  const locale = await getLocale();
  return (await import(`../../../messages/landing/${locale}.json`)).default;
}
export async function metadataFor(slug: PageSlug) {
  const { title, description } = (await catalogue())[slug];
  return { title, description };
}
function Title({ parts }: { parts: string[] }) {
  return (
    <h2>
      {parts[0]} <em>{parts[1]}</em>
    </h2>
  );
}
function Programs({
  page,
  skills,
  automation,
}: {
  page: DepartmentPage;
  skills: Catalogue["pathsByProgram"];
  automation: boolean;
}) {
  return (
    <section className="folder programs" id="workshopok">
      <div className="wrap pad">
        <Title parts={page.programs} />
        <p className="choose">{page.intro}</p>
        <div className="catalog">
          <div className="sample">
            <Image
              unoptimized
              src={"/assets/" + page.image}
              width={1254}
              height={1254}
              alt={page.alt}
            />
          </div>
          <div>
            <div className="offers" id="offers">
              {page.plans.map((plan, index) => (
                <details name="workshops" key={plan.name} open={index === 0}>
                  <summary>
                    <span>
                      {plan.name}
                      <small>
                        {plan.time} · {plan.size}
                      </small>
                    </span>
                    <b>
                      {money(plan.price)}
                      {page.lessons.length > 0 && " / fő"}
                    </b>
                    <Icon name="plus" />
                  </summary>
                  <p>{plan.description}</p>
                  <SkillPath
                    phases={skills[plan.name as keyof typeof skills]}
                    automation={automation}
                    approval={index === 1}
                  />
                  <ProgramActions index={index} name={plan.name} />
                </details>
              ))}
            </div>
            <p className="fine">{page.fine}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
export async function LandingPage({ slug }: { slug: PageSlug }) {
  await connection();
  const content = await catalogue();
  const page = content[slug];
  const department = slug === "index" ? null : content[slug];
  const destination =
    slug === "index" ? "home" : slug === "automatizalas" ? "automation" : slug;
  const slides: Slide[] = (["index", ...departments] as const).map((key) => {
    const { heading, description, image, alt } = content[key];
    return {
      slug: key,
      heading,
      description,
      image,
      alt,
      label: key === "index" ? content.index.action : content[key].label,
    };
  });
  const options = department
    ? department.plans.map((plan) => plan.name + " · " + plan.time)
    : slides.slice(1).map((item) => item.label);
  options.push(...page.packages.map((item) => item.name));
  if (slug === "automatizalas")
    options.push("Csak folyamatfelmérés · 490 000 Ft");
  return (
    <div key={slug} className={"landing " + destination}>
      <a className="skip" href="#tartalom">
        Ugrás a tartalomra
      </a>
      <main id="tartalom">
        <Hero
          slug={slug}
          slides={slides}
          audience={page.audience}
          action={page.action}
          secondary={department?.secondary}
        />
        <section
          className="folder method"
          id={department ? "modszer" : "workshopok"}
        >
          <div className="tab" aria-hidden="true">
            <svg viewBox="0 0 58 26">
              <path d="m1 22 13-18 15 18L44 4l13 18M14 4l30 0M1 22h56" />
            </svg>
          </div>
          <div className="wrap pad">
            {department ? (
              <>
                <div className="spread">
                  <Title parts={department.method} />
                  <p className="lead">{department.lead}</p>
                </div>
                {department.steps.length > 0 && (
                  <ol className="sequence">
                    {department.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                )}
                <Method
                  slug={slug}
                  articles={department.articles}
                  cases={slug === "management" ? content.management.cases : []}
                  example={department.example}
                  demoAction={
                    slug !== "index" && slug !== "engineering"
                      ? content[slug].demoAction
                      : ""
                  }
                />
                <SeeSkills />
              </>
            ) : (
              <>
                <Title parts={content.index.method} />
                <div className="paths">
                  {slides.slice(1).map((item) => (
                    <Link key={item.slug} href={"/" + item.slug}>
                      <strong>{item.label}</strong>
                      <span>{item.description}</span>
                      <Icon direction="ne" />
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
        {department && (
          <Programs
            page={department}
            skills={content.pathsByProgram}
            automation={slug === "automatizalas"}
          />
        )}
        <section
          id={slug === "engineering" ? "tananyag" : "tamogatas"}
          className="folder support"
        >
          <div className="wrap pad">
            <div className="spread">
              <Title parts={page.support} />
              <p className="lead">{page.followUp}</p>
            </div>
            {slug === "engineering" ? (
              <>
                <div className="lessons">
                  {page.lessons.map((lesson, i) => (
                    <details key={lesson.title}>
                      <summary>
                        <span className="lessonNo">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>{lesson.title}</span>
                        <small>{lesson.time}</small>
                        <Icon name="plus" />
                      </summary>
                      <p>{lesson.description}</p>
                    </details>
                  ))}
                </div>
                <a
                  className="pill dark"
                  download="Engineering-skills.zip"
                  href="/assets/Engineering-skills.zip"
                >
                  Skillek letöltése ingyen ↓
                </a>
              </>
            ) : (
              <>
                <div className="retainers">
                  {page.packages.map((item) => (
                    <details open key={item.name}>
                      <summary>
                        {item.name} <Icon name="plus" />
                      </summary>
                      <p>{item.description}</p>
                      <strong>{item.price}</strong>
                      <SkillPath
                        support
                        phases={
                          content.pathsByProgram[
                            item.name as keyof Catalogue["pathsByProgram"]
                          ]
                        }
                      />
                      <Interest name={item.name} />
                    </details>
                  ))}
                </div>
                <p className="note">
                  {"supportNote" in page && page.supportNote}
                </p>
              </>
            )}
          </div>
        </section>
        {department && (
          <>
            <Calculator
              data={department.roi}
              plans={department.plans.map(({ name, price }) => ({
                name,
                price,
              }))}
            />
            <section id="gyik" className="folder faq">
              <div className="wrap pad">
                <h2>
                  Gyakori <em>kérdések.</em>
                </h2>
                <div className="questions">
                  {department.faq.map((item) => (
                    <details key={item.question}>
                      <summary>
                        {item.question}
                        <Icon name="plus" />
                      </summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <footer className="folder">
        <div className="wrap">
          <Title parts={page.footer} />
          <Interest footer />
          <div className="bottom">
            <a className="brand" href="#kezdes">
              <Image src="/assets/welle.svg" width={48} height={42} alt="" />
              Welle
            </a>
            <a href="#kezdes">
              Vissza az elejére <Icon direction="up" />
            </a>
          </div>
        </div>
      </footer>
      <Contact
        page={slug}
        options={options}
        question={page.question}
        placeholder={page.placeholder}
        choose={page.choose}
      />
    </div>
  );
}
