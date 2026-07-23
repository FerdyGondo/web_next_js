import { getUser } from "@/app/lib/auth"
import { logger } from "@/app/lib/logger"
import Report from "./report"
import SessionModel from "@/app/model/sessionModel"
import { SessionHistoryType } from "@/types/session"
import { UserType } from "@/types/user"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  logger.info("report->page")

  const loginUser = (await getUser(true)) as UserType

  const getSessionHistory = async (page: number) => {
    "use server"

    const sessionHistory = (await new SessionModel().getSessionHistory(
      loginUser?.user_id as number,
      "date",
      page,
    )) as [SessionHistoryType[], any]

    return sessionHistory
  }

  const initialPage = 1
  const [sessionHistory, total] = await getSessionHistory(initialPage)

  return Object.keys(loginUser).length === 0 ? null : (
    <Report
      locale={locale}
      sessionHistory={sessionHistory as SessionHistoryType[]}
      total={total}
      page={initialPage}
      getSessionHistory={getSessionHistory}
    />
  )
}
