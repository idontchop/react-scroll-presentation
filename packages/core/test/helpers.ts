/** Resolves after `count` animation frames, so observers, scroll timelines and rAF callbacks have run. */
export async function frames(count = 2): Promise<void> {
  for (let i = 0; i < count; i++) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
}

/** Scrolls the page instantly and waits for scroll-driven styles and scroll handlers to update. */
export async function scrollPage(top: number): Promise<void> {
  window.scrollTo({ top, behavior: "instant" });
  await frames(3);
}

/** Scrolls the page, then waits for time-based transitions (1s by default) to finish. */
export async function settle(top: number, ms = 1200): Promise<void> {
  await scrollPage(top);
  await new Promise((resolve) => setTimeout(resolve, ms));
}
