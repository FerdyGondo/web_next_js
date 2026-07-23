"use client"

import { useTranslations } from "next-intl"
import { useEffect } from "react"
import { useSearchParams } from "next/navigation"
import FaqList from "./faqList"
import { FaqType } from "@/types/faq"
import { UserType } from "@/types/user"
import Csbot from "@/app/components/csbot/csbot"

export default function FaqContent({
  faq,
  locale,
  whitelabel,
  loginUser,
  setWlTrackingCookie,
}: {
  faq: FaqType[]
  locale: string
  whitelabel: boolean
  loginUser: UserType
  setWlTrackingCookie: Function
}) {
  const t = useTranslations("Faq")
  const searchParams = useSearchParams()
  const wl_click_id = searchParams?.get("wl_click_id")
  const wl_origin = searchParams?.get("origin")
  const contactURL = whitelabel
    ? locale === "ja"
      ? process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_JA_URL
      : process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_EN_URL
    : locale === "ja"
      ? process.env.NEXT_PUBLIC_D2P_SUPPORT
      : process.env.NEXT_PUBLIC_D2P_SUPPORT_EN

  useEffect(() => {
    if (whitelabel && wl_click_id) {
      setWlTrackingCookie({
        wl_click_id,
        ...(wl_origin && { origin: wl_origin }),
      })
    }

    // Add class when component mounts
    document.body.classList.add("page-doc")

    // Remove class when component unmounts
    return () => {
      document.body.classList.remove("page-doc")
    }
  }, [])

  return (
    <main id="faq-page">
      <div className="notice-sec">
        <div className="container-article">
          {whitelabel || <p className="answer">{t("answer")}</p>}
          <p className="question">{t("question")}</p>
          <p className="problem">{t("problem")}</p>

          <a href={`${contactURL}`} target="_blank" className="btn-link">
            {t("contact_us")}
          </a>
        </div>
      </div>
      <FaqList faqs={faq} />
      {/*  http://redmine.vc/issues/16150 */}
      {/* [DX][PC][MOB]Embed CSBot widget in guest FAQ */}
      {whitelabel || Object.keys(loginUser).length > 0 || (
        <Csbot
          src={
            locale === "ja"
              ? process.env.NEXT_PUBLIC_CSBOT_JA
              : process.env.NEXT_PUBLIC_CSBOT_EN
          }
        />
      )}
    </main>
  )
}
