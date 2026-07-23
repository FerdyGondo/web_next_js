import { getUser } from "@/app/lib/auth"
import { UserType } from "@/types/user"
import FavoriteContent from "./favoriteContent"
import ContactModel from "@/app/model/contactModel"
import UserModel from "@/app/model/userModel"
import { validateEmail } from "@/app/util/validation"
import { getSiteDetail } from "@/app/lib/whitelabel"
import { addPickupPerformers } from "@/app/lib/pickupPerformerHelper"
import { filterOnline, filterOffline } from "./action"

export default async function Favorite(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params
  const { locale } = params

  const loginUser = (await getUser(true)) as UserType
  const userId = loginUser.user_id as number

  const getUserByID = async () => {
    "use server"
    const user =
      Object.keys(loginUser).length > 0
        ? ((await new UserModel().getUserByID(
            loginUser.user_id as number,
            true,
          )) as UserType)
        : {}
    console.log("user", user)
    return user
  }

  const setEmailAndLoginNotice = async (
    notice_email: string,
    login_notice_flag: boolean,
  ) => {
    "use server"

    const valid_email = await validateEmail(notice_email)
    console.log("page setEmailAndLoginNotice valid_email", valid_email)
    if (valid_email) {
      const res = await new UserModel().setEmailAndLoginNotice(
        userId,
        notice_email,
        login_notice_flag,
      )
      console.log("setEmailAndLoginNotice res", res) //1
      return res
    } else {
      return false
    }
  }

  const setLoginNoticeFlag = async (pf_id: number, flag: boolean) => {
    "use server"

    const res = await new ContactModel().setLoginNoticeFlag(userId, pf_id, flag)
    console.log("setLoginNoticeFlag res", res) //1
    return res
  }

  const removeFavorite = async (pf_id: number) => {
    "use server"

    const res = await new ContactModel().removeFavorite(userId, pf_id)
    console.log("removeFavorite res", res) //1
    return res
  }

  const getFavorite = async () => {
    "use server"

    const favorite = await new ContactModel().getFavorite(loginUser, true)

    const onlinePerf = await filterOnline(favorite)
    const offlinePerf = await filterOffline(favorite)

    return [onlinePerf, offlinePerf]
  }

  const [onlinePerf, offlinePerf] = await getFavorite()

  const handleAddPickupPerformers = async () => {
    "use server"
    return addPickupPerformers(loginUser)
  }

  // https://giganik.atlassian.net/browse/WLSD-87
  // whitelabel site no mail link
  let isWhitelabel = false
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    isWhitelabel = true
  }

  // Redmine #16603: Notification App install CTA — same logic as PwaBanner for site_id
  const pwaURL = process.env.PWA_SETTING_URL as string
  const siteId =
    whitelabel?.site?.d2_site_id ?? (loginUser.site_id as number) ?? 0

  return (
    <FavoriteContent
      locale={locale}
      loginUser={loginUser}
      onlinePerf={onlinePerf}
      offlinePerf={offlinePerf}
      getUserByID={getUserByID}
      getFavorite={getFavorite}
      removeFavorite={removeFavorite}
      setLoginNoticeFlag={setLoginNoticeFlag}
      setEmailAndLoginNotice={setEmailAndLoginNotice}
      addPickupPerformers={handleAddPickupPerformers}
      isWhitelabel={isWhitelabel}
      pwaURL={pwaURL}
      siteId={siteId}
    />
  )
}
