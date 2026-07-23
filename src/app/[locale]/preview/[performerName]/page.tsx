import { redirect } from "@/app/lib/navigation"
import { getUser } from "@/app/lib/auth"
import ActiveSessionModel from "@/app/model/activeSessionModel"
import PerformerModel from "@/app/model/performerModel"
import { normalizePerformerInfo } from "@/app/lib/performerInfo"
import { getSiteDetail } from "@/app/lib/whitelabel"
import PreviewContent from "./previewContent"
import type { UserType } from "@/types/user"
import type { PerformerType } from "@/types/performer"
import UserModel from "@/app/model/userModel"
import FavCountModel from "@/app/model/favCountModel"
import { CATEGORY_ID } from "@/app/conf/config"
import FanblebeeModel, {
  type GetUserDataResult,
} from "@/app/model/fanblebeeModel"
import { getRTCFreeServers, getRTCPerformerSocketID } from "@/app/lib/rtcRedis"
import ContactModel from "@/app/model/contactModel"
import { setWlTrackingCookie } from "@/app/lib/util"

export default async function Page(props: {
  params: Promise<{ locale: string; performerName: string }>
}) {
  const params = await props.params
  const { locale, performerName } = params

  if (!performerName) {
    redirect({ href: "/home", locale })
  }

  const loginUser = (await getUser()) as UserType
  const isMember = Boolean(loginUser?.user_id)

  // only for call2chat
  let user_name = ""
  let points = 0
  if (isMember) {
    user_name = loginUser?.user_name as string
    points = await new UserModel().getUserPoints(
      loginUser?.master_user_id as number,
    )
  }

  // get performer info
  const performerInfoRaw = await new PerformerModel().getPerformerInfo(
    performerName,
    loginUser.user_id,
  )
  const performerInfo = normalizePerformerInfo(
    performerInfoRaw || ({} as PerformerType),
  ) as PerformerType

  if (!performerInfo || Object.keys(performerInfo).length === 0) {
    redirect({ href: "/home", locale })
  }

  const canonicalPerformerName = performerInfo.user_name || performerName
  if (canonicalPerformerName !== performerName) {
    redirect({ href: `/preview/${canonicalPerformerName}`, locale })
  }

  // check if performer has category HIDE_PF_GUEST category_id=9929
  if (
    !isMember &&
    performerInfo?.categories?.includes(CATEGORY_ID.HIDE_PF_GUEST)
  ) {
    redirect({ href: "/home", locale })
  }

  // get performer online status
  const activeSessionModel = new ActiveSessionModel()
  const performerOnlineStatus =
    await activeSessionModel.getPerformerOnlineStatushByName(
      canonicalPerformerName,
    )

  // check if performer has no advertisement flag category_id=9907
  let NO_FREECHAT_PREVIEW = false
  if (performerInfo?.categories?.includes(CATEGORY_ID.NO_ADVERTISEMENT)) {
    NO_FREECHAT_PREVIEW = true
  }

  // check if performer has fanblebee account flag category_id=9942
  // RM13329 Spec change for Fanblebee banner/link in DX
  let fanblebeeInfo: (GetUserDataResult & { is_subscribed?: boolean }) | null =
    null
  if (performerInfo?.categories?.includes(CATEGORY_ID.FANBLEBEE_ACCOUNT)) {
    const fanblebeeModel = new FanblebeeModel()
    const fanblebeeData = await fanblebeeModel.getUserData({
      user_id: performerInfo.user_id,
      active_creator: true,
    })
    console.log("=== fanblebeeData ===")
    console.log(fanblebeeData)
    if (fanblebeeData) {
      let is_subscribed = false
      if (
        isMember &&
        loginUser?.user_id != null &&
        fanblebeeData.has_subscription === 1
      ) {
        is_subscribed = await fanblebeeModel.isSubscribed({
          user_id: loginUser.user_id,
          target_user_id: performerInfo.user_id,
          status: 1,
        })
      }
      fanblebeeInfo = { ...fanblebeeData, is_subscribed }
    }
  }

  // get free servers and performer socket ID when performer is standby
  let freeServers = []
  let performerSocketID = ""
  if (
    performerOnlineStatus?.performer?.channel_id &&
    performerOnlineStatus?.performer?.session_type === 110
  ) {
    freeServers = await getRTCFreeServers(
      performerOnlineStatus?.performer?.channel_id as string,
    )
    performerSocketID = await getRTCPerformerSocketID(
      performerOnlineStatus?.performer?.channel_id as string,
    )
  }

  let totalContactID = 0
  if (performerInfo && performerInfo.user_id) {
    totalContactID = await new ContactModel().getTotalContactID(
      performerInfo.user_id,
    )
    console.log("totalContactID")
    console.log(totalContactID)
  }

  // next and previous button on preview player
  const randomPreview = await new FavCountModel().getActiveSessionFavList3Days({
    isMember: isMember,
  })
  console.log("randomPreview")
  console.log(randomPreview)

  // get whitelabel
  const whitelabel = await getSiteDetail()

  return (
    <PreviewContent
      locale={locale}
      loginUser={loginUser}
      performerName={canonicalPerformerName}
      performerInfo={performerInfo}
      isMember={isMember}
      user_name={user_name}
      points={points}
      performerOnlineStatus={performerOnlineStatus}
      randomPreview={randomPreview}
      NO_FREECHAT_PREVIEW={NO_FREECHAT_PREVIEW}
      fanblebeeInfo={fanblebeeInfo}
      totalContactID={totalContactID}
      freeServers={freeServers}
      performerSocketID={performerSocketID}
      whitelabel={whitelabel}
      setWlTrackingCookie={setWlTrackingCookie}
    />
  )
}
