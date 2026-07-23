"use client"

import { memo } from "react"

export default memo(function SignUp({
  locale,
  t,
  whitelabel,
  handleReferral,
  onLogin,
}: {
  locale: string
  t: Function
  whitelabel: any
  handleReferral: () => void
  onLogin: () => void
}) {
  return (
    <ul
      className={`sign-up-btn-sec ${
        whitelabel?.branding?.custom_primary_color ? "primary-on" : ""
      }`}
    >
      <li>
        <a
          className="open-modal"
          data-modal="modalJoin"
          onClick={handleReferral} //isGuestReferralCode ? null : openShooter}
        >
          {t("menu.join")}
          <span>{t("menu.clickHere")}</span>
        </a>
      </li>
      <li>
        <a onClick={onLogin}>
          {t("menu.login")}
          {locale === "ja" && <span>{t("menu.loginhere")}</span>}
        </a>
      </li>
    </ul>
  )
})
