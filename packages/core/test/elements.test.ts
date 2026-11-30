import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import "../src/styles.css";
import {
  ScrollPresentationElement,
  ScrollSlideElement,
  defineElements,
  isEffect,
  type SlideChangeEvent,
} from "../src/index";
import { parseNumber } from "../src/options";
import { frames } from "./helpers";

beforeAll(() => defineElements());
afterEach(() => document.body.replaceChildren());

function mount(markup: string): ScrollPresentationElement {
  document.body.innerHTML = markup;
  return document.querySelector("scroll-presentation")!;
}

describe("options", () => {
  test("parses numeric attributes", () => {
    expect(parseNumber("2")).toBe(2);
    expect(parseNumber("1.5")).toBe(1.5);
    for (const invalid of [null, "", " ", "-1", "abc", "Infinity"]) {
      expect(parseNumber(invalid)).toBeNull();
    }
  });

  test("recognizes effects", () => {
    expect(isEffect("fade-out")).toBe(true);
    expect(isEffect("reveal-slide-in")).toBe(true);
    expect(isEffect("fadeOut")).toBe(false);
  });
});

describe("<scroll-slide>", () => {
  test("reflects numeric options to CSS custom properties, ignoring invalid values", () => {
    mount(
      `<scroll-presentation><scroll-slide effect="fade-out" hold="2" transition-speed="0.5"></scroll-slide></scroll-presentation>`,
    );
    const slide = document.querySelector("scroll-slide")!;
    expect(slide.style.getPropertyValue("--sp-hold")).toBe("2");
    expect(slide.style.getPropertyValue("--sp-duration")).toBe("0.5s");

    slide.setAttribute("hold", "nope");
    expect(slide.style.getPropertyValue("--sp-hold")).toBe("");
  });

  test("properties and the options object reflect to attributes", () => {
    const slide = document.createElement("scroll-slide");
    slide.options = { effect: "slide-in", hold: 3, right: true };
    expect(slide.getAttribute("effect")).toBe("slide-in");
    expect(slide.getAttribute("hold")).toBe("3");
    expect(slide.hasAttribute("right")).toBe(true);

    slide.options = { right: false, scrollSpeed: 4 };
    expect(slide.hasAttribute("right")).toBe(false);
    expect(slide.getAttribute("effect")).toBe("slide-in");
    expect(slide.options).toMatchObject({
      effect: "slide-in",
      hold: 3,
      scrollSpeed: 4,
      right: false,
    });

    slide.hold = null;
    expect(slide.hasAttribute("hold")).toBe(false);
  });

  test("indexes stage children and keeps the index current", async () => {
    mount(
      `<scroll-presentation><scroll-slide effect="transition"><p>a</p><p>b</p></scroll-slide></scroll-presentation>`,
    );
    const slide = document.querySelector("scroll-slide")!;
    const indexes = () =>
      [...slide.children].map((c) =>
        (c as HTMLElement).style.getPropertyValue("--sp-index"),
      );
    expect(indexes()).toEqual(["0", "1"]);
    expect(slide.style.getPropertyValue("--sp-count")).toBe("2");

    slide.prepend(document.createElement("p"));
    await frames(1);
    expect(indexes()).toEqual(["0", "1", "2"]);
    expect(slide.style.getPropertyValue("--sp-count")).toBe("3");
  });

  test("measures stage content height, and cleans up when the effect changes", async () => {
    mount(
      `<scroll-presentation><scroll-slide effect="alternate-slide-in"><div style="height:40px"></div><div style="height:60px"></div></scroll-slide></scroll-presentation>`,
    );
    const slide = document.querySelector("scroll-slide")!;
    await frames(2);
    expect(slide.style.getPropertyValue("--sp-content-height")).toBe("100px");

    slide.effect = "fade-out";
    expect(slide.style.getPropertyValue("--sp-content-height")).toBe("");
    expect(slide.style.getPropertyValue("--sp-count")).toBe("");
    expect(
      (slide.firstElementChild as HTMLElement).style.getPropertyValue(
        "--sp-index",
      ),
    ).toBe("");
  });
});

