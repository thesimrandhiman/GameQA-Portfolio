import React, { useEffect, useRef, useState } from "react";
import Code from "./Code";

// Written as examples of what an AI agent typically hands over.
const rounds = [
  {
    keep: false,
    code: `test("adds an item to the cart", async ({ page }) => {
  await page.goto("/shop");
  await page.locator("div:nth-child(3) > button").click();
  await page.waitForTimeout(3000);
  const count = await page.locator(".cart-count").textContent();
  expect(count).toBe("1");
});`,
    marked: [2, 3, 4, 5],
    title: "It will fail at random",
    why: "It finds the button by position, so any layout change breaks it. It waits a fixed three seconds, then checks once: too long on a fast day, too short on a slow one.",
    better: `await page.getByRole("button", { name: "Add to cart" }).click();
await expect(page.getByTestId("cart-count")).toHaveText("1");`,
  },
  {
    keep: true,
    code: `test("shows an error for a wrong password", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("user@example.com");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toHaveText("Wrong email or password");
});`,
    marked: [],
    title: "This one is worth keeping",
    why: "It uses the labels a person would see, checks the message they would read, and waits for it without a fixed pause.",
  },
  {
    keep: false,
    code: `test("search finds products", async ({ page }) => {
  await page.goto("/shop");
  await page.getByRole("searchbox").fill("headphones");
  await page.keyboard.press("Enter");
  const results = page.getByRole("listitem");
  expect(results).toBeTruthy();
});`,
    marked: [5],
    title: "It can never fail",
    why: "A locator always exists, even when it matches nothing. This test passes with zero results, so it's worse than no test: it looks like cover.",
    better: `await expect(results).not.toHaveCount(0);
await expect(results.first()).toContainText("headphones");`,
  },
];

export default function Review() {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState(null); // true to keep, false to send back
  const [score, setScore] = useState(0);
  const verdict = useRef(null);
  const moved = useRef(false);
  const test = rounds[round];
  const answered = answer !== null;

  useEffect(() => {
    if (moved.current) verdict.current?.focus({ preventScroll: true });
  }, [round, answered]);

  const pick = (keep) => {
    moved.current = true;
    setAnswer(keep);
    if (keep === test.keep) setScore((s) => s + 1);
  };
  const next = () => {
    setRound(round + 1);
    setAnswer(null);
  };
  const again = () => {
    setRound(0);
    setScore(0);
    setAnswer(null);
  };

  return (
    <section className="section review" id="review">
      <div className="wrap">
        <div>
          <h2>An AI wrote these tests. Would you keep them?</h2>
          <p>
            AI agents write tests quickly, and many of them look fine. Deciding which ones to trust was my job at
            Empirical.run. Try it on three examples.
          </p>
          {test ? (
            <>
              <p className="round">
                Test {round + 1} of {rounds.length}
              </p>
              {!answered && (
                <div className="choices">
                  <button type="button" className="button" onClick={() => pick(true)}>
                    Keep it
                  </button>
                  <button type="button" className="button" onClick={() => pick(false)}>
                    Send it back
                  </button>
                </div>
              )}
              {answered && (
                <div className="ruling" ref={verdict} tabIndex={-1} role="status">
                  <p className={answer === test.keep ? "right" : "wrong"}>
                    {answer === test.keep ? "Good call." : "I'd have chosen differently."}
                  </p>
                  <h3>{test.title}</h3>
                  <p>{test.why}</p>
                  <button type="button" className="button" onClick={next}>
                    {round + 1 < rounds.length ? "Next test" : "See your score"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="ruling" ref={verdict} tabIndex={-1} role="status">
              <h3>
                You made the right call on {score} of {rounds.length}
              </h3>
              <p>Broken tests are easy to spot when they fail. The ones that always pass are the ones to look for.</p>
              <button type="button" className="button" onClick={again}>
                Review them again
              </button>
            </div>
          )}
        </div>
        <div className="review-code">
          <Code label="Test to review" marked={answered || !test ? (test || rounds[2]).marked : []}>
            {(test || rounds[2]).code}
          </Code>
          {((answered && test?.better) || !test) && (
            <>
              <p className="better">What I'd ask for instead</p>
              <Code label="Better version">{(test || rounds[2]).better}</Code>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
