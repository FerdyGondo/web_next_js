"use client"

import type { useTranslations } from "next-intl"
import { memo } from "react"

export default memo(function Tag({
  interests,
  sexualHabits,
  menTypes,
  t,
}: {
  interests: string[]
  sexualHabits: string[]
  menTypes: string[]
  t: ReturnType<typeof useTranslations>
}) {
  if (
    interests.length === 0 &&
    sexualHabits.length === 0 &&
    menTypes.length === 0
  )
    return null
  return (
    <section className="tag-sec">
      <h2>{t("tags")}</h2>
      <div className="tag-list">
        {interests.length > 0 && (
          <div className="tag-link-sec">
            <h3>{t("interests")}</h3>
            <ul>
              {interests.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
        {sexualHabits.length > 0 && (
          <div className="tag-link-sec">
            <h3>{t("sexualHabits")}</h3>
            <ul>
              {sexualHabits.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
        {menTypes.length > 0 && (
          <div className="tag-link-sec">
            <h3>{t("menTypes")}</h3>
            <ul>
              {menTypes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
})
