"use client"
/* eslint-disable @next/next/no-img-element */

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import { Link } from "@/app/lib/navigation"
import { useLoginContext } from "@/app/providers/loginForm"

export default function Suspension({
  whitelabel,
  locale,
}: {
  whitelabel: any
  locale: string
}) {
  const t = useTranslations("suspension")
  const mt = useTranslations("Menu")
  const searchParams = useSearchParams()
  const site_id = searchParams?.get("site_id")

  const { closeLoginForm } = useLoginContext()

  useEffect(() => {
    closeLoginForm(false)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <main>
      <div className="error-box">
        {site_id ? (
          <h1>
            <img src={`/img/vctp_images/${site_id}.jpg`} alt={site_id} />
          </h1>
        ) : null}
        <p>{t("message")}</p>
        <p>{t("inquiry")}</p>
        {site_id ? (
          <a
            href={`${process.env.NEXT_PUBLIC_VCTP_INQUIRY_URL}`}
            target="_blank"
          >
            {t("inquiry_form")}
          </a>
        ) : (
          <a
            href={
              whitelabel
                ? locale === "ja"
                  ? process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_JA_URL
                  : process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_EN_URL
                : `${process.env.NEXT_PUBLIC_D2P_SERVICE_URL}/dxvw_m/inquiry/`
            }
            target="_blank"
          >
            {t("inquiry_form")}
          </a>
        )}
        <a
          className="block p-4 hover:text-blue-500 rounded"
          href={`/${locale}/home`}
        >
          {mt("home")}
        </a>
      </div>
    </main>
  )
}
