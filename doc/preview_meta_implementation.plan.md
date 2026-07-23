---
name: Preview meta implementation
overview: Add performer-preview meta (title, description, og/twitter, canonical, alternate, favicon, preload) by introducing a PreviewMeta component based on the vchat_webrtc profile meta.js, and wiring it into the existing Meta router so /preview/[performerName] gets dynamic meta.
todos: []
isProject: false
---

# Implement /preview meta from vchat_webrtc reference

## Reference behavior (from [vchat_webrtc profile meta.js](~/Project/vchat/vchat_webrtc/frontend/src/profile/components/meta.js))

- **Two branches**: whitelabel site vs default (dxlive). Same tags in both, different sources for title/description/URLs/favicon.
- **Tags**: title, viewport, charset, Content-Language, Description, Keywords, format-detection, og:title/description/url/type/image/image:alt, twitter:card/title/description/image, favicon, apple-touch-icon, canonical (non-WL) or alternate links (WL), preload for performer image.
- **Image**: og:image and twitter:image use `live/LinkedImage.jpg`; preload uses `flash/LinkedImage.jpg` (reference: `performerImage(name, 'flash')`).
- **URLs**: Whitelabel uses `https://${whitelabel?.site?.hostname}/${lang}/mobilePreview/${performer_name}`; non-whitelabel uses `https://mobile.dxlive.com/...` for og:url and `https://www|en.dxlive.com/preview/${performer_name}` for canonical. Next.js app uses path `/[locale]/preview/[performerName]`, so we will use `/preview/` (not mobilePreview) and current hostname patterns from [index.tsx](src/app/components/meta/index.tsx) / [home.tsx](src/app/components/meta/home.tsx) (e.g. mobile.dxlive.com, www/en.dxlive.com).

## Implementation

### 1. Add `PreviewMeta` component

- **New file**: [src/app/components/meta/preview.tsx](src/app/components/meta/preview.tsx) (client component, same pattern as [home.tsx](src/app/components/meta/home.tsx)).
- **Props**: `{ locale: string, whitelabel: any, performerName: string }`.
- **Logic**:
  - **Whitelabel branch** (`whitelabel?.site?.whitelabel`): title/description/keywords from `whitelabel?.seo` or fallback to `t('meta.previewTitle', { username })` / `t('meta.previewDescription', { username })` / `t('meta.previewKeywords', { username })`. og:url and alternate: `https://${whitelabel?.site?.hostname}/${locale}/preview/${performerName}`. Favicon: `whitelabel?.images?.app_icon` or `/img/favicon.png`. Alternate links for all [LOCALES](src/app/conf/config.ts) plus x-default.
  - **Default branch**: title/description from props or translations with `username`; keywords from `t('meta.previewKeywords', { username })`. og:url: `https://mobile.dxlive.com/${locale}/preview/${performerName}`. Canonical: `https://${locale === 'ja' ? 'www' : 'en'}.dxlive.com/preview/${performerName}`. Alternate en/ja to mobile.dxlive.com. Favicon: reuse default from existing meta (e.g. `/img/logo.ico` or as in index).
- **Images**: og:image and twitter:image = `${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${performerName}/live/LinkedImage.jpg`. Preload = `${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${performerName}/flash/LinkedImage.jpg`.
- Include all tags from reference: meta (title, Description, Keywords, format-detection, og:_, twitter:_), link (favicon, apple-touch-icon, canonical or alternate, preload). Omit viewport/charset if already set at layout (viewport is in [layout](src/app/[locale]/layout.tsx)).

### 2. Add translation keys for preview

- **Files**: [src/messages/en.json](src/messages/en.json), [src/messages/ja.json](src/messages/ja.json) (and other locales if you want parity).
- **Under `meta**`: add `previewTitle`, `previewDescription`, `previewKeywords`with`{ username }` placeholder (e.g. "Profile – {username} | DXLive", description and keywords suitable for performer preview pages). Used when whitelabel SEO fields are missing or in default branch.

### 3. Wire preview route into `Meta` router

- **File**: [src/app/components/meta/meta.tsx](src/app/components/meta/meta.tsx).
- **Logic**: Use current `usePathname()` (pathname is without locale, e.g. `/preview/PerformerName`). If path matches preview (e.g. path segments `['preview', performerName]`), parse `performerName` and render `<PreviewMeta locale={locale} whitelabel={whitelabel} performerName={performerName} />` inside the same `<head>` branch used for non-root (currently `HomeMeta`). So: when not whitelabel, if path is `/preview/xxx` use PreviewMeta, else HomeMeta; when whitelabel, keep using WhitelabelMeta for non-preview and use PreviewMeta for preview path (reference uses the same whitelabel meta component for preview when whitelabel, so we need to show PreviewMeta for preview even when whitelabel is set).
- **Clarification**: In the reference, when whitelabel is true the entire meta is the "whitelabel preview" variant (title/description from whitelabel?.seo or t with username, hostname-based URLs). So for path = preview we always render PreviewMeta (with locale, whitelabel, performerName); PreviewMeta itself branches on whitelabel?.site?.whitelabel for which copy/URLs to use. When path is not preview, keep current behavior (WhitelabelMeta vs IndexMeta/HomeMeta).
- Remove the existing `console.log` calls in [meta.tsx](src/app/components/meta/meta.tsx) (lines 15–17).

### 4. Edge cases

- **Missing performerName**: If path looks like `/preview` with no segment, do not render PreviewMeta (fall back to HomeMeta or existing behavior).
- **Env**: Use `NEXT_PUBLIC_IMAGE_URL` for image base (already used in [previewContent.tsx](src/app/[locale]/preview/[performerName]/previewContent.tsx)).

## Summary diagram

```mermaid
flowchart LR
  subgraph meta_router [meta.tsx]
    path[usePathname]
    path --> isPreview{path is /preview/xxx?}
    isPreview -->|yes| parse[parse performerName]
    parse --> PreviewMeta[PreviewMeta]
    isPreview -->|no| whitelabel{whitelabel?}
    whitelabel -->|yes| WhitelabelMeta[WhitelabelMeta]
    whitelabel -->|no| homeOrIndex{path === / ?}
    homeOrIndex -->|yes| IndexMeta[IndexMeta]
    homeOrIndex -->|no| HomeMeta[HomeMeta]
  end
  subgraph preview_meta [preview.tsx]
    WL{whitelabel?.site?.whitelabel}
    WL -->|yes| WLTags[SEO + hostname URLs + WL favicon]
    WL -->|no| DefaultTags[SEO + dxlive URLs + default favicon]
    WLTags --> og[og/twitter image live/LinkedImage]
    DefaultTags --> og
    og --> preload[preload flash/LinkedImage]
  end
```

## Files to touch

| Action | File                                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------------------- |
| Create | `src/app/components/meta/preview.tsx`                                                                         |
| Edit   | `src/app/components/meta/meta.tsx` (route branch + remove console.log)                                        |
| Edit   | `src/messages/en.json`, `src/messages/ja.json` (add meta.previewTitle / previewDescription / previewKeywords) |

No changes to layout or preview page.tsx; meta stays driven by the client Meta component and pathname.
