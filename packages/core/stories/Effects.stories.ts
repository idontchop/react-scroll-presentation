import type { Meta, StoryObj } from "@storybook/html-vite";
import { expect, waitFor } from "storybook/test";
import type {
  ScrollPresentationElement,
  SlideEffect,
} from "@scroll-presentation/core";
import "./stories.css";

interface EffectArgs {
  effect: SlideEffect;
  hold?: number;
  right?: boolean;
  scrollSpeed?: number;
  scrollViewport?: boolean;
  fullScreen?: boolean;
  staticFirstChild?: boolean;
  transitionSpeed?: number;
  /** Markup inside the slide under test. */
  content: string;
}

const panel = (title: string, eyebrow = "", alt = false) =>
  `<section class="panel${alt ? " alt" : ""}"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1></section>`;

const attributes = (args: EffectArgs) =>
  [
    `effect="${args.effect}"`,
    args.hold !== undefined && `hold="${args.hold}"`,
    args.right && "right",
    args.scrollSpeed !== undefined && `scroll-speed="${args.scrollSpeed}"`,
    args.scrollViewport && "scroll-viewport",
    args.fullScreen && "full-screen",
    args.staticFirstChild && "static-first-child",
    args.transitionSpeed !== undefined &&
      `transition-speed="${args.transitionSpeed}"`,
  ]
    .filter(Boolean)
    .join(" ");

/**
 * Each story is a small presentation: a plain slide, the slide under test, and two plain slides after it.
 * Scroll inside the canvas to see the effect.
 */
const meta = {
  title: "Core/Effects",
  render: (args) => `
    <scroll-presentation class="sp-story" style="height: 100vh">
      <scroll-slide name="Before">${panel("Scroll down", "plain slide")}</scroll-slide>
      <scroll-slide name="Effect" ${attributes(args)}>${args.content}</scroll-slide>
      <scroll-slide name="After">${panel("Next slide", "plain slide", true)}</scroll-slide>
      <scroll-slide name="End">${panel("The end", "plain slide")}</scroll-slide>
    </scroll-presentation>`,
  argTypes: {
    effect: { control: false },
    content: { control: false },
    hold: { control: { type: "number", min: 0, step: 0.5 } },
    scrollSpeed: { control: { type: "number", min: 0.5, step: 0.5 } },
    transitionSpeed: { control: { type: "number", min: 0, step: 0.1 } },
  },
} satisfies Meta<EffectArgs>;

export default meta;
type Story = StoryObj<EffectArgs>;

const stage = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    panel(`Scene ${i + 1}`, `child ${i + 1} of ${count}`, i % 2 === 1),
  ).join("");

const cards = (count: number) =>
  Array.from(
    { length: count },
    (_, i) =>
      `<div class="card"><strong>Card ${i + 1}</strong> slides in on its own step</div>`,
  ).join("");

export const FadeOut: Story = {
  args: {
    effect: "fade-out",
    hold: 1,
    content: panel("fade-out", "pinned, then fades"),
  },
};

export const SlideIn: Story = {
  args: {
    effect: "slide-in",
    hold: 1,
    right: false,
    content: panel("slide-in", "slides in once pinned"),
  },
};

export const SlideOut: Story = {
  args: {
    effect: "slide-out",
    hold: 1,
    right: false,
    content: panel("slide-out", "pinned, then slides out"),
  },
};

export const SlideMe: Story = {
  args: {
    effect: "slide-me",
    right: false,
    content: `<div class="strip">slide-me moves in with the scroll →</div>`,
  },
};

export const Transition: Story = {
  args: {
    effect: "transition",
    scrollSpeed: 4,
    scrollViewport: true,
    fullScreen: true,
    staticFirstChild: false,
    transitionSpeed: 1,
    content: stage(4),
  },
};

export const AlternateSlideIn: Story = {
  args: {
    effect: "alternate-slide-in",
    scrollSpeed: 4,
    scrollViewport: true,
    fullScreen: true,
    transitionSpeed: 1,
    content: cards(4),
  },
};

export const RevealSlideIn: Story = {
  args: {
    effect: "reveal-slide-in",
    right: false,
    transitionSpeed: 0.8,
    content: cards(4),
  },
};

/** A header slide pins above everything after it; `scrollToSlide` and `slidechange` drive the buttons. */
export const HeaderAndNavigation: Story = {
  render: () => {
    const host = document.createElement("div");
    host.innerHTML = `
      <scroll-presentation class="sp-story" style="height: 100vh">
        <scroll-slide name="Header" effect="header">
          <nav class="nav">
            <button data-slide="One">One</button><button data-slide="Two">Two</button><button data-slide="Three">Three</button>
          </nav>
        </scroll-slide>
        <scroll-slide name="One">${panel("One")}</scroll-slide>
        <scroll-slide name="Two">${panel("Two", "", true)}</scroll-slide>
        <scroll-slide name="Three">${panel("Three")}</scroll-slide>
      </scroll-presentation>`;
    const presentation = host.querySelector("scroll-presentation")!;
    const buttons = [
      ...host.querySelectorAll<HTMLButtonElement>("[data-slide]"),
    ];
    const mark = (name: string) =>
      buttons.forEach((b) =>
        b.setAttribute("aria-current", String(b.dataset.slide === name)),
      );
    buttons.forEach((b) =>
      b.addEventListener("click", () =>
        presentation.scrollToSlide(b.dataset.slide!),
      ),
    );
    presentation.addEventListener("slidechange", (event) =>
      mark(event.detail.name),
    );
    requestAnimationFrame(() => mark(presentation.currentSlide));
    return host;
  },
  play: async ({ canvasElement }) => {
    const presentation = canvasElement.querySelector<ScrollPresentationElement>(
      "scroll-presentation",
    )!;
    canvasElement
      .querySelector<HTMLButtonElement>('[data-slide="Three"]')!
      .click();
    await waitFor(() => expect(presentation.currentSlide).toBe("Three"));
  },
};
