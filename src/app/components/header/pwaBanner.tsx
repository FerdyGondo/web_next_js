"use client"
/* eslint-disable @next/next/no-img-element */

import { useState, useEffect } from "react"
import { setPWAHideCookie, getPWAHideCookie } from "@/app/lib/util"
import { isPWAInstalled, pwaEncryptId } from "@/app/lib/pwaNotification"
import { UserType } from "@/types/user"
import { useTranslations } from "next-intl"

export default function PwaBanner({
  locale,
  loginUser,
  whitelabel,
  pwaURL,
  setPwaBannerOpen,
}: {
  locale: string
  loginUser: UserType
  whitelabel: any
  pwaURL: string
  setPwaBannerOpen: (open: boolean) => void
}) {
  const t = useTranslations("pwaBanner")
  const [displayPWABanner, setDisplayPWABanner] = useState(false)
  const [encryptedUserId, setEncryptedUserId] = useState("")

  const isDisplayBanner = async () => {
    const pwaCookie = await getPWAHideCookie()

    // if PWA is not installed and pwaHide cookie is not set, display banner
    if (!pwaCookie) {
      const isPWAInstalledFlag = await isPWAInstalled(
        loginUser.master_user_id as number,
      )
      if (!isPWAInstalledFlag) {
        setDisplayPWABanner(true)

        // RM-16767 update hight when pwa notification banner is opne
        setPwaBannerOpen(true)

        // encrypt user id to send to PWA installation
        const encryptedUserId = await pwaEncryptId(
          loginUser.user_id as number,
          whitelabel?.site?.whitelabel
            ? whitelabel.site.d2_site_id
            : (loginUser.site_id as number),
        )
        setEncryptedUserId(encryptedUserId)
      }
    }
  }

  const openPwAInstall = () => {
    window.open(
      `${pwaURL}?u=${encryptedUserId}&lang=${locale === "ja" ? "ja" : "en"}`,
      "_blank",
    )
  }

  const closePWABanner = () => {
    setPWAHideCookie()
    setDisplayPWABanner(false)
    setPwaBannerOpen(false)
  }

  useEffect(() => {
    // check if display banner
    isDisplayBanner()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      {displayPWABanner && (
        <div className="pwa-install-bar">
          <div className="pwa-install-bar-left">
            <img
              src="/img/icon-bell-512.png"
              className="pwa-dx-logo"
              alt="bell-icon"
            ></img>
            <div className="pwa-title-wrap">
              <div className="pwa-title">{t("title")}</div>
              <div className="pwa-subtitle">{t("subtitle")}</div>
            </div>
          </div>
          <div className="pwa-buttons">
            <button className="btn-pwa-install" onClick={openPwAInstall}>
              {t("install")}
              <img
                src="/img/icon-install.svg"
                className="icon-install"
                alt="install-icon"
              ></img>
            </button>
            <button
              className="btn-pwa-close mx-3 text-xl"
              onClick={closePWABanner}
            >
              {t("close")}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
