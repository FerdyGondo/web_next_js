"use client"

import "@/app/assets/scss/components/_purchase.scss"
import "./dxplus.scss"
import MainComponent from "./mainComponent"
import { useTranslations } from "next-intl"
import { UserType, SubScriptionType } from "@/types/user"
import { getPurchasePageUrl } from "@/app/util/purchase"

import {
  DXPLUSLITEMONTHLY_PACKAGEID,
  DXPLUSLITEANNUALLY_PACKAGEID,
  DXPLUSPROMONTHLY_PACKAGEID,
  DXPLUSPROANNUALLY_PACKAGEID,
  SUBSCRIPTION_LITE_PLAN,
  SUBSCRIPTION_PRO_PLAN,
  ANNUAL_SUBSCRIPTION,
  MONTHLY_SUBSCRIPTION,
} from "@/app/conf/config"

export default function DxplusContent({
  locale,
  loginUser,
  subscription,
  clearCache,
}: {
  locale: string
  loginUser: UserType
  subscription: SubScriptionType
  clearCache: Function
}) {
  const t = useTranslations("Dxplus")

  const date = new Date(subscription?.expire_date as string)
  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
  }
  const ExpireLocale = locale === "ja" ? "ja-JP" : "en-US"
  const formattedDate =
    locale === "ja"
      ? date.toLocaleDateString(ExpireLocale, options as any)
      : `${(date.getMonth() + 1).toString().padStart(2, "0")}/${date
          .getDate()
          .toString()
          .padStart(2, "0")}/${date.getFullYear()}`

  const _openPurchasePage = (packageID: number) => {
    const url = getPurchasePageUrl(packageID, locale)
    return url
  }

  const _clearCache = (plan: number) => {
    clearCache(plan)
  }

  const isActive = subscription.is_active === 1
  // plan_type may arrive from MySQL as a string ("1"/"2"); normalize to number
  const planType = Number(subscription.plan_type)
  const isLite30 =
    isActive &&
    planType === MONTHLY_SUBSCRIPTION &&
    subscription.plan === SUBSCRIPTION_LITE_PLAN
  const isLite360 =
    isActive &&
    planType === ANNUAL_SUBSCRIPTION &&
    subscription.plan === SUBSCRIPTION_LITE_PLAN
  const isPro30 =
    isActive &&
    planType === MONTHLY_SUBSCRIPTION &&
    subscription.plan === SUBSCRIPTION_PRO_PLAN
  const isPro360 =
    isActive &&
    planType === ANNUAL_SUBSCRIPTION &&
    subscription.plan === SUBSCRIPTION_PRO_PLAN

  // Supported migrations: Lite30→Lite360, Lite30→Pro30, Pro30→Pro360; new signups when inactive
  const canPurchaseLite30 = !isActive
  const canPurchaseLite360 = !isActive || isLite30
  const canPurchasePro30 = !isActive || isLite30
  const canPurchasePro360 = !isActive || isPro30

  const lite30Disabled = isLite30 || !canPurchaseLite30
  const lite360Disabled = isLite360 || !canPurchaseLite360
  const pro30Disabled = isPro30 || !canPurchasePro30
  const pro360Disabled = isPro360 || !canPurchasePro360

  const pointerStyle = (disabled: boolean) => ({
    pointerEvents: disabled ? ("none" as const) : ("auto" as const),
  })

  return (
    <main id="dxplus-page">
      <div className="heading-sec">
        <h1>{t("Dxplus")}</h1>
        <p className="subtitle-sec">{t("Subtitle")}</p>
      </div>

      <div className="container-pkg">
        <div className="card-sec-plus">
          {/* LIGHT PLAN */}
          <div className="card">
            <div className="card-body">
              <h2 className="card-title title-lite">{t("LitePlan")}</h2>

              <div className="bonus-pt-container">
                <span className="bonus-pt-sec">
                  <span className="bonus-pt">
                    18
                    <span className="bonus-pt-unit"> {t("PointPerMonth")}</span>
                  </span>
                </span>
              </div>

              <div className="desc">
                <ul>
                  <li>{t("LightDescription1")}</li>
                  <li>{t("LightDescription2")}</li>
                  <li>{t("LightDescription3")}</li>
                </ul>
              </div>

              <div className="card-actions btn-wrap">
                <a
                  className={`btn-action ${isLite30 ? "current" : ""}`}
                  href={_openPurchasePage(DXPLUSLITEMONTHLY_PACKAGEID)}
                  target="_blank"
                  style={pointerStyle(lite30Disabled)}
                  rel="noopener noreferrer"
                  onClick={() => _clearCache(SUBSCRIPTION_LITE_PLAN)}
                >
                  {isLite30 ? (
                    <>
                      <span className="label">
                        <span>{t("PerMonth")}</span>
                      </span>
                      <span className="btn-desc">
                        <span className="amount">
                          {t("Expires")} {formattedDate}
                        </span>
                        <span className="btn-plus">{t("Registered")}</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="label">
                        <span>{t("PerMonth")}</span>
                      </span>
                      <span className="btn-desc">
                        <span className="amount">$35／{t("Month")}</span>
                        {canPurchaseLite30 && (
                          <span className="btn-plus">{t("SignUp")}</span>
                        )}
                      </span>
                    </>
                  )}
                </a>

                <a
                  className={`btn-action ${isLite360 ? "current" : ""}`}
                  href={_openPurchasePage(DXPLUSLITEANNUALLY_PACKAGEID)}
                  target="_blank"
                  style={pointerStyle(lite360Disabled)}
                  rel="noopener noreferrer"
                  onClick={() => _clearCache(SUBSCRIPTION_LITE_PLAN)}
                >
                  {isLite360 ? (
                    <>
                      <span className="label">
                        <span>{t("TwelveMonths")}</span>
                      </span>
                      <span className="btn-desc">
                        <span className="amount">
                          {t("Expires")} {formattedDate}
                        </span>
                        <span className="btn-plus">{t("Registered")}</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="label">
                        <span>{t("TwelveMonths")}</span>
                        <span className="attention">{t("SaveTwoMonths")}</span>
                      </span>
                      <span className="btn-desc">
                        <span className="amount">$350／{t("Year")}</span>
                        {canPurchaseLite360 && (
                          <span className="btn-plus">{t("SignUp")}</span>
                        )}
                      </span>
                    </>
                  )}
                </a>
              </div>
            </div>
          </div>

          {/* PRO PLAN */}
          <div className="card">
            <div className="card-body">
              <h2 className="card-title title-pro">{t("ProPlan")}</h2>

              <div className="bonus-pt-container">
                <span className="bonus-pt-sec">
                  <span className="bonus-pt">
                    170
                    <span className="bonus-pt-unit"> {t("PointPerMonth")}</span>
                  </span>
                </span>
              </div>

              <div className="desc">
                <ul>
                  <li>{t("ProDescription1")}</li>

                  <li>{t("ProDescription2")}</li>

                  <li>{t("ProDescription3")}</li>

                  <li>{t("ProDescription4")}</li>

                  <li>{t("ProDescription5")}</li>
                </ul>
              </div>

              <div className="card-actions btn-wrap">
                <a
                  className={`btn-action ${isPro30 ? "current" : ""}`}
                  href={_openPurchasePage(DXPLUSPROMONTHLY_PACKAGEID)}
                  target="_blank"
                  style={pointerStyle(pro30Disabled)}
                  rel="noopener noreferrer"
                  onClick={() => _clearCache(SUBSCRIPTION_PRO_PLAN)}
                >
                  {isPro30 ? (
                    <>
                      <span className="label">
                        <span>{t("PerMonth")}</span>
                      </span>
                      <span className="btn-desc">
                        <span className="amount">
                          {t("Expires")} {formattedDate}
                        </span>
                        <span className="btn-plus">{t("Registered")}</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="label">
                        <span>{t("PerMonth")}</span>
                      </span>
                      <span className="btn-desc">
                        <span className="amount">$300／{t("Month")}</span>
                        {canPurchasePro30 && (
                          <span className="btn-plus">{t("SignUp")}</span>
                        )}
                      </span>
                    </>
                  )}
                </a>

                <a
                  className={`btn-action ${isPro360 ? "current" : ""}`}
                  href={_openPurchasePage(DXPLUSPROANNUALLY_PACKAGEID)}
                  target="_blank"
                  style={pointerStyle(pro360Disabled)}
                  rel="noopener noreferrer"
                  onClick={() => _clearCache(SUBSCRIPTION_PRO_PLAN)}
                >
                  {isPro360 ? (
                    <>
                      <span className="label">
                        <span>{t("TwelveMonths")}</span>
                      </span>
                      <span className="btn-desc">
                        <span className="amount">
                          {t("Expires")} {formattedDate}
                        </span>
                        <span className="btn-plus">{t("Registered")}</span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="label">
                        <span>{t("TwelveMonths")}</span>
                        <span className="attention">{t("SaveTwoMonths")}</span>
                      </span>
                      <span className="btn-desc">
                        <span className="amount">$3000／{t("Year")}</span>
                        {canPurchasePro360 && (
                          <span className="btn-plus">{t("SignUp")}</span>
                        )}
                      </span>
                    </>
                  )}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MainComponent />

      <div className="footnotes-sec">
        <div className="container-pkg">
          <ul>
            <li>{t("Footnotes1")}</li>
            <li>{t("Footnotes2")}</li>
            <li>{t("Footnotes3")}</li>
            <li>{t("Footnotes4")}</li>
            <li>{t("Footnotes5")}</li>
            <li>{t("Footnotes6")}</li>
            <li>
              {t.rich("Footnotes7", {
                link: (chunks) => (
                  <a
                    href={`${process.env.NEXT_PUBLIC_D2P_CANCEL_URL}`}
                    target="_blank"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </li>
          </ul>
        </div>
      </div>
    </main>
  )
}
