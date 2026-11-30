import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import {
  ConfigurableSlide,
  Presentation,
  usePresentation,
  type ConfigurableSlideProps,
  type ScrollPresentationElement,
} from "react-scroll-presentation";
import "react-scroll-presentation/styles.css";
import "../../core/stories/stories.css";

const Panel = ({
  title,
  eyebrow = "",
  alt = false,
}: {
  title: string;
  eyebrow?: string;
  alt?: boolean;
}) => (
  <section className={alt ? "panel alt" : "panel"}>
    <p className="eyebrow">{eyebrow}</p>
    <h1>{title}</h1>
  </section>
);

const Nav = () => {
  const { currentSlide, scrollToSlide } = usePresentation();
  return (
    <nav className="nav">
      {["Before", "Effect", "After"].map((name) => (
        <button
          key={name}
          aria-current={name === currentSlide}
          onClick={() => scrollToSlide(name)}
        >
          {name}
        </button>
      ))}
    </nav>
  );
};

/**
 * `<Presentation>` and `<ConfigurableSlide>` render the core's web components. The controls edit the props of
 * the middle slide; scroll inside the canvas to see the effect.
 */
const meta = {
  title: "React/ConfigurableSlide",
  component: ConfigurableSlide,
  render: (args) => (
    <Presentation className="sp-story" style={{ height: "100vh" }}>
      <ConfigurableSlide name="Header" effect="header">
        <Nav />
      </ConfigurableSlide>
      <ConfigurableSlide name="Before">
        <Panel title="Scroll down" eyebrow="plain slide" />
      </ConfigurableSlide>
      <ConfigurableSlide {...args} name="Effect" />
      <ConfigurableSlide name="After">
        <Panel title="Next slide" eyebrow="plain slide" alt />
      </ConfigurableSlide>
      <ConfigurableSlide name="End">
        <Panel title="The end" eyebrow="plain slide" />
      </ConfigurableSlide>
    </Presentation>
  ),
  argTypes: {
    effect: {
      control: "select",
      options: [
        "fade-out",
        "slide-in",
        "slide-out",
        "slide-me",
        "transition",
        "alternate-slide-in",
        "reveal-slide-in",
      ],
    },
  },
} satisfies Meta<ConfigurableSlideProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FadeOut: Story = {
  args: {
    effect: "fade-out",
    hold: 1,
    children: <Panel title="fade-out" eyebrow="pinned, then fades" />,
  },
};

export const SlideIn: Story = {
  args: {
    effect: "slide-in",
    hold: 1,
    children: <Panel title="slide-in" eyebrow="slides in once pinned" />,
  },
};

export const Transition: Story = {
  args: {
    effect: "transition",
    scrollSpeed: 4,
    scrollViewport: true,
    fullScreen: true,
    children: [1, 2, 3, 4].map((n) => (
      <Panel
        key={n}
        title={`Scene ${n}`}
        eyebrow={`child ${n} of 4`}
        alt={n % 2 === 0}
      />
    )),
  },
};

/** 0.x props still work: `title`, and one object prop per effect. */
export const LegacyProps: Story = {
  args: {
    fadeOut: { hold: 2 },
    children: <Panel title="fadeOut={{ hold: 2 }}" eyebrow="0.x props" />,
  },
};

/** `usePresentation()` reads the current slide and navigates; the header buttons use it. */
export const Navigation: Story = {
  args: {
    effect: "fade-out",
    children: <Panel title="Navigation" eyebrow="click a header button" />,
  },
  play: async ({ canvasElement }) => {
    const presentation = canvasElement.querySelector<ScrollPresentationElement>(
      "scroll-presentation",
    )!;
    canvasElement
      .querySelector<HTMLButtonElement>("nav button:last-child")!
      .click();
    await waitFor(() => expect(presentation.currentSlide).toBe("After"));
  },
};
