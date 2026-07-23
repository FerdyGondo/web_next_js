# Redmine #16603: Notification App Install CTA on Favorite Page

## Ticket summary

- **Location 1**: Top section of Favorite page — show **icon**, **text** ("通知アプリのインストールはこちらから"), and **button** ("インストール") using the same dynamic install URL as the mobile top banner.
- **Location 2**: Settings modal (opened from gear icon in header) — show **text** and **button** only (no icon) directly below "オンライン通知設定".

## Current behavior

- **Dynamic install URL** is built in [pwaBanner.tsx](src/app/components/header/pwaBanner.tsx): base URL from `process.env.PWA_SETTING_URL`, then `?u=${encryptedUserId}&lang=ja|en`. `encryptedUserId` comes from the server action `pwaEncryptId(user_id, site_id)` in [pwaNotification.ts](src/app/lib/pwaNotification.ts). The banner uses `/img/icon-bell-512.png` and translations from `pwaBanner` (e.g. `install`).
- **Favorite page**: [page.tsx](src/app/[locale]/member/favorite/page.tsx) (server) passes `loginUser`, `locale`, etc. to [favoriteContent.tsx](src/app/[locale]/member/favorite/favoriteContent.tsx) (client). The settings gear (when `DISPLAY_SETTING_ICON` includes path) opens the **OnlineNotification** modal via `notificationContext.toggleOpen()` ([header.tsx](src/app/components/header/header.tsx)).
- **Settings modal** is [onlineNotification.tsx](src/app/[locale]/member/favorite/onlineNotification.tsx): it shows an `h2` with `t("OnlineSetting")` ("オンライン通知設定") and the email form. The CTA must be placed directly below that heading.

## Implementation approach

Reuse the same URL construction as the banner: base URL from env + `pwaEncryptId` (server action) + query. The Favorite page has `loginUser` and can obtain `pwaURL` and `site_id`; the client will call `pwaEncryptId` and build the URL for both CTAs.

---

## 1. Provide install URL data to Favorite

- **Favorite page (server)** [src/app/[locale]/member/favorite/page.tsx](src/app/[locale]/member/favorite/page.tsx):
  - Read `process.env.PWA_SETTING_URL` and pass it as `pwaURL` to `FavoriteContent`.
  - Compute `siteId` as: `whitelabel?.site?.d2_site_id ?? loginUser.site_id` (same logic as PwaBanner when whitelabel). Pass `siteId` to `FavoriteContent` so the client can call `pwaEncryptId(loginUser.user_id, siteId)`.
- **FavoriteContent** [src/app/[locale]/member/favorite/favoriteContent.tsx](src/app/[locale]/member/favorite/favoriteContent.tsx):
  - Accept new props: `pwaURL: string`, `siteId: number`.
  - In `useEffect`, when `loginUser?.user_id` and `pwaURL` and `siteId` are set, call `pwaEncryptId(loginUser.user_id, siteId)` (server action), then set state for the full install URL: `${pwaURL}?u=${encrypted}&lang=${locale === "ja" ? "ja" : "en"}`.
  - Only compute/show the CTA when user is logged in and URL is available (same as banner visibility logic).

---

## 2. Top section CTA (icon + text + button)

- In [favoriteContent.tsx](src/app/[locale]/member/favorite/favoriteContent.tsx), add a block at the **top of the main content**, after the heading `<h1>{t("MyFavorites")}</h1>` and before the empty-state or the Live/Offline lists.
- Content:
  - **Icon**: Use the same asset as the banner: `/img/icon-bell-512.png` (ticket references an attached image; if a different asset is provided later, swap the path).
  - **Text**: Use a new translation key (e.g. `Notification.InstallCtaText` or `Favorite.NotificationAppInstallCta`) with value `"通知アプリのインストールはこちらから"`.
  - **Button**: Label from existing `pwaBanner.install` ("インストール") or a shared key. On click: `window.open(installUrl, "_blank")` (same as [pwaBanner.tsx](src/app/components/header/pwaBanner.tsx) `openPwAInstall`).