describe("<scroll-presentation>", () => {
  const scroller = `
    <scroll-presentation style="height: 200px">
      <scroll-slide name="one" style="height: 300px"></scroll-slide>
      <scroll-slide style="height: 300px"></scroll-slide>
      <scroll-slide name="three" style="height: 300px"></scroll-slide>
    </scroll-presentation>`;

  test("is its own scroll container unless full-screen", () => {
    const presentation = mount(scroller);
    expect(getComputedStyle(presentation).overflowY).toBe("auto");
    presentation.fullScreen = true;
    // The page scrolls; the presentation only clips pinned and sideways slides.
    expect(getComputedStyle(presentation).overflowY).toBe("clip");
  });

  test("tracks the current slide by name, or by index when unnamed", async () => {
    const presentation = mount(scroller);
    expect(presentation.currentSlide).toBe("one");
    presentation.scrollTop = 350;
    expect(presentation.currentSlide).toBe("1");
    expect(presentation.currentIndex).toBe(1);
    presentation.scrollTop = 650;
    expect(presentation.currentSlide).toBe("three");
  });

  test("fires slidechange when the current slide changes, but not for the starting slide", async () => {
    const presentation = mount(scroller);
    const events: SlideChangeEvent["detail"][] = [];
    presentation.addEventListener("slidechange", (event) =>
      events.push(event.detail),
    );
    await frames(2);
    expect(events).toEqual([]);

    presentation.scrollTop = 650;
    await frames(2);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ name: "three", index: 2 });
    expect(events[0]!.slide).toBe(presentation.querySelector('[name="three"]'));
  });

  test("reports a change that happens before the first animation frame", async () => {
    const presentation = mount(scroller);
    const names: string[] = [];
    presentation.addEventListener("slidechange", (event) =>
      names.push(event.detail.name),
    );
    presentation.scrollTop = 650;
    await frames(2);
    expect(names).toEqual(["three"]);
  });

  test("does not report the first slide when slides are added after it connects", async () => {
    const presentation = document.createElement("scroll-presentation");
    document.body.append(presentation);
    const names: string[] = [];
    presentation.addEventListener("slidechange", (event) =>
      names.push(event.detail.name),
    );
    presentation.innerHTML = `<scroll-slide name="a" style="height: 300px"></scroll-slide><scroll-slide name="b" style="height: 300px"></scroll-slide>`;
    await frames(3);
    expect(names).toEqual([]);
    expect(presentation.currentSlide).toBe("a");
  });

  test("stops measuring once the slides settle", async () => {
    const presentation = mount(scroller);
    await frames(4);
    const measure = vi.spyOn(presentation, "getBoundingClientRect");
    await frames(6);
    expect(measure).not.toHaveBeenCalled();
  });

  test("scrollToSlide accepts a name or an index", () => {
    const presentation = mount(scroller);
    expect(presentation.scrollToSlide("three")).toBe(true);
    expect(presentation.scrollTop).toBe(600);
    expect(presentation.scrollToSlide(1)).toBe(true);
    expect(presentation.scrollTop).toBe(300);
  });

  test("scrollToSlide warns and returns false for an unknown slide", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const presentation = mount(scroller);
    expect(presentation.scrollToSlide("missing")).toBe(false);
    expect(presentation.scrollToSlide(7)).toBe(false);
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });

  test("scrollToSlide targets where a pinned slide starts, not where it is stuck", async () => {
    const presentation = mount(`
      <scroll-presentation style="height: 200px">
        <scroll-slide name="pinned" effect="fade-out" hold="2"></scroll-slide>
        <scroll-slide name="after" style="height: 300px"></scroll-slide>
      </scroll-presentation>`);
    presentation.scrollTop = 300;
    await frames(2);
    presentation.scrollToSlide("pinned");
    expect(presentation.scrollTop).toBe(0);
    presentation.scrollToSlide("after");
    expect(presentation.scrollTop).toBe(400);
  });

  test("ignores slides that belong to a nested presentation", () => {
    const presentation = mount(`
      <scroll-presentation>
        <scroll-slide name="outer"></scroll-slide>
        <scroll-slide name="host"><scroll-presentation><scroll-slide name="inner"></scroll-slide></scroll-presentation></scroll-slide>
      </scroll-presentation>`);
    expect(presentation.slides.map((s) => s.name)).toEqual(["outer", "host"]);
  });

  test("picks up slides added later", async () => {
    const presentation = mount(scroller);
    const added = document.createElement("scroll-slide");
    added.name = "four";
    presentation.append(added);
    await frames(1);
    expect(presentation.slides.map((s) => s.name)).toEqual([
      "one",
      "",
      "three",
      "four",
    ]);
  });
});

describe("defineElements", () => {
  test("skips tags that are already defined", () => {
    const registry = {
      get: vi.fn(() => class {}),
      define: vi.fn(),
    } as unknown as CustomElementRegistry;
    defineElements(registry);
    expect(registry.define).not.toHaveBeenCalled();
  });

  test("defines both tags in an empty registry", () => {
    const define = vi.fn();
    defineElements({
      get: () => undefined,
      define,
    } as unknown as CustomElementRegistry);
    expect(define.mock.calls.map(([tag]) => tag)).toEqual([
      "scroll-slide",
      "scroll-presentation",
    ]);
    expect(define.mock.calls[0]![1]).toBe(ScrollSlideElement);
  });
});
