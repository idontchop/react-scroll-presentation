import { afterEach, describe, expect, test, vi } from "vitest";
import {
  createApp,
  defineComponent,
  h,
  nextTick,
  ref,
  useTemplateRef,
} from "vue";
import { compile } from "@vue/compiler-dom";
import "@scroll-presentation/core/styles.css";
import {
  ScrollPresentation,
  isCustomElement,
  usePresentation,
  type ScrollPresentationElement,
  type ScrollSlideElement,
  type SlideChangeDetail,
} from "../src/index";

const frames = async (count = 3) => {
  for (let i = 0; i < count; i++)
    await new Promise((resolve) => requestAnimationFrame(resolve));
};

afterEach(() => document.body.replaceChildren());

function mount(component: ReturnType<typeof defineComponent>) {
  const host = document.createElement("div");
  document.body.append(host);
  const app = createApp(component).use(ScrollPresentation);
  app.mount(host);
  return app;
}

describe("isCustomElement", () => {
  test("marks only the core's tags as custom elements", () => {
    expect(isCustomElement("scroll-presentation")).toBe(true);
    expect(isCustomElement("scroll-slide")).toBe(true);
    expect(isCustomElement("my-element")).toBe(false);
  });

  test("lets templates use the tags without component resolution", () => {
    const template = `<scroll-presentation full-screen><scroll-slide effect="fade-out" :hold="2" /></scroll-presentation>`;
    expect(compile(template).code).toContain("resolveComponent");
    expect(compile(template, { isCustomElement }).code).not.toContain(
      "resolveComponent",
    );
  });
});

describe("usePresentation", () => {
  test("tracks the current slide, reports changes and navigates", async () => {
    const changes = vi.fn<(detail: SlideChangeDetail) => void>();
    let state!: ReturnType<typeof usePresentation>;

    const Deck = defineComponent(() => {
      state = usePresentation(
        useTemplateRef<ScrollPresentationElement>("deck"),
        {
          onSlideChange: changes,
        },
      );
      return () =>
        h("scroll-presentation", { ref: "deck", style: { height: "200px" } }, [
          h("scroll-slide", { name: "one", style: { height: "300px" } }),
          h("scroll-slide", { name: "two", style: { height: "300px" } }),
          h("scroll-slide", { name: "three", style: { height: "300px" } }),
        ]);
    });
    mount(Deck);
    await nextTick();
    expect(state.currentSlide.value).toBe("one");

    const element = document.querySelector("scroll-presentation")!;
    element.scrollTop = 650;
    await frames();
    expect(state.currentSlide.value).toBe("three");
    expect(state.currentIndex.value).toBe(2);
    expect(changes).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "three" }),
    );

    expect(state.scrollToSlide("two")).toBe(true);
    expect(element.scrollTop).toBe(300);
  });

  test("returns safe defaults before the element exists", () => {
    const state = usePresentation(ref(null));
    expect(state.currentSlide.value).toBe("");
    expect(state.currentIndex.value).toBe(-1);
    expect(state.scrollToSlide(0)).toBe(false);
  });
});

describe("bindings", () => {
  test("Vue sets known options as element properties and the rest as attributes", async () => {
    const hold = ref(2);
    mount(
      defineComponent(
        () => () =>
          h("scroll-presentation", { "full-screen": true }, [
            h("scroll-slide", {
              effect: "slide-in",
              hold: hold.value,
              right: true,
              "scroll-speed": 3,
            }),
          ]),
      ),
    );
    const slide = document.querySelector<ScrollSlideElement>("scroll-slide")!;
    expect(document.querySelector("scroll-presentation")!.fullScreen).toBe(
      true,
    );
    expect(slide.options).toMatchObject({
      effect: "slide-in",
      hold: 2,
      right: true,
      scrollSpeed: 3,
    });

    hold.value = 4;
    await nextTick();
    expect(slide.getAttribute("hold")).toBe("4");
  });
});
