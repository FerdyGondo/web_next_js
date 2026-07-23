"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { redirect } from "@/app/lib/navigation"
import { deleteLoginCookie } from "@/app/lib/util"

export default function Logout({
  locale,
  revalidateHome,
}: {
  locale: string
  revalidateHome: Function
}) {
  useEffect(() => {
    const deleteLogoutCookie = async () => {
      await deleteLoginCookie()
      await revalidateHome()
      redirect({ href: `/home`, locale: locale })
      //window.location.href = `/${locale}/home`
    }
    deleteLogoutCookie()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const t = useTranslations("Menu")

  return (
    <main id="home-page">
      <ul id="online-thumbnail-sec" className="online-thumbnail-sec">
        <div className="error-box">{t("logout")}</div>
      </ul>
    </main>
  )
}
