/* eslint-disable @next/next/no-img-element */
"use client"

import { useTranslations } from "next-intl"
import "@/app/assets/scss/components/_cover-page.scss"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect } from "react"

export default function Index({
  locale,
  whitelabel,
  setWlTrackingCookie,
}: {
  locale: string
  whitelabel: any
  setWlTrackingCookie: Function
}) {
  const t = useTranslations("Index")
  const searchParams = useSearchParams()
  const wl_click_id = searchParams?.get("wl_click_id")
  const wl_origin = searchParams?.get("origin")

  useEffect(() => {
    if (whitelabel?.site?.whitelabel && wl_click_id) {
      setWlTrackingCookie({
        wl_click_id,
        ...(wl_origin && { origin: wl_origin }),
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <main id="cover-page" className="cover-page-wl">
        <div className="cont-sec">
          <div className="cont-sec-inner">
            <header>
              <div className="logo-and-title">
                {whitelabel?.images?.header_image && (
                  <img
                    src={whitelabel?.images?.header_image}
                    alt={whitelabel?.site?.name}
                  />
                )}
                <h1>{whitelabel?.site?.name}</h1>

                <h3>Best Asian Cam Site</h3>
              </div>
            </header>
            <div className="enter-sec">
              <a href={`/${locale}/home`} className="en-btn">
                {t("enter")}
              </a>
              <a
                href="http://www.google.com/"
                id="door_exit"
                className="cancel-btn"
              >
                {t("exit")}
              </a>
            </div>
            <div id="age-verify-sec" className="age-verify-sec">
              <h2>{t("warningTitle")}</h2>
              <div className="warning-subtitle">{t("warningSubtitle")}</div>
              <div className="warning-box">
                <p>{t("warningMessage")}</p>
                <p>{t("warningMessage2")}</p>
                <p>{t("warningMessage3")}</p>
                <p>{t("warningMessage4")}</p>
                <p>{t("warningMessage5")}</p>
                <p>{t("warningMessage6")}</p>
                <p>{t("warningMessage7")}</p>
                <p>{t("warningMessage8")}</p>
              </div>

              <h2>{t("noteTitle")}</h2>
              <div className="warning-box">
                <p>{t("noteMessage1")}</p>
                <p>{t("noteMessage2")}</p>
                <p>{t("noteMessage3")}</p>
              </div>
              <p>
                {t("parentsTitle")}: {t("parentsMessage")}{" "}
                <a href="/parentalGuide" target="_blank">
                  {t("parentsLinkText")}
                </a>{" "}
                {t("parentsMessage1")}
              </p>
              <p>
                {t("parentsMessage2")}
                <br />
                {t("parentsMessage3")}:{" "}
                <a href="/parentalGuide" target="_blank">
                  {t("parentsLinkText")}
                </a>{" "}
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer>
        <Link href={`/cert`} className="link link-hover">
          18 U.S.C. 2257 Record-Keeping Requirements Compliance Statement
        </Link>{" "}
        |
        <a
          href={`/dti-website-2021-human-trafficking-policies.pdf`}
          className="link link-hover"
          target="_blank"
        >
          Human Rights Policies
        </a>{" "}
        |
        <a
          href={
            "https://privacy.dtiservices.com/privacy-policy#california-privacy-notice"
          }
          className="link link-hover"
          target="_blank"
          rel="noreferrer noopener"
        >
          California Privacy Notice
        </a>
        <p>Copyright © 2002 {whitelabel?.site?.name} ALL RIGHTS RESERVED.</p>
      </footer>
    </>
  )
}
