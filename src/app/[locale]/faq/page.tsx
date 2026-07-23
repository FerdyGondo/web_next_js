import "./faq.scss"
import { cache } from "react"
import { getUser } from "@/app/lib/auth"
import { UserType } from "@/types/user"
import FaqModel from "../../model/faqModel"
import FaqContent from "./faqContent"
import { FaqType } from "@/types/faq"
import { getSiteDetail } from "@/app/lib/whitelabel"
import { JA } from "./wlFaqJA"
import { EN } from "./wlFaqEN"
import { ES } from "./wlFaqES"
import { KO } from "./wlFaqKO"
import { ZH_HANT } from "./wlFaqZH-HANT"
import { ZH_HANS } from "./wlFaqZH-HANS"
import { setWlTrackingCookie } from "@/app/lib/util"

export const revalidate = 3600

const getData = cache(async (locale: string) => {
  return await new FaqModel().getFaq(locale === "ja" ? "MOBILE" : "DX_EN")
})

export default async function Faq(props: {
  params: Promise<{ locale: string }>
}) {
  const loginUser = (await getUser()) as UserType

  const params = await props.params
  const { locale } = params

  let faq = (await getData(locale)) as FaqType[]

  // get whitelabel config via api
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    faq =
      locale === "ja"
        ? JA(whitelabel?.site?.name)
        : locale === "en"
          ? EN(whitelabel?.site?.name)
          : locale === "es"
            ? ES(whitelabel?.site?.name)
            : locale === "ko"
              ? KO(whitelabel?.site?.name)
              : locale === "zh-hant"
                ? ZH_HANT(whitelabel?.site?.name)
                : ZH_HANS(whitelabel?.site?.name)
  }

  return (
    <FaqContent
      faq={faq}
      locale={locale}
      whitelabel={whitelabel?.site?.whitelabel}
      loginUser={loginUser}
      setWlTrackingCookie={setWlTrackingCookie}
    />
  )
}
