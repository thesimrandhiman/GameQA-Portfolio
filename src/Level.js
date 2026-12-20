import React, { useEffect, useRef, useState } from "react";

// The headline is a real heading. Its words double as platforms for a small game drawn on top.
const WORDS = "I test games by hand and web apps with code.".split(" ");

const COLORS = { Y: "#fffbd0", y: "#c9a93a", S: "#b9795a", K: "#1c1a22", P: "#e8566a", N: "#2f3f8f" };
const OUTLINE = "#17204b";
// A turban with crossing folds, a full beard and the pink shirt from the photo
const BODY = [
  "..YYYYYY..",
  ".YYYYYYyY.",
  "YYYYYYyYYY",
  "YYyYYyYYyY",
  "YYYyyYyyYY",
  ".YySSSSyY.",
  "..SKSSKS..",
  "..SSSSSS..",
  "..KKSSKK..",
  "..KKKKKK..",
  "...KKKK...",
  ".PPPKKPPP.",
  ".SPPPPPPS.",
  "..NNNNNN..",
];
const LEGS = ["..NN..NN..", "...NN.NN..", "..NN.NN..."];
const COLS = 10;
const ROWS = BODY.length + 1;
const BUG_WORDS = [2, 4, 7, 9]; // which words have a bug walking on them
const KEYS = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "jump",
  ArrowDown: "drop",
  " ": "jump",
  a: "left",
  d: "right",
  w: "jump",
  s: "drop",
};
const touch = () => window.matchMedia("(hover: none), (pointer: coarse)").matches;

// The automated player. It knows where everything is, but has only the moves a person has.
function plan(world) {
  const { me, gap, size, platforms } = world;
  const x = me.x + (size * COLS) / ROWS / 2;
  const left = world.bugs.filter((b) => !b.gone);
  if (!left.length) return [{}, ""];
  const far = (b) => Math.abs(b.p.y - size - me.y) * 3 + Math.abs(b.x - x);
  const bug = left.reduce((a, b) => (far(b) < far(a) ? b : a));
  const dx = bug.x + size * 0.25 - x;
  const walk = { right: dx > size * 0.2, left: dx < -size * 0.2 };
  const word = `"${bug.p.word}"`;
  if (!me.on) return [walk, null];
  const rise = bug.p.y - me.on.y;
  if (rise > gap * 0.5) {
    const landing = platforms.some((p) => p.y > me.on.y + gap * 0.5 && x > p.x && x < p.x + p.w);
    return landing ? [{ drop: true }, `drop down to ${word}`] : [walk, `walk towards ${word}`];
  }
  if (rise < -gap * 0.5 && Math.abs(dx) < gap) return [{ ...walk, jump: true }, `jump up to ${word}`];
  return [walk, `walk to the bug on ${word}`];
}

