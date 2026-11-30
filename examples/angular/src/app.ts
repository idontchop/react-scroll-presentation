import { CUSTOM_ELEMENTS_SCHEMA, Component } from "@angular/core";
import { ScrollPresentationDirective } from "ng-scroll-presentation";

@Component({
  selector: "app-root",
  imports: [ScrollPresentationDirective],
  // The core's tags are custom elements, so Angular must not treat them as unknown components.
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <scroll-presentation #deck="scrollPresentation" full-screen>
      <scroll-slide name="Intro" effect="fade-out">
        <section class="panel">
          <p class="eyebrow">Angular</p>
          <h1>ng-scroll-presentation</h1>
          <p class="lead">
            The same presentation as an Angular app. Scroll to try each effect,
            or jump with the header that appears below.
          </p>
        </section>
      </scroll-slide>

      <scroll-slide name="How it works" effect="fade-out" [hold]="2">
        @for (step of steps; track step[0]; let i = $index) {
          <div
            class="reveal"
            [class.reveal-left]="i % 2 === 0"
            [class.reveal-right]="i % 2 === 1"
            [style.animation-duration.s]="0.8 + i * 0.2"
          >
            <div class="card">
              <span class="step">{{ step[0] }}</span>
              <div>
                <h3>{{ step[1] }}</h3>
                <p>{{ step[2] }}</p>
              </div>
            </div>
          </div>
        }
      </scroll-slide>

      <scroll-slide name="Header" effect="header">
        <nav class="nav">
          <strong class="brand">ng-scroll-presentation</strong>
          <div class="jump">
            @for (name of jumpTargets; track name) {
              <button
                type="button"
                [class.active]="name === deck.currentSlide()"
                (click)="deck.scrollToSlide(name)"
              >
                {{ name }}
              </button>
            }
          </div>
          <span class="source">current: {{ deck.currentSlide() }}</span>
        </nav>
      </scroll-slide>

      <scroll-slide
        name="Alternate"
        effect="alternate-slide-in"
        scroll-viewport
        [scrollSpeed]="4"
        full-screen
      >
        @for (letter of letters; track letter) {
          <div class="card">
            <span class="step">{{ letter }}</span>
            <div>
              <h3>alternate-slide-in</h3>
              <p>Each child slides in on its own as you scroll.</p>
            </div>
          </div>
        }
      </scroll-slide>

      <scroll-slide name="Slide in" effect="slide-in">
        <section class="panel">
          <p class="eyebrow">slide-in</p>
          <h1>Content slides in from the side</h1>
        </section>
      </scroll-slide>

      <scroll-slide
        name="Transition"
        effect="transition"
        scroll-viewport
        [scrollSpeed]="6"
        static-first-child
        full-screen
      >
        @for (scene of scenes; track scene[1]; let i = $index) {
          <section class="panel" [class]="scene[0]">
            <p class="eyebrow">
              transition · {{ i + 1 }} of {{ scenes.length }}
            </p>
            <h1>{{ scene[1] }}</h1>
          </section>
        }
      </scroll-slide>

      <scroll-slide name="Features">
        <section class="panel tall">
          <p class="eyebrow">No effect</p>
          <h1>A plain slide scrolls normally</h1>
        </section>
      </scroll-slide>

      <scroll-slide name="Slide me" effect="slide-me">
        <div class="strip">slide-me from the left →</div>
      </scroll-slide>

      <scroll-slide name="Get started" effect="fade-out">
        <section class="panel">
          <p class="eyebrow">Get started</p>
          <h1>Edit examples/angular/src/app.ts</h1>
        </section>
      </scroll-slide>
    </scroll-presentation>
  `,
})
export class App {
  readonly steps = [
    [
      "1",
      "Provide the elements",
      "provideScrollPresentation() registers the web components.",
    ],
    [
      "2",
      "Pick an effect",
      "Give each <scroll-slide> an effect such as fade-out or transition.",
    ],
    [
      "3",
      "Write Angular templates",
      "Slides contain any markup and components.",
    ],
    ["4", "Scroll", "The presentation advances as the reader scrolls."],
  ];
  readonly jumpTargets = [
    "Intro",
    "How it works",
    "Slide in",
    "Transition",
    "Features",
    "Get started",
  ];
  readonly letters = ["A", "B", "C", "D"];
  readonly scenes = [
    ["", "One spot, several scenes"],
    ["alt-1", "Children cross-fade"],
    ["alt-2", "Driven by scroll position"],
    ["", "No timers involved"],
  ];
}
