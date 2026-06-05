import "@testing-library/jest-dom/vitest";

// jsdom does not implement AnimationEvent; polyfill it so React's synthetic
// event system can dispatch animationend to onAnimationEnd handlers.
// https://github.com/jsdom/jsdom/issues/2519
if (typeof AnimationEvent === "undefined") {
  class AnimationEventPolyfill extends Event {
    readonly animationName: string;
    readonly elapsedTime: number;
    readonly pseudoElement: string;
    constructor(type: string, eventInitDict?: AnimationEventInit) {
      super(type, eventInitDict);
      this.animationName = eventInitDict?.animationName ?? "";
      this.elapsedTime = eventInitDict?.elapsedTime ?? 0;
      this.pseudoElement = eventInitDict?.pseudoElement ?? "";
    }
  }
  (globalThis as Record<string, unknown>).AnimationEvent =
    AnimationEventPolyfill;
}
