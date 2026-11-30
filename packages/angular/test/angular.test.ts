import "@angular/compiler";
import { afterEach, beforeAll, describe, expect, test } from "vitest";
import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from "@angular/platform-browser/testing";
import "@scroll-presentation/core/styles.css";
import {
  ScrollPresentationDirective,
  provideScrollPresentation,
  type ScrollSlideElement,
  type SlideChangeDetail,
} from "../src/index";

const frames = async (count = 3) => {
  for (let i = 0; i < count; i++)
    await new Promise((resolve) => requestAnimationFrame(resolve));
};

beforeAll(() => {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
});
afterEach(() => TestBed.resetTestingModule());

@Component({
  selector: "test-deck",
  imports: [ScrollPresentationDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <output>{{ deck.currentSlide() }}</output>
    <button (click)="deck.scrollToSlide('two')">two</button>
    <scroll-presentation
      #deck="scrollPresentation"
      style="height: 200px"
      (slideChange)="record($event)"
    >
      <scroll-slide name="one" style="height: 300px"></scroll-slide>
      <scroll-slide
        name="two"
        [effect]="effect()"
        [hold]="hold()"
        right
        style="height: 300px"
      ></scroll-slide>
      <scroll-slide name="three" style="height: 300px"></scroll-slide>
    </scroll-presentation>
  `,
})
class Deck {
  readonly effect = signal("fade-out");
  readonly hold = signal(2);
  readonly changes: SlideChangeDetail[] = [];
  record(detail: SlideChangeDetail) {
    this.changes.push(detail);
  }
}

async function render() {
  TestBed.configureTestingModule({ providers: [provideScrollPresentation()] });
  const fixture = TestBed.createComponent(Deck);
  await fixture.whenStable();
  await frames();
  await fixture.whenStable();
  return fixture;
}

describe("provideScrollPresentation", () => {
  test("registers the custom elements", async () => {
    await render();
    expect(customElements.get("scroll-presentation")).toBeDefined();
    expect(customElements.get("scroll-slide")).toBeDefined();
  });
});

describe("ScrollPresentationDirective", () => {
  test("exposes the current slide as a signal and emits slideChange", async () => {
    const fixture = await render();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector("output")!.textContent).toBe("one");

    element.querySelector("scroll-presentation")!.scrollTop = 650;
    await frames();
    await fixture.whenStable();
    expect(element.querySelector("output")!.textContent).toBe("three");
    expect(fixture.componentInstance.changes.at(-1)).toMatchObject({
      name: "three",
      index: 2,
    });
  });

  test("scrollToSlide navigates", async () => {
    const fixture = await render();
    const element: HTMLElement = fixture.nativeElement;
    element.querySelector("button")!.click();
    expect(element.querySelector("scroll-presentation")!.scrollTop).toBe(300);
  });

  test("property bindings reach the slide's options", async () => {
    const fixture = await render();
    const slide = fixture.nativeElement.querySelector(
      '[name="two"]',
    ) as ScrollSlideElement;
    expect(slide.options).toMatchObject({
      effect: "fade-out",
      hold: 2,
      right: true,
    });

    fixture.componentInstance.hold.set(3);
    await fixture.whenStable();
    expect(slide.getAttribute("hold")).toBe("3");
  });
});
