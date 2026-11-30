// Acceptance tests: load examples/vanilla and check the contract its main.js documents.
import { beforeAll, describe, expect, test } from "vitest";
import html from "../../../examples/vanilla/index.html?raw";
import "../../../examples/vanilla/styles.css";
import {
  ScrollPresentationElement,
  defineElements,
  type SlideChangeEvent,
} from "../src/index";
import { frames, scrollPage, settle } from "./helpers";

let presentation: ScrollPresentationElement;
const slide = (name: string) =>
  presentation.querySelector<HTMLElement>(`scroll-slide[name="${name}"]`)!;
const viewport = () => window.innerHeight;
const startOf = (name: string) => {
  presentation.scrollToSlide(name);
  return window.scrollY;
};

beforeAll(async () => {
  document.body.innerHTML = new DOMParser().parseFromString(
    html,
    "text/html",
  ).body.innerHTML;
  await import("../../../examples/vanilla/main.js");
  presentation = document.querySelector("scroll-presentation")!;
  await frames(3);
});

describe("examples/vanilla", () => {
  test("registers both elements, and registering again is harmless", () => {
    expect(customElements.get("scroll-presentation")).toBe(
      ScrollPresentationElement,
    );
    expect(customElements.get("scroll-slide")).toBeDefined();
    expect(() => defineElements()).not.toThrow();
    expect(presentation).toBeInstanceOf(ScrollPresentationElement);
  });

  test("starts on the first slide and marks its header button", async () => {
    await scrollPage(0);
    expect(presentation.currentSlide).toBe("Intro");
    expect(document.querySelector('[data-slide="Intro"]')!.classList).toContain(
      "active",
    );
  });

  test("scrollToSlide navigates, and currentSlide / slidechange follow", async () => {
    const changes: string[] = [];
    const listener = (event: SlideChangeEvent) =>
      changes.push(event.detail.name);
    presentation.addEventListener("slidechange", listener);

    (
      document.querySelector('[data-slide="Features"]') as HTMLButtonElement
    ).click();
    await frames(3);

    expect(presentation.currentSlide).toBe("Features");
    expect(changes.at(-1)).toBe("Features");
    expect(
      document.querySelector('[data-slide="Features"]')!.classList,
    ).toContain("active");
    expect(
      Math.abs(slide("Features").getBoundingClientRect().top),
    ).toBeLessThan(2);
    presentation.removeEventListener("slidechange", listener);
  });

  test("tracks the current slide while scrolling", async () => {
    const start = startOf("Slide in");
    await scrollPage(start - viewport() / 2);
    expect(presentation.currentSlide).not.toBe("Slide in");
    await scrollPage(start + 10);
    expect(presentation.currentSlide).toBe("Slide in");
  });

  test("the header stays on top of later slides", async () => {
    await scrollPage(startOf("Features") + 200);
    const nav = document.querySelector(".nav")!;
    expect(nav.getBoundingClientRect().top).toBeCloseTo(0, 0);
    const hit = document.elementFromPoint(window.innerWidth / 2, 5);
    expect(nav.contains(hit)).toBe(true);
  });

  test("fade-out pins its slide and fades it while the next one scrolls in", async () => {
    await scrollPage(0);
    expect(Number(getComputedStyle(slide("Intro")).opacity)).toBeCloseTo(1);
    await scrollPage(viewport() / 2);
    expect(slide("Intro").getBoundingClientRect().top).toBeCloseTo(0, 0);
    expect(Number(getComputedStyle(slide("Intro")).opacity)).toBeCloseTo(
      0.5,
      1,
    );
    await scrollPage(viewport() + 1);
    expect(getComputedStyle(slide("Intro")).visibility).toBe("hidden");
  });

  test("slide-in slides its slide in from the side once pinned", async () => {
    const start = startOf("Slide in");
    const left = () => slide("Slide in").getBoundingClientRect().left;
    await scrollPage(start);
    expect(left()).toBeCloseTo(-window.innerWidth, -1);
    await scrollPage(start + viewport() / 2);
    expect(left()).toBeCloseTo(-window.innerWidth / 2, -1);
    await scrollPage(start + viewport());
    expect(left()).toBeCloseTo(0, 0);
  });

  test("transition children fill the stage and cross-fade one at a time", async () => {
    const stage = slide("Transition");
    const children = [...stage.children] as HTMLElement[];
    const start = startOf("Transition");
    const opacities = () =>
      children.map((child) => Number(getComputedStyle(child).opacity));

    for (const child of children) {
      expect(child.getBoundingClientRect().width).toBeCloseTo(
        stage.getBoundingClientRect().width,
        0,
      );
      expect(child.getBoundingClientRect().top).toBeCloseTo(
        stage.getBoundingClientRect().top,
        0,
      );
    }

    // scroll-speed="6" scroll-viewport: six viewports of scrolling for four children.
    const step = (6 * viewport()) / children.length;
    await settle(start + step * 2.5);
    expect(stage.getBoundingClientRect().top).toBeCloseTo(0, 0);
    // static-first-child keeps the first child shown underneath.
    expect(opacities()).toEqual([1, 0, 1, 0]);

    await settle(start + step * 3.5);
    expect(opacities()).toEqual([1, 0, 0, 1]);
  });

  test("alternate-slide-in slides its children in one per step", async () => {
    const stage = slide("Alternate");
    const children = [...stage.children] as HTMLElement[];
    const start = startOf("Alternate");
    const shown = () =>
      children.map((child) => Math.abs(child.getBoundingClientRect().left) < 1);
    const step = (4 * viewport()) / children.length;

    await settle(start + step * 1.5);
    expect(shown()).toEqual([true, true, false, false]);
    await settle(start + step * 3.5);
    expect(shown()).toEqual([true, true, true, true]);
  });
});
