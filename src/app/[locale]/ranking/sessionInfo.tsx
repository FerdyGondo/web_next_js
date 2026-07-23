import { useTranslations } from "next-intl"
import { dateFormat } from "@/app/util/formatter"
export default function SessionInfo({
  locale,
  rankingPerformer,
}: {
  locale: string
  rankingPerformer: {
    session_type?: number
    thumbnail_message?: string
    date_next_online?: string
    date_next_online2?: string
    date_next_online3?: string
  }
}) {
  const t = useTranslations("Ranking")

  const nextLoingCnt = []
  let { date_next_online, date_next_online2, date_next_online3 } =
    rankingPerformer

  if (date_next_online) {
    date_next_online = dateFormat(locale, date_next_online)
    nextLoingCnt.push(date_next_online)
  }
  if (date_next_online2) {
    date_next_online2 = dateFormat(locale, date_next_online2)
    nextLoingCnt.push(date_next_online2)
  }
  if (date_next_online3) {
    date_next_online3 = dateFormat(locale, date_next_online3)
    nextLoingCnt.push(date_next_online3)
  }

  return !rankingPerformer.session_type && nextLoingCnt.length > 0 ? (
    <>
      <article className="pf-schedule">
        <span>
          {t("NextLogin")}
          {/* Next broadcast */}
        </span>

        <div className={`${"slide-contents slide-item" + nextLoingCnt.length}`}>
          {nextLoingCnt.map((date_next_online, index: number) => (
            <section id={`slide${index + 1}`} key={index}>
              <time dateTime="2024-09-10T06:30">
                {date_next_online}
                {/*  9/10 (金) 21:30 */}
                {/* 9/10 (Fri) 21:30 */}
              </time>
            </section>
          ))}
        </div>
      </article>
    </>
  ) : (
    <p className="pf-message">{rankingPerformer.thumbnail_message}</p>
  )
}
