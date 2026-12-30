# The same movement in other tools

> Read when the project uses a library or is not a web page. The recipes give times and distances; only the writing changes. Use what the project already has.

Read the version in `package.json` before copying a name: libraries rename things. On a phone application there is no `film.mjs`: record the screen and go through it image by image.

## Is a library needed?

If the project already has one, stay with it: two engines on one page fight over the same properties. If it has none, start with CSS and add a library for a need you can name.

| The need | Take | Not for |
| --- | --- | --- |
| Press, menu, fade, a list that closes its gap | CSS, or the [kit](kit.md) | |
| In React or Vue: exits, elements that change place, gestures | [Motion](https://motion.dev/docs) | One hover effect |
| Several scenes tied to scrolling | GSAP, with ScrollTrigger | A form or a dashboard |
| Many elements in a rhythm, a line being drawn, letters, without a framework | [Anime.js](https://animejs.com/documentation) | A page that already has GSAP or Motion |
| A drawing that a designer animated in After Effects | [Lottie](https://airbnb.io/lottie/) | Anything the designer has not supplied; text that must be translated or read aloud |
| An editor: shapes to select, move, resize, by the hundred | [Konva](https://konvajs.org/docs/) | Text and buttons, which a canvas hides from screen readers |
| Generated drawings, shapes calculated by code | [Two.js](https://two.js.org/docs/), or plain SVG if there are few | Interface controls |
| Equations and geometry for a lesson | [Manim](https://docs.manim.community/), which produces a video | Anything to click |

**With a Lottie file**, check four things: its weight, compared with an SVG or a short video; the effects of After Effects that the player does not know, by watching the whole file in the browser; the colours in dark mode; and `prefers-reduced-motion`, which it ignores until you call `goToAndStop` on a well-chosen picture. Destroy the player when the component disappears, and pause it off screen.

**With a canvas**, everything a person can do must also exist in the page: a list of the objects, buttons, the keyboard.

Before adding one, say what it costs in kilobytes and what the page could not do without it.

## Where the values come from

`node scripts/spring.mjs --all --format <name>` prints them for `css`, `tailwind`, `motion`, `react-spring`, `reanimated`, `gsap`, `swiftui`, `uikit`, `compose` and `flutter`. Put them in one file of the project. A spring described by stiffness and damping is the same everywhere; "duration" and "bounce" are not calculated in the same way by every library, so copy the numbers that the script gives for that library.

For the plain curves, Tailwind 4: `@theme { --ease-arrive: cubic-bezier(.2,.8,.2,1); --ease-leave: cubic-bezier(.4,0,1,.6) }`, then `transition-[scale,opacity] duration-90 ease-arrive active:scale-97 motion-reduce:scale-none`. Never `transition-all`.

## Something appears, then has to leave

The difficulty is always the exit: the framework removes the element before it has moved.

**React with Motion.** `AnimatePresence` keeps the element until `exit` is finished. It must stay mounted itself, and each child needs a stable `key`.

```tsx
<AnimatePresence>
  {open && <motion.div key="menu" style={{ originX: 0, originY: 0 }}
    initial={{ opacity: 0, scale: .97, y: -5 }} animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: .97, y: -5, transition: { duration: .12, ease: [.4, 0, 1, .6] } }}
    transition={{ duration: .18, ease: [.2, .8, .2, 1] }} />}
</AnimatePresence>
```

**React without a library.** Leave the element in the page with `data-open` and the CSS of [Open and close](open.md), or use `<dialog>` and `popover`. Primitives such as Radix put `data-state="open|closed"` and wait for a keyframe animation; Base UI gives `data-starting-style` and `data-ending-style` and waits for transitions. Do not add `AnimatePresence` over them without reading how they delay removal.

**Vue.** `<Transition name="menu">`; two sets of classes, so two times:

```css
.menu-enter-active { transition: opacity .18s var(--arrive), scale .18s var(--arrive); } .menu-leave-active { transition: opacity .12s var(--leave), scale .12s var(--leave); }
.menu-enter-from, .menu-leave-to { opacity: 0; scale: .96; }
```

**Svelte.** `in:` and `out:` with two durations restart from the ends; `transition:` is one movement that turns around. For a menu, prefer `transition:fly={{ y: -4, duration: 160 }}`.

**SwiftUI.** `.transition(.asymmetric(insertion: .scale(scale: 0.96, anchor: .topLeading).combined(with: .opacity), removal: .opacity))`, with the change of state inside `withAnimation`.

**UIKit.** Keep one `UIViewPropertyAnimator` and set `isReversed`, instead of starting a second one.

**Compose.** `AnimatedVisibility(open, enter = fadeIn(tween(180)) + scaleIn(initialScale = .96f, transformOrigin = TransformOrigin(0f, 0f)), exit = fadeOut(tween(120)))`.

**Flutter.** `AnimatedSwitcher` with `duration` 180 ms, `reverseDuration` 120, and a `ValueKey` on each child.

**React Native.** Reanimated: `entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)}` on `Animated.View`.

## The same thing changes place

**React with Motion.** A `layout` prop for lists, the same `layoutId` for a marker or a card that becomes a panel. The scale is corrected on children only if they have `layout` too, and corners only if `borderRadius` is in `style`; add `layout="position"` on text. Without a library: measure in `useLayoutEffect`, then `travel()`. With a view transition: `document.startViewTransition(() => flushSync(() => setView(next)))`, or React's own `<ViewTransition>` where the installed version has it.

**Vue.** `<TransitionGroup>` with `.list-move { transition: transform .4s var(--settle) }` and `.list-leave-active { position: absolute }`, otherwise the others wait. For pages, return a promise from `router.beforeResolve` inside `startViewTransition`.

**Svelte.** `animate:flip={{ duration: 300 }}` in a keyed `{#each}`; `crossfade` for two lists; `onNavigate` in SvelteKit for a view transition.

**GSAP.** Record, change, play:

```js
const was = Flip.getState('.card'); grid.classList.toggle('large')
Flip.from(was, { duration: .45, ease: 'power3.out', absolute: true, nested: true })
```

**SwiftUI.** `matchedGeometryEffect(id:in:)` inside one view; `navigationTransition(.zoom(sourceID:in:))` with `matchedTransitionSource` between two, from iOS 18. **UIKit:** `preferredTransition = .zoom { _ in cell }`.

**Compose.** `SharedTransitionLayout` with `sharedElement` for the same picture, `sharedBounds` when the contents differ. **Flutter:** `Hero` with the same tag on both routes. **React Native:** `layout={LinearTransition}` within a screen; check whether the navigation library shares elements in the installed version.

## A finger throws

What must pass from the gesture to the spring is the **speed**. In Motion, `drag` with `dragConstraints` and `onDragEnd={(e, { offset, velocity }) => …}`: decide with `offset + velocity * .14`. Reanimated: `withSpring(goal, { ...settle, velocity: e.velocityY })`. SwiftUI: `value.predictedEndTranslation`. UIKit: `initialVelocity` is a share of the remaining distance per second, so divide by that distance. Compose: `AnchoredDraggable`, or `animateTo(goal, initialVelocity = v)`. Flutter: `SpringSimulation(spring, at, goal, velocity)`.

## A scroll holds the stage

GSAP earns its place here, with several scenes to order, and rarely for a menu.

```js
const mm = gsap.matchMedia()
mm.add('(min-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.story', start: 'top top', end: '+=160%', pin: '.stage', scrub: .3, invalidateOnRefresh: true } })
    .to('.screen', { rotateX: 0, scale: 1, duration: .45 }).to('.note', { autoAlpha: 1, duration: .13 }, .72).to({}, { duration: .15 })
})
document.fonts.ready.then(() => ScrollTrigger.refresh())
```

- `matchMedia` undoes everything when the condition is no longer true. In React, use `useGSAP(() => { … }, { scope: ref })`; in Vue, `gsap.context` and `revert()` in `onUnmounted`.
- `overwrite: 'auto'` for a tween launched by a click; otherwise two of them write the same property.
- `gsap.from()` reads the current value as its goal: called during another movement, it keeps a wrong one. Use `fromTo`.
- Not two owners for one property: no CSS `transition` on what GSAP moves.
- In calm mode, do not create the timeline. Accelerating it still produces the jump.

Motion has `useScroll` and `useTransform` for one section; a small `useSpring` may smooth a notched wheel.

## Calm mode

| Where | How |
| --- | --- |
| Motion | `<MotionConfig reducedMotion="user">` removes displacements and keeps opacity; check loops yourself |
| Reanimated | `useReducedMotion()`, or `reduceMotion: ReduceMotion.System` in each animation |
| Svelte | `prefersReducedMotion` in `svelte/motion` (Svelte 5), or `matchMedia` |
| SwiftUI, UIKit | `@Environment(\.accessibilityReduceMotion)`, `UIAccessibility.isReduceMotionEnabled` |
| Compose | The system scale is applied to animations; read `Settings.Global.ANIMATOR_DURATION_SCALE` for your own loops, 0 means off |
| Flutter | `MediaQuery.disableAnimationsOf(context)` |

On the server there is no `matchMedia`: decide in CSS, or after the first display, so that both versions of the page agree.

## Touch and sound

They come at the same image as the visual event: the threshold crossed, the hold completed, the object that lands. Late, they feel broken.

- **Vibration.** iOS: `.sensoryFeedback(.impact(weight: .light), trigger: value)`, or a `UIImpactFeedbackGenerator` prepared at the start of the gesture. Android: `performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)`, `CONFIRM` or `REJECT`, which respect the user's setting; no vibration permission. Flutter: `HapticFeedback.selectionClick()`. Web: `navigator.vibrate?.(10)`, about 10 ms; Safari on iPhone does not have it, so nothing may depend on it.
- **Sound.** Off by default, with a visible switch. Only after an action of the person, never on arrival or on scroll. 20 to 80 ms, quiet (a gain of .12 to .15), closer to wood than to an alarm.
