---
name: Call2Chat Port
overview: Port the Call2Chat feature from the WebRTC frontend into the Next.js preview page, matching the old behavior, gating, and translations while wiring the new API envs.
todos:
  - id: add-call2chat-api
    content: Create call2chat API helper with envs + timeout
    status: completed
  - id: port-call2chat-component
    content: Implement Call2Chat client component logic/UI
    status: completed
  - id: wire-preview-flow
    content: Fetch viewer info, gate Call2Chat, add trigger
    status: completed
  - id: add-translations-types
    content: Add Preview.call2chat strings and update types
    status: completed
  - id: review-styles
    content: Add/adjust preview.scss for Call2Chat button
    status: completed
isProject: false
---

# Call2Chat implementation plan

## Context

- Source feature: `/Users/hijichi/Project/vchat/vchat_webrtc/frontend/src/profile/call2chat.js` and supporting API `/Users/hijichi/Project/vchat/vchat_webrtc/frontend/src/lib/call2chat.js`.
- Target preview page: `[src/app/[locale]/preview/[performerName]/previewContent.tsx](src/app/[locale]/preview/[performerName]/previewContent.tsx)` and `[src/app/[locale]/preview/[performerName]/components/Call2Chat.tsx](src/app/[locale]/preview/[performerName]/components/Call2Chat.tsx)`.

## Plan

- Add a client-side Call2Chat API helper in `[src/app/lib/call2chat.ts](src/app/lib/call2chat.ts)` mirroring `placeCall/queryCall/cancelCall/timeoutCall/vwrAnswerCall` with `NEXT_PUBLIC_EXTERNAL_API_URL` and timeout handling (match response shape used by the component).
- Replace the stub in `[src/app/[locale]/preview/[performerName]/components/Call2Chat.tsx](src/app/[locale]/preview/[performerName]/components/Call2Chat.tsx)` with the ported logic (state machine, polling, modal behavior, redirect to `NEXT_PUBLIC_CHAT_URL`, and out-of-points handling).
- Wire preview flow in `[src/app/[locale]/preview/[performerName]/previewContent.tsx](src/app/[locale]/preview/[performerName]/previewContent.tsx)`:
  - Fetch viewer info from `/api/viewerInfo` for `viewerName` and `viewerPoints` when `isMember`.
  - Track `call2Chat` state and pass `setCall2Chat` to the preview video area.
  - Render `<Call2Chat />` only when member, performer offline, viewer info is present, not whitelabel, and `performerInfo.call2chat === 1` with `locale === "ja"`.
- Update `[src/app/[locale]/preview/[performerName]/components/PreviewVideo.tsx](src/app/[locale]/preview/[performerName]/components/PreviewVideo.tsx)` to show the Call2Chat trigger button when offline and allowed, matching the old UI intent.
- Add missing translation strings under `Preview.call2chat.*` in all locale files `[src/messages/*.json](src/messages)` using values from the old `lang.js` section.
- Extend types in `[src/types/performer.ts](src/types/performer.ts)` (and any viewer info shape as needed) to include `call2chat` and keep TypeScript strictness aligned.
- If styling gaps appear, add minimal rules to `[src/app/[locale]/preview/[performerName]/preview.scss](src/app/[locale]/preview/[performerName]/preview.scss)` for the Call2Chat button and modal elements (reusing existing `.modal-call` styles already present).

## Notes

- Redirect and purchase links will use `NEXT_PUBLIC_CHAT_URL`, `NEXT_PUBLIC_VIEWER_MOBILE_URL`, and `NEXT_PUBLIC_ENV` to match the old behavior.
- The Call2Chat modal will remain client-only and start polling only after the user triggers the call.
