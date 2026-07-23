import Ranking from "./ranking"
import { getUser } from "@/app/lib/auth"
import { UserType } from "@/types/user"
import RankingModel from "@/app/model/rankingModel"
import {
  SESSION_DAILY,
  SESSION_DAILY_NEWBIE,
  SESSION_DAILY_TOY,
  SESSION_DAILY_VIP,
  SESSION_DAILY_TOTOAL_POINT,
  SESSION_DAILY_DAYTIME,
  RANKING_LIMIT,
} from "@/app/conf/ranking"
import { setWlTrackingCookie } from "@/app/lib/util"
import { getSiteDetail } from "@/app/lib/whitelabel"
import "./ranking.scss"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params
  const { locale } = params

  const loginUser = (await getUser()) as UserType
  const whitelabel = await getSiteDetail()

  const searchPerformerRanking = async (
    type: string = "daily",
    online: boolean = true,
  ) => {
    "use server"
    const rankingModel = new RankingModel()
    let performerRanking
    let week: string = "this_week"
    let limit: number = RANKING_LIMIT
    let ranking_type: number = SESSION_DAILY
    let onlineOnly: boolean = false
    let nl: boolean = false
    let online_schedule_array: boolean = false

    if (type === "daily" || type === "Ondaily") {
      ranking_type = SESSION_DAILY
    } else if (type === "Tdaily" || type === "OnTdaily") {
      ranking_type = SESSION_DAILY_TOY
    } else if (type === "Ndaily" || type === "OnNdaily") {
      ranking_type = SESSION_DAILY_NEWBIE
    } else if (type === "Vdaily" || type === "OnVdaily") {
      ranking_type = SESSION_DAILY_VIP
    } else if (type === "Daytimedaily" || type === "OnDaytimedaily") {
      ranking_type = SESSION_DAILY_DAYTIME
    } else if (type === "Totaldaily" || type === "OnTotaldaily") {
      ranking_type = SESSION_DAILY_TOTOAL_POINT
    }

    if (online) {
      console.log("== Online Ranking ==", ranking_type)
      performerRanking = await rankingModel.getOnlineRanking(
        week,
        limit,
        ranking_type,
      )
    } else {
      console.log("=== Ranking ==", ranking_type)
      performerRanking = await rankingModel.getRanking(
        week,
        limit,
        ranking_type,
        onlineOnly,
        nl,
        online_schedule_array,
      )
    }
    return performerRanking
  }

  return (
    <Ranking
      locale={locale}
      searchPerformerRanking={searchPerformerRanking}
      whitelabel={whitelabel?.site?.whitelabel}
      setWlTrackingCookie={setWlTrackingCookie}
    />
  )
}
