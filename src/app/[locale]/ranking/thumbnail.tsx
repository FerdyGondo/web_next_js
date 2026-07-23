/* eslint-disable @next/next/no-img-element */

import { useTranslations } from "next-intl"
import { PerformerRankingType } from "@/types/performer"
import SessionTypeLabel from "../home/sessionTypeLabel"
import SessionInfo from "./sessionInfo"
import { FREE_SESSION } from "@/app/conf/sessionType"

export default function Thumbnail({
  locale,
  rankingPerformers,
}: {
  locale: string
  rankingPerformers: PerformerRankingType[]
}) {
  const t = useTranslations("thumbnail")

  return (
    <>
      {rankingPerformers.length > 0 &&
        rankingPerformers.map((rankingPerformer, index: number) => {
          return (
            <li key={index} className="card">
              <a
                href={`/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${rankingPerformer.user_name}`}
              >
                <div className="grid-item thumb-sec">
                  <img
                    alt={rankingPerformer.user_name}
                    src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${rankingPerformer.user_name}/flash/LinkedImage.jpg`}
                    loading="lazy"
                  />
                  <SessionTypeLabel
                    onlinePerformer={rankingPerformer}
                    locale={locale}
                  />
                </div>

                <div className="grid-item pf-info-sec">
                  <strong>
                    {rankingPerformer.user_name}
                    {rankingPerformer.session_type === 125 ? (
                      <span className="two-shot-duration">
                        {rankingPerformer.two_shot_minutes}
                        <span className="time">
                          {t("min")}
                          {/* min */}
                        </span>
                      </span>
                    ) : rankingPerformer?.freechat_mode === 1 &&
                      rankingPerformer?.free_viewer_count ? (
                      <span className="icon-vw">
                        <i className="fa-sharp fa-solid fa-eye"></i>
                        {rankingPerformer.free_viewer_count}
                      </span>
                    ) : rankingPerformer?.freechat_mode === 0 &&
                      Number(rankingPerformer?.num_viewers) > 0 ? (
                      <span className="icon-vw">
                        <i className="fa-solid fa-user"></i>
                        {rankingPerformer.num_viewers}
                      </span>
                    ) : null}
                  </strong>
                  <SessionInfo
                    locale={locale}
                    rankingPerformer={rankingPerformer}
                  />
                </div>
              </a>
            </li>
          )
        })}
    </>
  )
}
