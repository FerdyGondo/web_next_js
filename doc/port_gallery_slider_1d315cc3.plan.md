---
name: Port Gallery Slider
overview: Port the old React gallery/zoom slider into the Next.js preview page using react-slick and react-quick-pinch-zoom, plus matching styles and translations.
todos:
  - id: deps-gallery
    content: Add react-slick, react-quick-pinch-zoom, typings
    status: completed
  - id: pinchzoom-component
    content: Add PinchZoom client component
    status: completed
    dependencies:
      - deps-gallery
  - id: gallery-rewrite
    content: Rewrite Gallery.tsx with sliders + overlay
    status: completed
    dependencies:
      - pinchzoom-component
  - id: gallery-styles
    content: Add Gallery.css with slick + fullscreen styles
    status: completed
    dependencies:
      - gallery-rewrite
  - id: preview-i18n
    content: Add Preview.of key to locale JSONs
    status: completed
---

# Port Gallery Slider

## Scope

- Rebuild the preview gallery component to match the legacy `gallery.js` behavior (slider grid, fullscreen overlay, pinch-zoom).
- Add required client-only dependencies and styling assets.

## Files to Update

- `[src/app/[locale]/preview/[performerName]/components/Gallery.tsx](/Users/hijichi/Project/vchat/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/components/Gallery.tsx)`
- `[src/app/[locale]/preview/[performerName]/components/PinchZoom.tsx](/Users/hijichi/Project/vchat/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/components/PinchZoom.tsx)` (new)
- `[src/app/[locale]/preview/[performerName]/components/Gallery.css](/Users/hijichi/Project/vchat/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/components/Gallery.css)` (new)
- [`package.json`](/Users/hijichi/Project/vchat/vchat_web_nextjs/package.json)
- [`src/messages/en.json`](/Users/hijichi/Project/vchat/vchat_web_nextjs/src/messages/en.json) and other locale files

## Implementation Steps

1. **Dependencies**: add `react-slick`, `react-quick-pinch-zoom`, and TypeScript typings (`@types/react-slick`); add a module declaration for `react-quick-pinch-zoom` if it lacks types.
2. **Pinch zoom component**: port `pinchzoom.js` into a new client component `PinchZoom.tsx` with the same behavior (scale state, touchmove stop when zoomed).
3. **Gallery component**: convert `Gallery.tsx` to a client component using `react-slick`, reproduce the slider grid and fullscreen overlay, set/clear `overlay-visible` on `document.body`, and build image URLs for `flash` vs `original` while honoring `image_url` when present.
4. **Styles**: create `Gallery.css` and port the legacy `slick.css` + gallery fullscreen styles; import this file from `Gallery.tsx`.
5. **Translations**: add `Preview.of` to all locale JSONs so the fullscreen title can render `X of Y`.

## Implementation Todos

- **deps-gallery**: add slider/zoom dependencies and typings
- **pinchzoom-component**: add `PinchZoom.tsx` client component
- **gallery-rewrite**: rewrite `Gallery.tsx` to match legacy behavior
- **gallery-styles**: add and import `Gallery.css` with legacy styles
- **preview-i18n**: add `Preview.of` key across locales