- Reuse or mirror the banner's styling (e.g. `.pwa-install-bar` or a small variant in [favorite.scss](src/app/[locale]/member/favorite/favorite.scss)) so the top CTA looks consistent with the rest of the page.

---

## 3. CTA inside the settings modal (text + button, no icon)

- **OnlineNotification** [src/app/[locale]/member/favorite/onlineNotification.tsx](src/app/[locale]/member/favorite/onlineNotification.tsx):
  - Add an optional prop: `installUrl: string | null`.
  - When `installUrl` is set, render the CTA **directly below** the `<h2>{t("OnlineSetting")}</h2>` (below "オンライン通知設定"):
    - Same text: "通知アプリのインストールはこちらから" (reuse the same i18n key as the top section).
    - Button: "インストール"; onClick: `window.open(installUrl, "_blank")`.
  - No icon in this block.
- **FavoriteContent**:
  - When rendering `<OnlineNotification ... />`, pass `installUrl={installUrl}` (the same URL computed for the top CTA).

---

## 4. i18n

- Add one new string for the CTA copy (used in both places):
  - **ja**: `"通知アプリのインストールはこちらから"`.
  - **en**: e.g. `"Install the notification app here"` (or match existing notification copy).
- Place under a key such as `Notification.InstallCtaText` in [ja.json](src/messages/ja.json) and [en.json](src/messages/en.json). Reuse `pwaBanner.install` for the button label, or add a key under `Notification` if you prefer the modal to use the Notification namespace only.

---

## 5. Edge cases

- **Not logged in**: Favorite page may still render for guests; do not show the CTA or compute the URL when `loginUser` is missing or `user_id`/`siteId` is invalid.
- **PWA already installed / banner hidden**: The ticket does not require hiding the Favorite CTAs when the banner is hidden; reusing the same URL is sufficient. If product later wants to hide these when PWA is installed, that can be a follow-up (e.g. call `isPWAInstalled(loginUser.master_user_id)` and conditionally render).
- **Icon asset**: If Redmine attachment differs from `/img/icon-bell-512.png`, replace the image path with the provided asset.

---

## File change summary

| File                                                                                                               | Change                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [src/app/[locale]/member/favorite/page.tsx](src/app/[locale]/member/favorite/page.tsx)                             | Pass `pwaURL` (from env) and `siteId` (whitelabel or loginUser) to FavoriteContent.                                                                                |
| [src/app/[locale]/member/favorite/favoriteContent.tsx](src/app/[locale]/member/favorite/favoriteContent.tsx)       | Accept `pwaURL`, `siteId`; compute install URL via `pwaEncryptId` in useEffect; add top CTA block (icon + text + button); pass `installUrl` to OnlineNotification. |
| [src/app/[locale]/member/favorite/onlineNotification.tsx](src/app/[locale]/member/favorite/onlineNotification.tsx) | Add prop `installUrl`; render text + button CTA below the "オンライン通知設定" h2 when `installUrl` is set.                                                        |
| [src/app/[locale]/member/favorite/favorite.scss](src/app/[locale]/member/favorite/favorite.scss)                   | Styles for the top-section CTA block (optional: reuse banner-like styles).                                                                                         |
| [src/messages/ja.json](src/messages/ja.json)                                                                       | Add `Notification.InstallCtaText` (or chosen key).                                                                                                                 |
| [src/messages/en.json](src/messages/en.json)                                                                       | Add same key with English string.                                                                                                                                  |

---

## Flow (high level)

```mermaid
sequenceDiagram
  participant Page as Favorite page (server)
  participant Content as FavoriteContent
  participant PwaLib as pwaEncryptId (server action)
  participant Modal as OnlineNotification

  Page->>Content: pwaURL, siteId, loginUser
  Content->>PwaLib: pwaEncryptId(user_id, siteId)
  PwaLib-->>Content: encryptedUserId
  Content->>Content: build installUrl
  Content->>Content: render top CTA (icon+text+button)
  Content->>Modal: installUrl
  Modal->>Modal: render CTA below h2 (text+button)
```

No new API routes or env vars are required; the existing server action and `PWA_SETTING_URL` are reused.
