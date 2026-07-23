# SCSS Structure Guide

This document explains how styles are organized in `vchat_web_nextjs` so the team can add, move, and review styles consistently.

## Quick Summary

There are two main styling layers in this repo:

1. Shared global styling loaded for every localized page
2. Route or feature-specific styles imported directly by the page or component that uses them

At a high level:

- Global shared SCSS lives under `src/app/assets/scss/`
- Locale-level app styling lives under `src/app/[locale]/`
- Feature/page styles usually live next to the page or component that owns them
- Static CSS files still exist in some areas, so the styling system is a mix of newer SCSS patterns and older/legacy files

## How Styles Enter the App

The main global style entrypoint is loaded in [src/app/[locale]/layout.tsx](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/layout.tsx):

- `@/app/assets/css/normalize.css`
- `./tailwind.css`
- `@/app/assets/scss/main.scss`
- Font Awesome CSS from `public/`

This means:

- Normalize, Tailwind, Font Awesome, and the shared SCSS bundle are available app-wide for localized routes
- Feature styles are then layered on top by importing their own `.scss` or `.css` files in the relevant page/component

## Main SCSS Folder Structure

Shared SCSS is organized under `src/app/assets/scss/`:

- `abstracts/`
  - reusable tokens and helpers
  - examples: `_color.scss`, `_mixins.scss`, `_shadow.scss`
- `base/`
  - application-wide foundational styling
  - examples: `_globals.scss`, `_elements.scss`
- `components/`
  - shared presentational patterns used across multiple areas
  - examples: `_navigation.scss`, `_form.scss`, `_list.scss`
- `themes/`
  - theme definitions and theme overrides
  - examples: `_theme-navy.scss`, `_theme-light.scss`, `_theme-dark.scss`
- `campaigns/`
  - temporary or campaign-specific styling
  - example: `_winter2025.scss`
- `main.scss`
  - shared SCSS entrypoint that wires the folders together

The current shared import order in [src/app/assets/scss/main.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/main.scss) is:

1. abstracts
2. base
3. shared components
4. themes
5. temporary campaign styles

That order matters because later files can build on variables and rules defined earlier.

## What Goes Where

### `abstracts/`

Use this folder for things that should not create feature-specific UI by themselves:

- color tokens and CSS custom properties
- mixins
- shared animation helpers
- shadow tokens
- layout utility mixins

Examples:

- [src/app/assets/scss/abstracts/\_color.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/abstracts/_color.scss)
  defines many CSS variables under `:root`
- [src/app/assets/scss/abstracts/\_mixins.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/abstracts/_mixins.scss)
  contains reusable mixins for layout, animation, and common UI treatments

Rule of thumb:

- if it can be reused broadly and has no page-specific selector, it probably belongs in `abstracts/`

### `base/`

Use `base/` for app-wide default styling:

- global element resets beyond normalize
- body and typography defaults
- foundational layout behavior
- default element appearance

### `components/`

Use this for shared UI patterns that are reused in multiple places and are not tied to a single page route.

Examples:

- navigation
- forms
- lists
- purchase/exchange related shared sections

If a style is only used in one page or one feature flow, do not promote it here too early.

### `themes/`

Theme SCSS contains theme-specific variable overrides and visual adjustments. The active theme is selected in [src/app/[locale]/layout.tsx](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/layout.tsx) through the `data-theme` attribute on `<html>`.

Use `themes/` when the same UI should render differently depending on brand/theme, not when a page simply needs custom styling.

### `campaigns/`

This is for time-boxed promotional styling. Keep campaign code isolated here so it can be removed later without touching the base system.

## Route and Feature-Level SCSS

Many pages import their own styles directly from the page or feature folder. Examples:

- [src/app/[locale]/home/page.tsx](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/home/page.tsx) imports `home.scss`
- [src/app/[locale]/faq/page.tsx](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/faq/page.tsx) imports `faq.scss`
- [src/app/[locale]/preview/[performerName]/previewContent.tsx](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/previewContent.tsx) imports `preview.scss`

This pattern is appropriate when styles belong to a specific route or user flow.

Use route-level SCSS when:

- the selectors only make sense for one page
- the styles are tightly coupled to one page layout
- the component is not shared outside that route

Examples in this repo:

- `preview.scss`
- `home.scss`
- `join.scss`
- `ranking.scss`
- member-area page styles

## Component-Local Styles

Some components have their own colocated styles:

- [src/app/components/hlsplayer/hlsplayer.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/components/hlsplayer/hlsplayer.scss)
- [src/app/components/csbot/csbot.module.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/components/csbot/csbot.module.scss)
- preview subcomponents like `ChatMessage.scss`

