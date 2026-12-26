# Design

## Source of truth

Status: Draft. Date: 2026-10-18.
Scope: the event page and registration flow.

## Brand

A calm, clear, and friendly interface.
Neutral backgrounds, green accents, and minimal decoration.
Avoid unnecessary gradients, shadows, and animations.

## Product goals

Help visitors understand participation details and register.
Keep registration confirmation visible if the seat count fails to refresh.
Do not add new product features at this stage.

## Personas and jobs

Visitors on mobile or desktop:
explore the event, register, and check their registration.

## Information architecture

Title and description → date and venue → participation details
→ registration form or confirmation.

## Design principles

Provide one primary call to action in each state.
Place related elements closer together.
Show errors near the affected operation.
Use shared styling rules for recurring elements.

## Visual language

Typography: system font, 1rem body text, and 1.6 line height.
Headings: responsive sizes and a simple hierarchy.
Use semantic color tokens from `src/lib/styles/tokens.css` for both themes.
Spacing scale: 4, 8, 12, 16, 24, 32, 48, and 64px.
Implement values using rem units and CSS custom properties.
Corner radii: 8px for controls and 16px for cards.
Decorative imagery and animations are not needed yet.

## Themes

`ThemePicker` offers System (default), Light, and Dark on every page.
System follows the device, including changes while the page is open.
Store the preference, not the resolved color, in the `theme` cookie for one year.
Missing or unrecognized values fall back to System.

The server sets `data-theme` on the root element, provides an early
`color-scheme` hint, and selects the matching option before hydration.
The picker stays disabled until hydration so an early selection cannot be lost.
Once enabled, it updates the root attribute and cookie without reloading the page.
Use `light-dark()` in the palette, not theme-specific branches in components.

## Components

RegistrationForm: fields, user input, and submission of entered data.
RegistrationConfirmation: presentation of a confirmed registration.
Page: requests, registration recovery, and flow orchestration.
Shared design values belong in global CSS.
`Button` renders a native HTML button and defaults to the `primary` variant.
Use `variant="secondary"` for secondary actions with a neutral surface and border.
Buttons default to `type="button"`. Use `type="submit"` to submit a form.
Both variants define hover, active, keyboard focus, and disabled states.
Hover styles apply only when the device supports hovering.
`TextField` pairs a visible label with a native text or email input.
Use `bind:value` to update the form's value. The form supplies validation rules,
autofill hints, text direction, and the disabled state.
`Card` provides the default surface or a `success` variant for confirmation.
Keep list items, sections, and forms as native elements.
`Heading` uses `as` for the document hierarchy (`h1` or `h2`) and `size` for
typography (`sm`, `md`, `lg`, or `xl`). Omit `size` for browser defaults.
`Notice` uses `info` (default), `warning`, or `error` for presentation.
Choose the announcement role independently: `status` for routine updates,
`alert` for urgent messages, and no role for static text.
Use `id` to associate an error with its form via `aria-describedby`.
Confirmation uses a success surface and an explicit heading.
The registration form has a visible heading and an accessible name.

## Accessibility

Target: WCAG 2.2 AA; conformance requires verification.
Text and background colors must have a contrast ratio of at least 4.5:1.
Provide visible focus and keyboard access to every action.
Give fields visible labels.
Explain errors with text, not color alone.
Target an interactive element size of at least 44px.
Inputs, selects, and buttons have a minimum height of 2.75rem (44px at a 16px root size).
Respect the reduced motion preference.

## Responsive behavior

Start with narrow screens and preserve content order.
Avoid horizontal scrolling at a viewport width of 320 CSS pixels.
Limit content width and provide horizontal padding.
Keep actions accessible when text is enlarged.
Use border-box sizing so declared widths include padding and borders.
The page has a maximum outer width of 50rem, including 1rem side padding.
Page vertical padding scales from 2rem to 3rem with the viewport width.
Allow long email addresses and registration identifiers to wrap.
Event details stack in one column below the `wide` breakpoint (40rem).
From `wide` up, time and location take 60% of the space after the gap,
and participation details take the remaining 40%. Follow the document direction.
Cards use responsive padding between 1rem and 1.5rem.

## Interaction states

Account for loading, refreshing, errors, and retries.
Prevent duplicate form submissions while a request is in progress.
Preserve entered values after a rejected submission.
Explain when displayed data may be stale.
Keep registration confirmation independent of seat count refreshes.

## Content voice

Use short, specific messages in the selected language. English is the default.
Explain what happened and which action is available.
Do not expose internal HTTP codes or exceptions to users.

## Implementation constraints

Build components with Svelte 5 and TypeScript, without a third-party UI kit.
Use Tailwind CSS 4 utilities for simple layouts and spacing.
Map spacing utilities to EventLab tokens in `global.css` with `@theme inline`.
Import utilities only, without Preflight or the default theme, to preserve
existing base styles and browser defaults.
Keep component styles and interaction states in scoped Svelte CSS.

## Open questions

- [ ] Are event photographs needed? Owner: the user.
  Build the composition around text for now.
