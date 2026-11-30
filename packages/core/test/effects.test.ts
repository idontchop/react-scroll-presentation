import { afterEach, beforeAll, describe, expect, test } from "vitest";
import "../src/styles.css";
import { defineElements } from "../src/index";
import { frames, scrollPage, settle } from "./helpers";

beforeAll(() => defineElements());
afterEach(async () => {
  document.body.replaceChildren();
  await scrollPage(0);
});

const screen = '<div style="height: 100vh"></div>';
const width = () => document.documentElement.clientWidth;
const viewport = () => window.innerHeight;

async function mount(slides: string): Promise<HTMLElement[]> {
  document.body.innerHTML = `<scroll-presentation full-screen>${slides}</scroll-presentation>`;
  await frames(2);
  return [...document.querySelectorAll("scroll-slide")] as HTMLElement[];
}

describe("slide-out", () => {
  test("pins the slide, then slides it out to the left while the next one scrolls in", async () => {
    const [out] = await mount(`
      <scroll-slide effect="slide-out">${screen}</scroll-slide>
      <scroll-slide>${screen}</scroll-slide><scroll-slide>${screen}</scroll-slide>`);
    await scrollPage(0);
    expect(out!.getBoundingClientRect().left).toBeCloseTo(0, 0);
    await scrollPage(viewport() / 2);
    expect(out!.getBoundingClientRect().top).toBeCloseTo(0, 0);
    expect(out!.getBoundingClientRect().left).toBeCloseTo(-width() / 2, -1);
    await scrollPage(viewport() + 1);
    expect(getComputedStyle(out!).visibility).toBe("hidden");
  });

  test("`right` slides it out to the right, and `hold` delays it", async () => {
    const [out] = await mount(`
      <scroll-slide effect="slide-out" right hold="2">${screen}</scroll-slide>
      <scroll-slide>${screen}</scroll-slide><scroll-slide>${screen}</scroll-slide>`);
    await scrollPage(viewport() / 2);
    expect(out!.getBoundingClientRect().top).toBeCloseTo(0, 0);
    expect(out!.getBoundingClientRect().left).toBeCloseTo(0, 0);
    await scrollPage(viewport() * 1.5);
    expect(out!.getBoundingClientRect().left).toBeCloseTo(width() / 2, -1);
  });
});

describe("slide-me", () => {
  test("moves in with the scroll and is fully in place by the middle of the viewport", async () => {
    const [, strip] = await mount(`
      <scroll-slide>${screen}</scroll-slide>
      <scroll-slide effect="slide-me"><div style="height: 100px"></div></scroll-slide>
      <scroll-slide>${screen}</scroll-slide>`);
    const range = viewport() + 100;
    await scrollPage(range / 4);
    expect(strip!.getBoundingClientRect().left).toBeCloseTo(-width() / 2, -1);
    await scrollPage(range / 2);
    expect(strip!.getBoundingClientRect().left).toBeCloseTo(0, 0);
    // Not pinned: it keeps scrolling with the page.
    expect(strip!.getBoundingClientRect().top).toBeCloseTo(
      viewport() - range / 2,
      0,
    );
  });
});

describe("reveal-slide-in", () => {
  test("slides its children in, one after another, once the slide is half in view", async () => {
    const [, reveal] = await mount(`
      <scroll-slide>${screen}</scroll-slide>
      <scroll-slide effect="reveal-slide-in" transition-speed="0.2">
        <div style="height: 100px"></div><div style="height: 100px"></div>
      </scroll-slide>
      <scroll-slide>${screen}</scroll-slide>`);
    const lefts = () =>
      [...reveal!.children].map((child) => child.getBoundingClientRect().left);

    await settle(50, 300);
    expect(lefts()).toEqual([-width(), -width()]);

    // Entry runs while the 200px slide rises into view; it reveals halfway through.
    await scrollPage(150);
    await new Promise((resolve) => setTimeout(resolve, 150));
    const [first, second] = lefts();
    expect(first!).toBeGreaterThan(second!);

    await settle(150, 500);
    expect(lefts()).toEqual([0, 0]);
  });
});
