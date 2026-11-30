<script setup lang="ts">
import { useTemplateRef } from "vue";
import {
  usePresentation,
  type ScrollPresentationElement,
} from "vue-scroll-presentation";

const { currentSlide, scrollToSlide } = usePresentation(
  useTemplateRef<ScrollPresentationElement>("deck"),
);

const steps = [
  [
    "1",
    "Register the elements",
    "app.use(ScrollPresentation) defines the web components.",
  ],
  [
    "2",
    "Pick an effect",
    "Give each <scroll-slide> an effect such as fade-out or transition.",
  ],
  ["3", "Write Vue templates", "Slides contain any markup and components."],
  ["4", "Scroll", "The presentation advances as the reader scrolls."],
] as const;

const jumpTargets = [
  "Intro",
  "How it works",
  "Slide in",
  "Transition",
  "Features",
  "Get started",
];
const scenes = [
  ["", "One spot, several scenes"],
  ["alt-1", "Children cross-fade"],
  ["alt-2", "Driven by scroll position"],
  ["", "No timers involved"],
] as const;
</script>

<template>
  <scroll-presentation ref="deck" full-screen>
    <scroll-slide name="Intro" effect="fade-out">
      <section class="panel">
        <p class="eyebrow">Vue</p>
        <h1>vue-scroll-presentation</h1>
        <p class="lead">
          The same presentation as a Vue app. Scroll to try each effect, or jump
          with the header that appears below.
        </p>
      </section>
    </scroll-slide>

    <scroll-slide name="How it works" effect="fade-out" :hold="2">
      <div
        v-for="([step, title, text], i) in steps"
        :key="step"
        :class="['reveal', i % 2 ? 'reveal-right' : 'reveal-left']"
        :style="{ animationDuration: `${0.8 + i * 0.2}s` }"
      >
        <div class="card">
          <span class="step">{{ step }}</span>
          <div>
            <h3>{{ title }}</h3>
            <p>{{ text }}</p>
          </div>
        </div>
      </div>
    </scroll-slide>

    <scroll-slide name="Header" effect="header">
      <nav class="nav">
        <strong class="brand">vue-scroll-presentation</strong>
        <div class="jump">
          <button
            v-for="name in jumpTargets"
            :key="name"
            type="button"
            :class="{ active: name === currentSlide }"
            @click="scrollToSlide(name)"
          >
            {{ name }}
          </button>
        </div>
        <span class="source">current: {{ currentSlide }}</span>
      </nav>
    </scroll-slide>

    <scroll-slide
      name="Alternate"
      effect="alternate-slide-in"
      scroll-viewport
      :scroll-speed="4"
      full-screen
    >
      <div v-for="letter in ['A', 'B', 'C', 'D']" :key="letter" class="card">
        <span class="step">{{ letter }}</span>
        <div>
          <h3>alternate-slide-in</h3>
          <p>Each child slides in on its own as you scroll.</p>
        </div>
      </div>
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
      :scroll-speed="6"
      static-first-child
      full-screen
    >
      <section
        v-for="([variant, title], i) in scenes"
        :key="title"
        :class="['panel', variant]"
      >
        <p class="eyebrow">transition · {{ i + 1 }} of {{ scenes.length }}</p>
        <h1>{{ title }}</h1>
      </section>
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
        <h1>Edit examples/vue/src/App.vue</h1>
      </section>
    </scroll-slide>
  </scroll-presentation>
</template>
