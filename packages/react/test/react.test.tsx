import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { useRef } from "react";
import { renderToString } from "react-dom/server";
import "@scroll-presentation/core/styles.css";
import {
  ConfigurableSlide,
  Presentation,
  toSlideAttributes,
  usePresentation,
  type ScrollPresentationElement,
  type ScrollSlideElement,
  type SlideChangeDetail,
} from "../src/index";

const frames = async (count = 3) => {
  for (let i = 0; i < count; i++)
    await new Promise((resolve) => requestAnimationFrame(resolve));
};

afterEach(() => vi.restoreAllMocks());

function Nav() {
  const { currentSlide, scrollToSlide, current, setScrollToSlide } =
    usePresentation();
  return (
    <nav>
      <output data-testid="current">{currentSlide}</output>
      <output data-testid="legacy">{current}</output>
      <button onClick={() => scrollToSlide("three")}>three</button>
      <button onClick={() => setScrollToSlide(0)}>first</button>
    </nav>
  );
}

const slides = (
  <>
    <ConfigurableSlide name="one" style={{ height: 300 }} />
    <ConfigurableSlide title="two" style={{ height: 300 }} />
    <ConfigurableSlide name="three" style={{ height: 300 }}>
      <Nav />
    </ConfigurableSlide>
  </>
);

describe("<Presentation>", () => {
  test("renders the element and provides the current slide and navigation through context", async () => {
    const onSlideChange = vi.fn<(detail: SlideChangeDetail) => void>();
    const screen = await render(
      <Presentation style={{ height: 200 }} onSlideChange={onSlideChange}>
        {slides}
      </Presentation>,
    );
    const element = document.querySelector("scroll-presentation")!;
    expect(element.hasAttribute("full-screen")).toBe(false);
    await expect
      .element(screen.getByTestId("current"))
      .toHaveTextContent("one");

    element.scrollTop = 650;
    await expect
      .element(screen.getByTestId("current"))
      .toHaveTextContent("three");
    await expect
      .element(screen.getByTestId("legacy"))
      .toHaveTextContent("three");
    expect(onSlideChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "three", index: 2 }),
    );

    await screen.getByRole("button", { name: "first" }).click();
    expect(element.scrollTop).toBe(0);
    await screen.getByRole("button", { name: "three" }).click();
    expect(element.scrollTop).toBe(600);
  });

  test("full-screen uses the page scroll and forwards its ref", async () => {
    let ref: ScrollPresentationElement | null = null;
    await render(
      <Presentation
        fullScreen
        ref={(node) => void (ref = node)}
        className="deck"
      />,
    );
    expect(ref).toBe(document.querySelector("scroll-presentation.deck"));
    expect(ref!.hasAttribute("full-screen")).toBe(true);
  });
});

describe("<ConfigurableSlide>", () => {
  test("maps 0.x effect props to attributes", async () => {
    await render(
      <Presentation>
        <ConfigurableSlide title="Intro" fadeOut={{ hold: 2 }} />
        <ConfigurableSlide
          title="Stages"
          transition={{
            scrollViewPort: true,
            scrollSpeed: 6,
            staticFirstChild: true,
            fullScreen: true,
          }}
        />
        <ConfigurableSlide slideMe={{ right: true }} />
        <ConfigurableSlide header />
      </Presentation>,
    );
    const [intro, stages, me, header] =
      document.querySelectorAll("scroll-slide");
    expect(intro!.getAttribute("name")).toBe("Intro");
    expect(intro!.hasAttribute("title")).toBe(false);
    expect(intro!.effect).toBe("fade-out");
    expect(intro!.hold).toBe(2);

    expect(stages!.options).toMatchObject({
      effect: "transition",
      scrollSpeed: 6,
      scrollViewport: true,
      staticFirstChild: true,
      fullScreen: true,
    });
    expect(me!.effect).toBe("slide-me");
    expect(me!.right).toBe(true);
    expect(header!.effect).toBe("header");
  });

  test("accepts the new options, which win over 0.x params", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      toSlideAttributes({ effect: "slide-in", hold: 3, right: true }),
    ).toMatchObject({
      effect: "slide-in",
      hold: 3,
      right: true,
    });
    expect(toSlideAttributes({ slideIn: { hold: 1 }, hold: 4 })).toMatchObject({
      effect: "slide-in",
      hold: 4,
    });
    expect(
      toSlideAttributes({ effect: "fade-out", slideIn: { hold: 1 } }),
    ).toMatchObject({
      effect: "fade-out",
      hold: undefined,
    });
  });

  test("applies one effect with a fixed precedence instead of prop order, and warns", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(toSlideAttributes({ fadeOut: true, slideIn: true }).effect).toBe(
      "slide-in",
    );
    expect(toSlideAttributes({ slideIn: true, fadeOut: true }).effect).toBe(
      "slide-in",
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("ignoring fadeOut"),
    );
  });

  test("turns a 0.x background param into a contained background image", () => {
    const { style } = toSlideAttributes({
      transition: { background: "stage.png" },
    });
    expect(style).toMatchObject({
      backgroundImage: 'url("stage.png")',
      backgroundSize: "contain",
    });
  });

  test("renders an element passed as header as a header slide in front", async () => {
    await render(
      <Presentation>
        <ConfigurableSlide header={<h2>Top</h2>} fadeOut>
          body
        </ConfigurableSlide>
      </Presentation>,
    );
    const [header, slide] = document.querySelectorAll("scroll-slide");
    expect(header!.effect).toBe("header");
    expect(header!.textContent).toBe("Top");
    expect(slide!.effect).toBe("fade-out");
  });
});

describe("usePresentation(ref)", () => {
  test("tracks a <scroll-presentation> rendered directly", async () => {
    function Deck() {
      const ref = useRef<ScrollPresentationElement>(null);
      const { currentSlide, scrollToSlide } = usePresentation(ref);
      return (
        <>
          <output data-testid="current">{currentSlide}</output>
          <button onClick={() => scrollToSlide("b")}>b</button>
          <scroll-presentation ref={ref} style={{ height: 100 }}>
            <scroll-slide name="a" style={{ height: 200 }} />
            <scroll-slide
              name="b"
              effect="fade-out"
              hold={1}
              right
              style={{ height: 200 }}
            />
          </scroll-presentation>
        </>
      );
    }
    const screen = await render(<Deck />);
    await expect.element(screen.getByTestId("current")).toHaveTextContent("a");
    const b = document.querySelector<ScrollSlideElement>('[name="b"]')!;
    expect(b.right).toBe(true);
    expect(b.hold).toBe(1);

    await screen.getByRole("button", { name: "b" }).click();
    await frames();
    await expect.element(screen.getByTestId("current")).toHaveTextContent("b");
  });
});

describe("server rendering", () => {
  test("renders the tags and attributes without touching browser-only APIs", () => {
    const html = renderToString(
      <Presentation fullScreen>
        <ConfigurableSlide title="Intro" fadeOut={{ hold: 2 }} />
      </Presentation>,
    );
    expect(html).toContain("<scroll-presentation full-screen");
    expect(html).toMatch(/<scroll-slide[^>]*name="Intro"/);
    expect(html).toMatch(/<scroll-slide[^>]*effect="fade-out"/);
    expect(html).toMatch(/<scroll-slide[^>]*hold="2"/);
  });
});
