"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import "@/app/assets/scss/components/_purchase.scss"
import { Link, animateScroll as scroll } from "react-scroll"
import { getD2PshooterUrl } from "@/app/util/purchase"
import { JoinGoodsType } from "@/types/purchase"
import { useSearchParams } from "next/navigation"

export default function Join({
  locale,
  PURCHASE_LIST,
  whitelabel,
  setWlTrackingCookie,
}: {
  locale: string
  PURCHASE_LIST: JoinGoodsType[]
  whitelabel: boolean
  setWlTrackingCookie: Function
}) {
  const t = useTranslations("Join")
  const searchParams = useSearchParams()
  const wl_click_id = searchParams?.get("wl_click_id")
  const wl_origin = searchParams?.get("origin")
  const [visible, setVisible] = useState<boolean>(true)

  // http://redmine.vc/issues/16586
  // X or Line browser doesn't support window.open
  const [urlsByPackageId, setUrlsByPackageId] = useState<
    Record<number, string>
  >({})

  useEffect(() => {
    if (whitelabel && wl_click_id) {
      setWlTrackingCookie({
        wl_click_id,
        ...(wl_origin && { origin: wl_origin }),
      })
    }

    let cancelled = false
    const fetchAll = async () => {
      const results = await Promise.all(
        PURCHASE_LIST.map((pkg) =>
          getD2PshooterUrl(pkg.package_id, locale).then((url) => ({
            package_id: pkg.package_id,
            url,
          })),
        ),
      )
      if (cancelled) return
      setUrlsByPackageId(
        results.reduce<Record<number, string>>((acc, { package_id, url }) => {
          acc[package_id] = url
          return acc
        }, {}),
      )
    }
    fetchAll()
    return () => {
      cancelled = true
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <main id="purchase-page">
      <Link
        onSetInactive={() => setVisible(true)}
        activeClass="active"
        className="show"
        to="show"
        spy={true}
        smooth={true}
        duration={500}
      >
        <div className="notice-sec">
          <div className="container-pkg">
            <header>
              <h2 className="h2-emphasis">
                <span>【{t("myPurchase")}】</span>
                <span>{t("firstBonus")}</span>
              </h2>
            </header>
            <p>{t("purchaseBonus")}</p>
            {/* <p>{t("freeReg")}</p> */}
          </div>
        </div>
      </Link>

      {/* {locale === "ja" ? ( */}
      <div className="card-sec-pkg container-pkg">
        {PURCHASE_LIST.map((packages, index) => {
          const url = urlsByPackageId[packages.package_id]
          const purchaseLink = url ? (
            <a
              className="btn-action"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("purchase")}
            </a>
          ) : (
            <span className="btn-action">{t("purchase")}</span>
          )

          return index === 2 ? (
            <div className="card" key={index}>
              <div className="card-body">
                <Link
                  onSetActive={() => setVisible(false)}
                  activeClass="active"
                  className="hide"
                  to="hide"
                  spy={true}
                  smooth={true}
                  duration={500}
                >
                  <h2 className="card-title">
                    {Number(packages.points).toFixed(0) +
                      t("point") +
                      "($" +
                      Number(packages.price).toFixed(0) +
                      ")"}
                  </h2>
                </Link>
                <div className="bonus-pt-container">
                  <span className="bonus-pt-sec">
                    <span className="bonus-pt">
                      {Number(packages.bonus).toFixed(0)}
                      <span className="bonus-pt-unit">{t("pointBonus")}</span>
                    </span>
                  </span>
                </div>
                <div className="card-actions">{purchaseLink}</div>
              </div>
            </div>
          ) : (
            <div className="card glass" key={index}>
              <div className="card-body">
                <h2 className="card-title">
                  {Number(packages.points).toFixed(0) +
                    t("point") +
                    "($" +
                    Number(packages.price).toFixed(0) +
                    ")"}
                </h2>
                <div className="bonus-pt-container">
                  <span className="bonus-pt-sec">
                    <span className="bonus-pt">
                      {Number(packages.bonus).toFixed(0)}
                      <span className="bonus-pt-unit">{t("pointBonus")}</span>
                    </span>
                  </span>
                </div>
                <div className="card-actions">{purchaseLink}</div>
              </div>
            </div>
          )
        })}

        {locale === "en" && (
          <p className="epoch-sec">
            Please visit our authorized sales agent
            <a href="https://www.epoch.com" target="_blank" className="mx-1">
              www.epoch.com
            </a>
          </p>
        )}
      </div>

      {/* Swipe Down Icon */}
      {visible && (
        <a
          className="scroll"
          href="#next-section"
          onClick={() => scroll.scrollMore(500)}
        >
          {t("swipe_down")}
          <span></span>
        </a>
      )}

      {/* footnotes section */}
      <div className="footnotes-sec">
        <div className="container-pkg">
          <p>{t("unablePurchase")}</p>

          <ul>
            <li>
              {t("fraudPrevention")}
              <br />
              {t("settlement")}
              <a
                href="https://service.allbrightinformation.com/d2pass_m/inquiry/"
                target="_blank"
              >
                {t("here")}
              </a>
              {t("contactUs")}
            </li>
          </ul>
        </div>
      </div>
    </main>
  )
}
