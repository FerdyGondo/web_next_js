---
name: Fix /member/hogehoge 404
overview: The 404 on `/member/hogehoge` is caused by the request sometimes reaching the App Router without the next-intl rewrite. The app then treats "member" as the `[locale]` segment, which fails locale validation and triggers `notFound()`. The fix is to ensure the middleware always rewrites unprefixed paths and that the route is correctly recognized.
todos: []
isProject: false
---

# Fix /member/hogehoge 404

## Root cause

- App structure: the page lives at `[src/app/[locale]/member/hogehoge/page.tsx](src/app/[locale]/member/hogehoge/page.tsx)`, so the route is `**[locale]/member/hogehoge**` (e.g. `/en/member/hogehoge`).
- With `localePrefix: "as-needed"` and `defaultLocale: "en"`, the URL `/member/hogehoge` has no locale; next-intl middleware is supposed to **rewrite** it to `/en/member/hogehoge` so that `[locale] = "en"`.
- If the request reaches the App Router **without** that rewrite, the path is still `/member/hogehoge`, so the first segment is `**"member"**` and Next.js sets `**[locale] = "member"**`.
- In `[src/app/[locale]/layout.tsx](src/app/[locale]/layout.tsx)` (lines 46–48), `hasLocale(routing.locales, locale)` is false for `"member"`, so the layout calls `**notFound()**` and the user sees **404**.

So the 404 happens when the request is **not rewritten** and the layout receives an invalid locale.

```mermaid
flowchart LR
  subgraph ok [Working case]
    A1["GET /member/hogehoge"] --> M1[Middleware rewrites]
    M1 --> B1["Internal: /en/member/hogehoge"]
    B1 --> C1["[locale]=en, page renders"]
  end
  subgraph fail [404 case]
    A2["GET /member/hogehoge"] --> M2[No rewrite]
    M2 --> B2["Path stays /member/hogehoge"]
    B2 --> C2["[locale]=member"]
    C2 --> D2["hasLocale(member)=false"]
    D2 --> E2["notFound() -> 404"]
  end
```

## Why the rewrite might not happen

- **Middleware not applied**: The [matcher](src/middleware.ts) should match `/member/hogehoge`; worth confirming no edge case (e.g. RSC requests, prefetch) is excluded.
- **Middleware return value**: In [src/middleware.ts](src/middleware.ts), `handleI18nRouting(request)` is used and then headers are set on the result. If that result were ever undefined or a non-response (e.g. in an error path), the rewrite would not be returned.
- **Async behavior**: The next-intl middleware type is sync `(request) => NextResponse`, but ensuring the middleware is `async` and that any future async usage is awaited avoids subtle bugs.

## Recommended fix

1. **Ensure the middleware always returns the i18n response**

- In [src/middleware.ts](src/middleware.ts): After `const response = handleI18nRouting(request)`, guard so that you only mutate and return a valid `NextResponse`. If `response` is missing, return `NextResponse.next()` only as a fallback (and optionally log) so the app still receives the request instead of failing in an undefined way.
- Keep setting your custom headers (`x-url`, `x-pathname`, `viewport`) on the response that is actually returned (the rewrite or redirect from next-intl).

1. **Ensure the i18n handler is invoked for this path**

- Confirm the middleware `config.matcher` in [src/middleware.ts](src/middleware.ts) includes `/member/hogehoge` and any variant (e.g. with query string). The current matcher `["/((?!api|_next|dao|model|providers|lib|.*\\..*).*)"]` should already match; no change needed unless you find requests that skip the middleware.

1. **Optional: make middleware async and await any i18n helper**

- If your next-intl version or a wrapper ever returns a Promise, use `const response = await handleI18nRouting(request)` and make the default export `async`. The current type is sync; this is a defensive improvement.

1. **Optional: align with existing "en 404" fix**

- The project already has a shared routing config ([src/app/conf/routing.ts](src/app/conf/routing.ts)) and [navigation](src/app/lib/navigation.ts) uses it, as in [plans/fix_en_locale_404_after_login.md](plans/fix_en_locale_404_after_login.md). No routing change is required for hogehoge; just ensure the same middleware that handles `/home` correctly is the one that handles `/member/hogehoge` (rewrite for unprefixed default locale).

## Files to change

| File                                   | Change                                                                                                                                                                                                                     |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [src/middleware.ts](src/middleware.ts) | After calling `handleI18nRouting(request)`, validate that the response is a valid `NextResponse` before setting headers and returning; optionally make the handler `async` and `await` the i18n result if the type allows. |

## Verification

- Open `/member/hogehoge` (default locale, no prefix): page should render without 404.
- Open `/en/member/hogehoge`: should redirect to `/member/hogehoge` (or stay on a valid URL) and then show the same page.
- Confirm in Network tab that the document request for `/member/hogehoge` returns 200 and that the response is the rewritten page, not a 404.

## Optional cleanup

- In [src/app/[locale]/member/hogehoge/page.tsx](src/app/[locale]/member/hogehoge/page.tsx), the heading text is "Hoghoge"; consider renaming to "Hogehoge" if that was intended.
- For consistency with other locale-aware pages, you can call `setRequestLocale(locale)` in the hogehoge page when using static generation (optional).