Use colocated component styling when:

- the component is reused but visually self-contained
- keeping the style next to the component improves maintenance
- the style does not need to shape an entire page layout

## SCSS vs CSS vs CSS Modules in This Repo

This repo currently uses a mix of:

- global SCSS
- plain CSS files
- CSS Modules in a few places

Examples:

- `globals.scss`, `home.scss`, `preview.scss` are global SCSS files
- `faq.module.css` and `csbot.module.scss` are module-based
- some preview files still have both `.scss` and `.css` versions nearby

Team guidance:

- Prefer continuing the local convention in the area you are editing
- Do not convert a file type just for consistency unless there is a clear maintenance benefit
- For new route-level work, SCSS is usually the safest fit in this repo
- For isolated reusable components, CSS Modules can be a good choice if that area already uses them

## Current Conventions

### 1. Shared variables first

Prefer CSS custom properties and existing tokens over hardcoding new colors repeatedly.

Before adding new colors or shadows, check:

- [src/app/assets/scss/abstracts/\_color.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/abstracts/_color.scss)
- [src/app/assets/scss/abstracts/\_shadow.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/abstracts/_shadow.scss)

### 2. Use mixins for responsive behavior when the repo already provides them

Many SCSS files use mixins from:

- [src/app/assets/scss/abstracts/\_mixins.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/abstracts/_mixins.scss)
- [src/app/[locale]/\_mixin.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/_mixin.scss)

When editing an existing SCSS file, follow its current import/mixin style instead of introducing a new pattern.

### 3. Keep page selectors scoped by top-level container

A common pattern is a single page root selector, for example:

- `#preview-page`

Inside that root, nested selectors define the page structure. This is a good pattern for route-level SCSS because it reduces accidental cross-page leakage.

### 4. Colocate feature-specific styles

If a style only exists for one feature flow, keep it near that flow instead of adding it to shared global folders.

## Recommended Team Rules

These are practical rules based on the current codebase.

### Add new shared design tokens here

- `src/app/assets/scss/abstracts/`

### Add new app-wide defaults here

- `src/app/assets/scss/base/`

### Add shared reusable UI patterns here

- `src/app/assets/scss/components/`

### Add one-page or one-feature styling here

- next to the page or feature component using it

### Add theme-specific overrides here

- `src/app/assets/scss/themes/`

### Add temporary campaign styling here

- `src/app/assets/scss/campaigns/`

## Suggested Workflow for Style Changes

When adding or changing styles:

1. Identify whether the style is shared, themed, route-level, or component-local
2. Reuse existing variables and mixins first
3. Keep selectors scoped to the feature root when possible
4. Avoid moving code into shared folders unless at least two areas benefit from it
5. Verify the page in the browser because this repo still mixes global styles heavily

## Known Rough Edges

The current styling system works, but the team should be aware of a few things:

- There is a mix of SCSS, plain CSS, and CSS Modules
- Some feature folders contain both `.scss` and `.css` files
- Global styles are still powerful enough to create unintended side effects
- Theme behavior exists, but not every page appears fully abstracted around theme tokens yet
- Temporary campaign styles are loaded through the shared bundle, so they can affect the global cascade

None of these are blockers, but they matter during refactors.

## Recommended Improvements Over Time

These are not required immediately, but they would make the structure easier to maintain:

- document which files are legacy and which are preferred for new work
- reduce duplicated `.css` and `.scss` files in the same feature area
- gradually move repeated hardcoded values into shared tokens
- standardize when to use CSS Modules vs route-level SCSS
- keep campaign styling isolated and removable

## File Reference Map

Useful files to know:

- [src/app/[locale]/layout.tsx](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/layout.tsx)
- [src/app/assets/scss/main.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/main.scss)
- [src/app/assets/scss/abstracts/\_color.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/abstracts/_color.scss)
- [src/app/assets/scss/abstracts/\_mixins.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/abstracts/_mixins.scss)
- [src/app/assets/scss/base/\_globals.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/assets/scss/base/_globals.scss)
- [src/app/[locale]/globals.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/globals.scss)
- [src/app/[locale]/preview/[performerName]/preview.scss](/Users/rmcduffie/Documents/VVV/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/preview.scss)

## Short Version for the Team

If you only remember one thing, use this:

- shared tokens/mixins/themes go in `src/app/assets/scss/`
- page-specific styles stay with the page
- component-specific styles stay with the component
- prefer existing variables and mixins over new one-off values
- be careful with global selector spillover
