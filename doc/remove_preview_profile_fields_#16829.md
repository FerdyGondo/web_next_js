---
name: Remove preview profile fields
overview: "Implement Redmine #16829 item 1 for the Next.js preview page: remove nine performer profile categories from the UI and stop loading/enriching those fields in the performer data pipeline (DAO, model, normalization)."
todos:
  - id: ui-profile-rows
    content: Remove 9 profile rows + Icons/previewTitle dead code in previewContent.tsx; delete Icons.tsx if unused
    status: completed
  - id: dao-columns
    content: Drop height, preview_title, location, talk_situation from PerformerDAO.getPerformer SELECT
    status: completed
  - id: model-enrichment
    content: Remove blood_type/body_style/hobbies enrichment and delete getBloodType/getBodyStyle/getHobbies in performerModel.ts
    status: completed
  - id: normalize-fields
    content: Remove height/play from normalizePerformerInfo and related helpers/imports
    status: completed
  - id: types-cleanup
    content: Update PerformerType to drop removed optional fields
    status: completed
  - id: verify
    content: Run eslint on touched files and spot-check JP/EN preview + API payload
    status: completed
isProject: false
---

# Remove preview profile categories (#16829)

## Redmine context

**[#16829](https://redmine)** — Update Preview Page to match new PF edit profile.

**Item 1 (this task):** Hide these profile fields on PC and Mobile preview:

| Label (JA)                         | Field                                |
| ---------------------------------- | ------------------------------------ |
| 血液型                             | `blood_type`                         |
| 身長                               | `height`                             |
| ボディスタイル                     | `body_style`                         |
| 出演タイプ                         | Icons row (`Icons` / `displayIcons`) |
| 行ってみたい旅行先                 | `location`                           |
| 趣味                               | `hobbies`                            |
| 得意なプレイ                       | `play`                               |
| 自分を１００文字以内で表現すると？ | `preview_title`                      |
| チャームポイント                   | `talk_situation`                     |

**Item 2 (label changes)** — Already implemented in [`previewContent.tsx`](../src/app/[locale]/preview/[performerName]/previewContent.tsx): `place_of_origin` / `what_do_you_do` labels; `country` / `living_area` commented with `#16829`. No further work unless QA finds gaps.

**Out of scope for this request:** Ticket PC-only fields (`horny_level`, `ideal_sex`, `type_of_girl`, 出没時間) — not rendered in this Next.js preview profile today.

```mermaid
flowchart LR
  page["page.tsx SSR"] --> model["PerformerModel.getPerformerInfo"]
  api["/api/performerInfo"] --> model
  model --> dao["PerformerDAO.getPerformer"]
  model --> enrich["Category lookups blood_type body_style hobbies"]
  page --> norm["normalizePerformerInfo"]
  api --> norm
  norm --> ui["previewContent profileRows"]
```

Both preview SSR and [`/api/performerInfo`](../src/app/api/performerInfo/route.ts) share `getPerformerInfo` + `normalizePerformerInfo`, so backend cleanup applies to mobile/webrtc consumers of that API as well.

---

## 1. UI — [`previewContent.tsx`](../src/app/[locale]/preview/[performerName]/previewContent.tsx)

Remove these entries from the `profileRows` array (lines ~419–517):

- `bloodType` / `blood_type`
- `height`
- `bodyStyle` / `body_style`
- `icons` / `<Icons />` row
- `favDestination` / `location`
- `hobbies`
- `play`
- `description` / `previewTitle`
- `talkSituation` / `talk_situation`

Remove dead code tied only to removed rows:

- `import Icons, { displayIcons } from "./components/Icons"`
- `const previewTitle = ...`
- `const isDisplayIcons = displayIcons(...)`

[`Profile.tsx`](../src/app/[locale]/preview/[performerName]/components/Profile.tsx) already skips rows with falsy `value` — no change needed.

**Optional cleanup:** Delete [`Icons.tsx`](../src/app/[locale]/preview/[performerName]/components/Icons.tsx) if it has no remaining imports (only used from `previewContent.tsx` today).

**Keep:** Translation keys in `src/messages/*.json` (unused keys are harmless; avoids unrelated i18n churn).

---

## 2. DAO — [`performerDAO.ts`](../src/app/dao/performerDAO.ts)

Remove columns from `getPerformer` SELECT that only served removed profile rows:

- `p.height`
- `p.preview_title`
- `p.location`
- `p.talk_situation`

Leave `p.categories`, `days_logged_in`, `active_days`, `site_id`, etc. — still used for star rating, schedule, Call2Chat, Tags, and other preview features.

---

## 3. Model — [`performerModel.ts`](../src/app/model/performerModel.ts)

In `getPerformerInfo` enrichment block (~lines 73–78), remove:

```ts
performer["blood_type"] = await this.getBloodType(performer)
performer["body_style"] = await this.getBodyStyle(performer)
performer["hobbies"] = await this.getHobbies(performer)
performer["talk_situation"] = performer["talk_situation"]
performer["location"] = performer["location"]
```

Delete unused private methods (only referenced from this block):

- `getBloodType`
- `getBodyStyle`
- `getHobbies`

This removes extra `CategoryModel` DB lookups per preview load.

---

## 4. Normalization — [`performerInfo.ts`](../src/app/lib/performerInfo.ts)

Remove fields only used for removed profile rows:

- `height: getHeight(performerInfo.height)` from return object
- `play: getPlay(categories)` from return object
- `getHeight` helper
- `getPlay` helper
- `PLAY` import from `@/app/conf/userInfo`

---

## 5. Types — [`performer.ts`](../src/types/performer.ts)

Remove or mark optional (prefer remove if nothing else references):

- `preview_title`, `height`, `blood_type`, `body_style`, `hobbies`, `talk_situation`, `location`, `play`

Keep `ideal_sex` on the type for now (still selected in DAO until separately scoped).

---

## Expected profile rows after change

Remaining rows in order: age, birthday, measurements, bust cup, languages, place of origin, what do you do, optional X follow link, plus schedule block in `Profile.tsx`.

---

## Cache note

`getPerformerInfo` uses Redis (`performerInfo_${performerName}`, 60s TTL). `/api/performerInfo` uses a separate cache key. Stale responses expire quickly; no migration required.

---

## Verification

```bash
npx eslint src/app/[locale]/preview/[performerName]/previewContent.tsx \
  src/app/dao/performerDAO.ts \
  src/app/model/performerModel.ts \
  src/app/lib/performerInfo.ts \
  src/types/performer.ts
```

Manual QA (STG pattern from ticket):

- JP: `/ja/preview/{performerName}`
- EN: `/en/preview/{performerName}`
- Confirm removed labels are gone; `出身地` / `普段何してる` still show
- Optional: `GET /api/performerInfo?performerName=...` — response should not include removed fields after cache expiry
