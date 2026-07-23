"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { useLoginContext } from "@/app/providers/loginForm"
import { Useragent } from "@/app/lib/useragent"
import { getFreeJoinFormUrl } from "@/app/util/purchase"
import { useIsInAppBrowser } from "@/app/util/inAppBrowser"
import "@/app/assets/scss/components/_freejoin.scss"

export default function FreeJoinContent({
  locale,
  whitelabel,
}: {
  locale: string
  whitelabel: any
}) {
  const t = useTranslations("Login")
  const { openLoginForm } = useLoginContext()
  const isInAppBrowser = useIsInAppBrowser()
  const isMobile = Useragent.isMobile

  // http://redmine.vc/issues/16586
  // X or Line browser doesn't support window.open
  const [freeJoinUrl, setFreeJoinUrl] = useState<string>("")
  useEffect(() => {
    const fetchFreeJoinUrl = async () => {
      const url = await getFreeJoinFormUrl(locale)
      setFreeJoinUrl(url)
    }
    fetchFreeJoinUrl()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openInSameWindow = isInAppBrowser || isMobile

  return (
    <div className="modal-content">
      <div className="modal-content-container">
        <h2 className="animate-glow glow-text">{t("FreeJoin.freeJoin")}</h2>
        <div className="comment">
          <p>{t("FreeJoin.description")}</p>
          <ul>
            <li>{t("FreeJoin.privilege1")}</li>
            <li>{t("FreeJoin.privilege2")}</li>
            <li>{t("FreeJoin.privilege3")}</li>
            <li>{t("FreeJoin.privilege4")}</li>
          </ul>
        </div>

        <a
          href={freeJoinUrl || ""}
          className="btn-action btn-freejoin-animate"
          target={openInSameWindow ? "_self" : "_blank"}
          rel={openInSameWindow ? undefined : "noopener noreferrer"}
        >
          {t("FreeJoin.register")}
        </a>
        <div className="modal-footer">
          <a className="link-text" onClick={() => openLoginForm(true)}>
            {t("signIn")}
          </a>
        </div>
      </div>
    </div>
  )
}