export default function Level({ onCaughtAll }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const heading = useRef(null);
  const keys = useRef({});
  const game = useRef(null);
  const [mode, setMode] = useState(null); // null, "hand" or "auto"
  const [times, setTimes] = useState({});
  const [last, setLast] = useState(null); // who finished the latest run
  const [move, setMove] = useState("");
  const playing = mode !== null;
  const [caught, setCaught] = useState(0);
  const [falls, setFalls] = useState(0);
  const modeRef = useRef(null);

  useEffect(() => {
    modeRef.current = mode;
    keys.current = {};
  }, [mode]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext?.("2d");
    if (!ctx) return undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const world = {
      platforms: [],
      bugs: [],
      me: { x: 0, y: 0, vx: 0, vy: 0, on: null, face: 1, walk: 0 },
      size: 20,
      gap: 80,
      floor: 0,
    };
    game.current = world;
    let frame = 0;
    let last = 0;
    let visible = true;

    const spawn = (fromSky) => {
      const first = world.platforms[1] || world.platforms[0];
      if (!first) return;
      Object.assign(world.me, {
        x: first.x + first.w / 2 - (world.size * COLS) / ROWS / 2,
        y: fromSky ? -world.size : first.y - world.size,
        vx: 0,
        vy: 0,
        on: fromSky ? null : first,
      });
    };

    const measure = () => {
      const frameBox = box.current.getBoundingClientRect();
      const style = getComputedStyle(heading.current);
      const font = parseFloat(style.fontSize);
      const ratio = window.devicePixelRatio || 1;
      el.width = Math.round(frameBox.width * ratio);
      el.height = Math.round(frameBox.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.font = `${style.fontWeight} ${font}px ${style.fontFamily}`;
      world.width = frameBox.width;
      world.height = frameBox.height;
      world.size = font * 0.66;
      world.gap = parseFloat(style.lineHeight);
      world.platforms = [...heading.current.querySelectorAll("span")].map((span) => {
        const r = span.getBoundingClientRect();
        const m = ctx.measureText(span.textContent);
        const top = r.top - frameBox.top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
        return { x: r.left - frameBox.left, y: top, w: r.width, word: span.textContent.replace(/\W/g, "") };
      });
      world.floor = heading.current.getBoundingClientRect().bottom - frameBox.top + world.size;
      const before = world.bugs;
      world.bugs = BUG_WORDS.map((w, i) => {
        const p = world.platforms[w];
        const old = before[i];
        if (old && old.p.x === p.x && old.p.y === p.y) return { ...old, p };
        return { p, x: p.x + p.w * 0.6, dir: i % 2 ? 1 : -1, gone: !!old?.gone };
      });
    };

    const draw = () => {
      const { me, size } = world;
      ctx.clearRect(0, 0, world.width, world.height);
      const b = size * 0.5;
      for (const bug of world.bugs) {
        if (bug.gone) continue;
        const y = bug.p.y - b * 1.15;
        ctx.fillStyle = "#000";
        ctx.fillRect(bug.x, y, b, b);
        ctx.fillStyle = "#ff00dc";
        ctx.fillRect(bug.x, y, b / 2, b / 2);
        ctx.fillRect(bug.x + b / 2, y + b / 2, b / 2, b / 2);
        ctx.fillStyle = "#000";
        const step = Math.floor(bug.x / 4) % 2 ? 0.1 : 0;
        [0.05, 0.4, 0.75].forEach((l) => ctx.fillRect(bug.x + b * (l + step), y + b, b * 0.12, b * 0.15));
      }
      const px = size / ROWS;
      const legs = !me.on ? LEGS[1] : Math.abs(me.vx) > 0.1 ? LEGS[1 + (Math.floor(me.walk) % 2)] : LEGS[0];
      const paint = (grow) =>
        [...BODY, legs].forEach((row, r) => {
          [...row].forEach((c, i) => {
            if (c === ".") return;
            ctx.fillStyle = grow ? OUTLINE : COLORS[c];
            const col = me.face < 0 ? COLS - 1 - i : i;
            ctx.fillRect(me.x + col * px - grow, me.y + r * px - grow, px + 0.4 + grow * 2, px + 0.4 + grow);
          });
        });
      paint(px * 0.6);
      paint(0);
    };

    const step = (dt) => {
      const { me, size, gap } = world;
      const width = (size * COLS) / ROWS;
      const gravity = gap * 26;
      let k = {};
      if (modeRef.current) world.clock += dt;
      if (modeRef.current === "hand") k = keys.current;
      if (modeRef.current === "auto") {
        const [press, text] = plan(world);
        k = press;
        if (text && text !== world.said) {
          world.said = text;
          setMove(text);
        }
      }
      const speed = Math.max(150, gap * 2.9);
      me.vx = ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * speed;
      if (me.vx) me.face = Math.sign(me.vx);
      me.walk += (Math.abs(me.vx) * dt) / (size * 0.35);
      me.x = Math.max(0, Math.min(world.width - width, me.x + me.vx * dt));
      if (k.jump && me.on) {
        me.vy = -Math.sqrt(2 * gravity * gap * 1.55);
        me.on = null;
      }
      if (k.drop && me.on) {
        me.y += 3; // just past the top of the word, so it no longer holds
        me.on = null;
        k.drop = false;
      }
      const feet = me.y + size;
      me.vy += gravity * dt;
      me.y += me.vy * dt;
      me.on = null;
      if (me.vy >= 0) {
        for (const p of world.platforms) {
          const over = me.x + width * 0.8 > p.x && me.x + width * 0.2 < p.x + p.w;
          if (over && feet <= p.y + 1 && me.y + size >= p.y) {
            me.y = p.y - size;
            me.vy = 0;
            me.on = p;
          }
        }
      }
      if (me.y > world.floor) {
        if (modeRef.current) setFalls((n) => n + 1);
        spawn(true);
      }
      const b = size * 0.5;
      for (const bug of world.bugs) {
        if (bug.gone) continue;
        bug.x += bug.dir * size * 0.55 * dt;
        if (bug.x < bug.p.x) bug.dir = 1;
        if (bug.x > bug.p.x + bug.p.w - b) bug.dir = -1;
        const touching = me.x + width > bug.x && me.x < bug.x + b && me.y + size > bug.p.y - b * 1.2 && me.y < bug.p.y;
        if (modeRef.current && touching) {
          bug.gone = true;
          const count = world.bugs.filter((x) => x.gone).length;
          setCaught(count);
          if (count === world.bugs.length) {
            const who = modeRef.current;
            const seconds = world.clock.toFixed(1);
            modeRef.current = null;
            setTimes((t) => ({ ...t, [who]: seconds }));
            setLast(who);
            setMode(null);
          }
        }
      }
    };

    const loop = (now) => {
      frame = requestAnimationFrame(loop);
      if (!visible) {
        last = now;
        return;
      }
      let dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (still && !modeRef.current) return draw();
      for (; dt > 0; dt -= 1 / 120) step(Math.min(dt, 1 / 120));
      return draw();
    };

    const layout = () => {
      const { width } = world;
      measure();
      // Only a new width moves the words. A longer status line just makes the box taller.
      if (world.width !== width) spawn(false);
      draw();
    };
    measure();
    spawn(!still);
    const resize = new ResizeObserver(layout);
    resize.observe(box.current);
    document.fonts?.ready.then(() => {
      measure();
      spawn(!still);
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) setMode(null);
    });
    seen.observe(box.current);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, []);

  // Keys only belong to the game while it is being played, so scrolling works as usual.
  useEffect(() => {
    if (mode !== "hand") return undefined;
    const set = (value) => (e) => {
      if (e.key === "Escape") return setMode(null);
      const key = KEYS[e.key];
      if (!key || e.ctrlKey || e.metaKey || e.altKey) return undefined;
      if (e.key === " " && e.target.closest?.("button, a")) return undefined;
      e.preventDefault();
      keys.current[key] = value;
      return undefined;
    };
    const down = set(true);
    const up = set(false);
    const clear = () => {
      keys.current = {};
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [mode]);

  const done = caught === BUG_WORDS.length;
  const start = (who) => (e) => {
    const world = game.current;
    if (!playing && (done || who === "auto")) {
      world.bugs.forEach((b) => {
        b.gone = false;
      });
      setCaught(0);
      world.clock = 0;
    }
    if (!caught) world.clock = 0;
    world.said = "";
    setFalls(0);
    setMove("");
    setMode(who);
    e.currentTarget.blur(); // so the space bar jumps instead of pressing the button again
  };

  const hold = (key) => ({
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      keys.current[key] = true;
    },
    onPointerUp: () => {
      keys.current[key] = false;
    },
    onPointerCancel: () => {
      keys.current[key] = false;
    },
    onContextMenu: (e) => e.preventDefault(),
  });

  let status = "Four bugs are loose in my headline. Catch them yourself, or let an automated test do it.";
  if (mode === "auto") status = `Test running, ${caught} of 4 caught: ${move}`;
  if (mode === "hand") {
    status = `${caught} of 4 caught. ${
      touch() ? "Run, drop and jump with the buttons." : "Arrow keys to run, jump and drop. Esc to stop."
    }`;
    if (falls && !caught) status = "You fell out of the world. That would be a bug report too.";
  }
  if (done && last === "auto") {
    status = `The test caught all four in ${times.auto} seconds. ${times.hand ? `You took ${times.hand}.` : "Can you beat it?"}`;
  }
  if (done && last === "hand") {
    status = `You caught all four in ${times.hand} seconds. ${
      times.auto ? `The test took ${times.auto}.` : "Now see how fast a test does it."
    }`;
  }

  return (
    <div className="level" ref={box}>
      <h1 ref={heading}>
        {WORDS.map((w, i) => (
          <React.Fragment key={i}>
            <span>{w}</span>{" "}
          </React.Fragment>
        ))}
      </h1>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="level-bar">
        {playing ? (
          <button type="button" className="button" onClick={() => setMode(null)}>
            Stop
          </button>
        ) : (
          <>
            <button type="button" className="button" onClick={start("hand")}>
              Play it yourself
            </button>
            <button type="button" className="button button-plain" onClick={start("auto")}>
              Let a test play it
            </button>
            {done && (
              <button type="button" className="button button-plain" onClick={onCaughtAll}>
                Find five more bugs
              </button>
            )}
          </>
        )}
        <p role={mode === "auto" ? undefined : "status"}>{status}</p>
        {mode === "hand" && (
          <div className="pad">
            <button type="button" aria-label="Run left" {...hold("left")}>
              ←
            </button>
            <button type="button" aria-label="Run right" {...hold("right")}>
              →
            </button>
            <button type="button" aria-label="Drop down" {...hold("drop")}>
              ↓
            </button>
            <button type="button" aria-label="Jump" {...hold("jump")}>
              ↑
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
