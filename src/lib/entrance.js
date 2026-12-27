// How the page arrives, engraved line by line: the first screen as one movement, once the font and the
// portrait are here, and each block after it when it comes into view. For people who asked for less motion nothing
// travels, turns or is drawn: things fade in, and lines swell where they are (see entrance.css).

const root = document.documentElement;
const BLOCKS = [
  ".section > h2",
  ".projects h2",
  ".role",
  ".sentinel-text",
  ".sentinel-score",
  ".sentinel-controls",
  ".note",
  ".degree",
  ".certificates-title",
  ".certificates li",
  ".about h2",
  ".about-prose p",
  ".facts > div",
  ".contact-text > *",
  ".contact-seal",
].join(",");
const LONGEST = 900; // a slow font or picture doesn't hold the page back for longer than this

export const animated = () => !!window.IntersectionObserver;
export const settle = (t) => 1 - Math.pow(1 - t, 3);
export const between = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/** Resolves when the first screen can be shown whole, and somebody is looking: a tab opened behind others waits. */
export async function ready(picture) {
  const image = new Promise((done) => {
    const i = new Image();
    i.onload = i.onerror = done;
    i.src = picture;
  });
  const fonts = document.fonts ? document.fonts.load('750 80px "Commissioner Variable"', "João").catch(() => {}) : null;
  await Promise.race([Promise.all([image, fonts]), new Promise((done) => setTimeout(done, LONGEST))]);
  if (document.visibilityState === "hidden")
    await new Promise((done) => document.addEventListener("visibilitychange", done, { once: true }));
}

/** Starts the first screen. The hero listens for it. */
export function begin() {
  root.dataset.stage = "in";
  try {
    sessionStorage.removeItem("again");
  } catch (e) {
    /* see index.html */
  }
  clearTimeout(begin.end);
  begin.end = setTimeout(() => {
    root.dataset.stage = "done";
  }, 2800); // and then it is an ordinary page
  window.dispatchEvent(new Event("entrance"));
}

/** Hides each block until it comes into view. Returns the way to undo it. */
export function watch(scope) {
  if (!animated()) return () => {};
  const blocks = [...scope.querySelectorAll(BLOCKS)];
  const arrive = (el, order, still) => {
    seen.unobserve(el);
    el.style.setProperty("--wait", `${Math.min(order, 5) * 80}ms`);
    el.classList.add(still ? "is-still" : "is-in");
    el.querySelectorAll("canvas").forEach((c) =>
      c.dispatchEvent(new CustomEvent("arrive", { detail: { wait: still ? -1 : Math.min(order, 5) * 80 } })),
    );
    // Afterwards nothing is left on it: no mask, no transform.
    setTimeout(
      () => {
        el.classList.remove("arrives", "is-in", "is-still");
        el.style.removeProperty("--wait");
      },
      still ? 0 : 2200,
    );
  };
  const seen = new IntersectionObserver(
    (entries) => {
      let order = 0;
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) arrive(target, order++, false);
      });
      // After a jump down the page, what was left behind is simply there.
      if (order)
        blocks.forEach((el) => {
          if (el.matches(".arrives:not(.is-in, .is-still)") && el.getBoundingClientRect().bottom < 0)
            arrive(el, 0, true);
        });
    },
    { rootMargin: "0px 0px -9% 0px" },
  );
  blocks.forEach((el) => {
    el.classList.add("arrives");
    seen.observe(el);
  });
  // A link inside a block that hasn't come yet can still be reached with the keyboard.
  const focus = (e) => {
    const el = e.target.closest(".arrives:not(.is-in)");
    if (el) arrive(el, 0, true);
  };
  scope.addEventListener("focusin", focus);
  return () => {
    seen.disconnect();
    scope.removeEventListener("focusin", focus);
    blocks.forEach((el) => el.classList.remove("arrives", "is-in", "is-still"));
  };
}
