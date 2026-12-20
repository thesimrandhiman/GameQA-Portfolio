// Checks that run against the live page in the visitor's own browser.
const all = (selector) => [...document.querySelectorAll(selector)];
const pass = (detail) => ({ ok: true, detail });
const fail = (detail) => ({ ok: false, detail });

const settled = (img) =>
  img.complete
    ? Promise.resolve()
    : Promise.race([
        new Promise((done) => {
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        }),
        new Promise((done) => setTimeout(done, 5000)),
      ]);

export const checks = [
  {
    name: "Every picture loads",
    async run() {
      const images = all("main img");
      const covers = all("[data-cover]");
      await Promise.all(images.map(settled));
      const bad = [
        ...images.filter((i) => !i.naturalWidth).map((i) => i.alt || "a game picture"),
        ...covers.filter((c) => !c.querySelector("img")).map((c) => `${c.dataset.cover} cover art`),
      ];
      return bad.length ? fail(`Missing: ${bad.join(", ")}`) : pass(`${images.length} pictures loaded`);
    },
  },
  {
    name: "Platform totals match the marks in the table",
    run() {
      const totals = all("[data-total]");
      const bad = totals
        .map((t) => [t.dataset.name, Number(t.textContent), all(`[data-mark="${t.dataset.total}"]`).length])
        .filter(([, shown, counted]) => shown !== counted);
      return bad.length
        ? fail(bad.map(([name, shown, counted]) => `${name} says ${shown}, counted ${counted}`).join("; "))
        : pass(`${totals.length} columns counted`);
    },
  },
  {
    name: "Every job starts before it ends",
    run() {
      const dates = all("[data-years]");
      const bad = dates.filter((d) => {
        const [from, to = from] = d.textContent.split("-").map(Number);
        return !(from <= to);
      });
      return bad.length
        ? fail(bad.map((d) => `${d.dataset.years} says ${d.textContent}`).join("; "))
        : pass(`${dates.length} date ranges read`);
    },
  },
  {
    name: "No text keys are left on the page",
    run() {
      const texts = all("main h1, main h2, main h3, main p, main li, main dt, main dd").filter(
        (el) => !el.closest(".results")
      );
      const keys = new Set(texts.flatMap((el) => el.textContent.match(/\b[A-Z]+(?:_[A-Z0-9]+)+\b/g) || []));
      return keys.size ? fail(`Found ${[...keys].join(", ")}`) : pass(`${texts.length} pieces of text read`);
    },
  },
  {
    name: "Menu links lead to real sections",
    run() {
      const links = all("nav a");
      const bad = links.filter((a) => !document.getElementById(a.hash.slice(1)));
      return bad.length
        ? fail(`Nowhere to go: ${bad.map((a) => a.textContent).join(", ")}`)
        : pass(`${links.length} links checked`);
    },
  },
  {
    name: "Images have descriptions",
    run() {
      const images = all("img");
      const bad = images.filter((i) => !i.hasAttribute("alt"));
      return bad.length ? fail(`${bad.length} missing`) : pass(`${images.length} images checked`);
    },
  },
  {
    name: "Form fields have labels",
    run() {
      const fields = all("main input, main textarea");
      const bad = fields.filter((f) => !f.labels?.length);
      return bad.length ? fail(`${bad.length} without a label`) : pass(`${fields.length} fields checked`);
    },
  },
  {
    name: "Nothing spills off this screen",
    run() {
      const page = document.documentElement;
      const extra = page.scrollWidth - page.clientWidth;
      return extra > 0 ? fail(`${extra}px too wide`) : pass(`Fits ${page.clientWidth}px`);
    },
  },
];
