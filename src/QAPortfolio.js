import React, { useEffect, useRef, useState } from "react";
import ContactForm from "./ContactForm";
import { checks } from "./checks";
import { bugs, certificates, education, games, GITHUB, jobs, LINKEDIN, platforms, skills } from "./data";
import { Check, HuntProvider, useHunt } from "./hunt";
import Level from "./Level";
import Code from "./Code";
import Review from "./Review";
import specs from "./specs.json";

const nav = [
  ["work", "Work"],
  ["automation", "Automation"],
  ["games", "Games"],
  ["skills", "Skills"],
  ["contact", "Contact"],
];

const minutes = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function Header() {
  return (
    <header className="header">
      <div className="wrap">
        <a className="name" href="#top">
          Simran Dhiman
        </a>
        <nav aria-label="Main">
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  const { active, start } = useHunt();
  const hunt = () => {
    if (!active) start();
    document.getElementById("work").scrollIntoView();
  };
  return (
    <section className="hero" id="top">
      <div className="wrap">
        <Level onCaughtAll={hunt} />
        <div className="hello">
          <img src={process.env.PUBLIC_URL + "/profile.jpg"} alt="Simran Dhiman" width="640" height="640" />
          <div>
            <p className="intro">
              I'm Simran, a QA engineer in Chandigarh, India. I've tested games on PlayStation, Xbox, Switch and PC,
              built a Playwright and TypeScript framework from scratch, and reviewed tests written by AI agents.
            </p>
            <p className="links">
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a href="#contact">Write to me</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function HuntInvite() {
  const { active, start, stop } = useHunt();
  return (
    <section className="invite" aria-labelledby="hunt-title">
      <div className="wrap">
        <div>
          <h2 id="hunt-title">Try both sides of my job</h2>
        </div>
        <div>
          <h3>Test by hand</h3>
          <p>Five bugs appear on this page. Find one and you'll see how I'd report it.</p>
          <button className="button button-light" type="button" onClick={active ? stop : start}>
            {active ? "Stop the hunt" : "Start the bug hunt"}
          </button>
        </div>
        <div>
          <h3>Judge the automation</h3>
          <p>An AI wrote three tests. Decide which ones are good enough to keep.</p>
          <a className="button button-light" href="#review">
            Review the AI's tests
          </a>
        </div>
      </div>
    </section>
  );
}

function Work() {
  const { isBroken } = useHunt();
  return (
    <section className="section work" id="work">
      <div className="wrap">
        <h2>Five years, one level at a time</h2>
        <ol className="jobs">
          {jobs.map((job) => {
            const planted = job.id === "virtualize";
            const years = planted && isBroken("dates") ? job.years.split(" - ").reverse().join(" - ") : job.years;
            return (
              <li key={job.id} className={job.points ? "job job-main" : "job"}>
                <div className="when">
                  <p className="years">
                    <Check label={`${job.company} dates`} bug={planted ? "dates" : undefined}>
                      <span data-years={job.company}>{years}</span>
                    </Check>
                  </p>
                  <img
                    src={`${process.env.PUBLIC_URL}/logos/${job.logo.file}`}
                    alt={`${job.company} logo`}
                    width={job.logo.width}
                    height={job.logo.height}
                  />
                </div>
                <div>
                  <h3>
                    {job.role}, {job.company}
                  </h3>
                  <p>{job.lead}</p>
                  {job.points && (
                    <ul>
                      {job.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// Where the broken button jumps to. It ends up back home, worn out.
const dodges = [
  [150, 0],
  [40, 64],
  [0, 0],
];

function RunButton({ onRun, running, again }) {
  const { isBroken, inspect } = useHunt();
  const broken = isBroken("button");
  const [moves, setMoves] = useState(0);
  const pointer = useRef("mouse");
  useEffect(() => {
    if (!broken) setMoves(0);
  }, [broken]);

  const [x, y] = broken && moves ? dodges[moves - 1] : [0, 0];
  const dodge = () => setMoves((m) => Math.min(m + 1, dodges.length));

  return (
    <button
      type="button"
      className="button run"
      aria-disabled={running}
      style={{ transform: `translate(${x}px, ${y}px)` }}
      onPointerEnter={(e) => {
        if (broken && e.pointerType === "mouse") dodge();
      }}
      onPointerDown={(e) => {
        pointer.current = e.pointerType;
      }}
      onClick={(e) => {
        if (running) return;
        if (!broken) {
          onRun();
        } else if (e.detail && pointer.current !== "mouse" && moves < 2) {
          dodge(); // a finger can't hover, so dodge the first taps instead
        } else {
          inspect("button", "Run the tests button");
        }
      }}
    >
      {running ? "Running…" : again ? "Run the tests again" : "Run the tests"}
    </button>
  );
}

function Tests() {
  const { active } = useHunt();
  const [results, setResults] = useState([]);
  const [running, setRunning] = useState(false);
  const [picked, setPicked] = useState(1);
  const turn = useRef(0);

  // Results describe the page as it was, so drop them when a hunt starts or stops.
  useEffect(() => {
    turn.current += 1;
    setResults([]);
    setRunning(false);
  }, [active]);

  const run = async () => {
    const mine = ++turn.current;
    setRunning(true);
    setResults([]);
    for (const check of checks) {
      let result;
      try {
        result = await check.run();
      } catch (error) {
        result = { ok: false, detail: `The check itself broke: ${error.message}` };
      }
      await new Promise((r) => setTimeout(r, 120)); // slow enough to read along
      if (turn.current !== mine) return;
      setResults((list) => [...list, result]);
    }
    setRunning(false);
  };

  const failed = results.filter((r) => !r.ok).length;
  const finished = results.length === checks.length;
  const verdict = failed ? `${failed} failed, ${results.length - failed} passed.` : `All ${results.length} passed.`;

  return (
    <section className="section tests" id="automation">
      <div className="wrap">
        <div>
          <h2>Automation</h2>
          <p className="lead">
            At Empirical.run I built a Playwright and TypeScript framework from scratch, looked after client suites,
            some with more than 800 tests, and brought test runs under 17 minutes with sharding and parallel execution.
          </p>
        </div>
        <div>
          <h3>This page has its own tests</h3>
          <p>
            Run {checks.length} checks here, in your browser. Nothing is staged: if something is broken, you'll see it
            fail. Pick a check to see its Playwright version, from the{" "}
            <a href={`${GITHUB}/GameQA-Portfolio/tree/main/e2e`} target="_blank" rel="noopener noreferrer">
              suite that tests this site
            </a>
            .
          </p>
          <div className="run-space">
            <RunButton onRun={run} running={running} again={finished} />
          </div>
          <p className="verdict" role="status">
            {finished && verdict}
          </p>
        </div>
        <ol className="results">
          {checks.map((check, i) => {
            const r = results[i];
            return (
              <li key={check.name} className={r ? (r.ok ? "passed" : "failed") : ""}>
                <button type="button" aria-pressed={picked === i} onClick={() => setPicked(i)}>
                  <span className="result-name">{check.name}</span>
                  <span className="result-state">{r ? (r.ok ? "Passed" : "Failed") : "Not run"}</span>
                  {r && <span className="result-detail">{r.detail}</span>}
                </button>
              </li>
            );
          })}
        </ol>
        <div>
          <Code label={`Playwright test: ${checks[picked].name}`}>{specs[checks[picked].name]}</Code>
          <div className="pipeline">
            <h3>How the suite runs</h3>
            <p>
              All {Object.keys(specs).length} tests run on every push, at desktop and phone size, split across two
              machines at once. That includes playing the headline, finding a planted bug and sending an empty form.
            </p>
            <p>
              <a
                href={`${GITHUB}/GameQA-Portfolio/blob/main/.github/workflows/tests.yml`}
                target="_blank"
                rel="noopener noreferrer"
              >
                See the GitHub Actions setup
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Cover({ game }) {
  const { isBroken } = useHunt();
  return (
    <span className="cover" data-cover={game.title}>
      {game.id === "evil-genius-2" && isBroken("texture") ? (
        <span className="texture" role="img" aria-label="Missing texture" />
      ) : (
        <img src={game.image} alt={`${game.title} cover art`} />
      )}
    </span>
  );
}

function Games() {
  const { isBroken } = useHunt();
  const [platform, setPlatform] = useState(null);
  const [opened, setOpened] = useState([games[0].id]); // only load the large art once it is asked for
  const selectedId = opened[opened.length - 1];
  const setSelectedId = (id) => setOpened((list) => [...list.filter((x) => x !== id), id]);
  const selected = games.find((g) => g.id === selectedId);
  const chosen = platforms.find((p) => p.id === platform);
  const detail = useRef(null);
  const pickGame = (id) => {
    setSelectedId(id);
    // On small screens the details sit below the table, so bring them into view.
    if (window.matchMedia("(max-width: 60rem)").matches) {
      requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "nearest" }));
    }
  };
  const count = (id) => games.filter((g) => g.on.includes(id)).length;

  const pickPlatform = (id) => {
    const next = platform === id ? null : id;
    setPlatform(next);
    if (next && !selected.on.includes(next)) setSelectedId(games.find((g) => g.on.includes(next)).id);
  };

  return (
    <section className="section games-section" id="games">
      <div className="wrap">
        <h2>Games I've tested</h2>
      </div>
      <div className="art">
        {games
          .filter((g) => opened.includes(g.id))
          .map((g) => (
            <img
              key={g.id}
              src={g.wide}
              alt={g.id === selectedId ? `${g.title} artwork` : ""}
              className={g.id === selectedId ? "shown" : ""}
              style={{ objectPosition: `${g.focus} 30%` }}
            />
          ))}
      </div>
      <div className="wrap">
        <p className="section-intro" role="status">
          {chosen
            ? `I tested ${count(chosen.id)} of these ${games.length} games on ${chosen.name}.`
            : "Pick a platform to see what I tested on it, or a game to see what I did."}
        </p>
        <div className="games">
          <table>
            <thead>
              <tr>
                <th scope="col">Game</th>
                {platforms.map((p) => (
                  <th scope="col" key={p.id}>
                    <button
                      type="button"
                      aria-pressed={platform === p.id}
                      aria-label={p.name}
                      onClick={() => pickPlatform(p.id)}
                    >
                      <span className="long">{p.name}</span>
                      <span className="short">{p.short}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {games.map((g) => (
                <tr
                  key={g.id}
                  className={`${g.id === selectedId ? "selected" : ""} ${platform && !g.on.includes(platform) ? "dim" : ""}`}
                  onClick={() => pickGame(g.id)}
                >
                  <th scope="row">
                    <div className="game">
                      <Check label={`${g.title} cover`} bug={g.id === "evil-genius-2" ? "texture" : undefined}>
                        <Cover game={g} />
                      </Check>
                      <button type="button" className="game-name" aria-pressed={g.id === selectedId}>
                        {g.title}
                      </button>
                    </div>
                  </th>
                  {platforms.map((p) => (
                    <td key={p.id} className={platform === p.id ? "lit" : ""}>
                      {g.on.includes(p.id) ? (
                        <span className="mark" data-mark={p.id}>
                          <span className="sr">Tested</span>
                        </span>
                      ) : (
                        <span className="sr">No</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                {platforms.map((p) => (
                  <td key={p.id}>
                    <Check label={`${p.name} total`} bug={p.id === "ps5" ? "total" : undefined}>
                      <span data-total={p.id} data-name={p.name}>
                        {count(p.id) + (p.id === "ps5" && isBroken("total") ? 1 : 0)}
                      </span>
                    </Check>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
          <article className="detail" ref={detail} aria-live="polite">
            <h3>{selected.title}</h3>
            <p className="studio">{selected.studio}</p>
            <p>{selected.note}</p>
            <p>Tracked in {selected.tracked}.</p>
            <a href={selected.link} target="_blank" rel="noopener noreferrer">
              Visit the game's page
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}

function Dated({ items }) {
  return (
    <ul className="dated">
      {items.map(([name, year]) => (
        <li key={name}>
          <span>{name}</span>
          <span>{year}</span>
        </li>
      ))}
    </ul>
  );
}

function Skills() {
  const { isBroken } = useHunt();
  return (
    <section className="section skills-section" id="skills">
      <div className="wrap">
        <h2>
          <Check label="Skills heading">Skills</Check>
        </h2>
        <dl className="skills">
          {skills.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <div className="learning">
          <div>
            <h3>
              <Check label="Education heading" bug="string">
                {isBroken("string") ? "STR_EDUCATION_TITLE" : "Education"}
              </Check>
            </h3>
            <Dated items={education} />
          </div>
          <div>
            <h3>
              <Check label="Certificates heading">Certificates</Check>
            </h3>
            <Dated items={certificates} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="section contact" id="contact">
      <div className="wrap">
        <div>
          <h2>Write to me</h2>
          <p>Hiring for AI QA, SDET or test automation? Tell me about the role and what you need tested.</p>
          <p>
            You can also find me on{" "}
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            .
          </p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

function HuntBar() {
  const { active, found, message, hint, stop } = useHunt();
  if (!active) return null;
  return (
    <aside className="bar" aria-label="Bug hunt">
      <div className="wrap">
        <p className="bar-count">
          {found.length} of {bugs.length} found
        </p>
        <p className="bar-message" role="status">
          {message}
        </p>
        <button type="button" onClick={hint}>
          Hint
        </button>
        <button type="button" onClick={stop}>
          Stop
        </button>
      </div>
    </aside>
  );
}

function Report() {
  const { report, seconds, found, closeReport } = useHunt();
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (report && !dialog.open) dialog.showModal();
    if (!report && dialog.open) dialog.close();
    if (report) dialog.scrollTop = 0;
  }, [report]);
  const bug = bugs.find((b) => b.id === report);

  return (
    <dialog
      ref={ref}
      className="report"
      aria-labelledby="report-title"
      onCancel={(e) => {
        e.preventDefault();
        closeReport();
      }}
    >
      {bug && (
        <>
          <h2 id="report-title">{bug.title}</h2>
          <dl>
            <div>
              <dt>Type</dt>
              <dd>{bug.kind}</dd>
            </div>
            <div>
              <dt>Severity</dt>
              <dd>{bug.severity}</dd>
            </div>
            <div>
              <dt>Steps</dt>
              <dd>
                <ol>
                  {bug.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </dd>
            </div>
            <div>
              <dt>Expected</dt>
              <dd>{bug.expected}</dd>
            </div>
            <div>
              <dt>Actual</dt>
              <dd>{bug.actual}</dd>
            </div>
          </dl>
          <p className="fixed">You found it, so it's fixed now.</p>
        </>
      )}
      {report === "done" && (
        <>
          <h2 id="report-title">You found all five in {minutes(seconds)}</h2>
          <p>
            The tests on this page catch four of those bugs by themselves. The button that moves away takes a person to
            notice. That's why I do both.
          </p>
        </>
      )}
      <button className="button" type="button" onClick={closeReport}>
        {!bug ? "Finish" : found.length === bugs.length ? "See your result" : "Keep hunting"}
      </button>
    </dialog>
  );
}

function Page() {
  const { active } = useHunt();
  return (
    <div className={active ? "hunting" : undefined}>
      <Header />
      <main>
        <Hero />
        <HuntInvite />
        <Work />
        <Tests />
        <Review />
        <Games />
        <Skills />
        <Contact />
      </main>
      <HuntBar />
      <Report />
    </div>
  );
}

export default function QAPortfolio() {
  return (
    <HuntProvider>
      <Page />
    </HuntProvider>
  );
}
