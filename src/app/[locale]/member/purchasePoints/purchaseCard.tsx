export default function PurchaseCard({
  packages,
  isEventBonus,
  displayPoint,
  displayPrice,
  couponNotApplicable,
  discountDisplayCondition,
  pointBonusHandler,
  promoType,
  disc,
  locale,
  t,
  purchaseBtnHandle,
  eventBonusHandler,
}: {
  packages: any
  isEventBonus: any
  displayPoint: any
  displayPrice: any
  couponNotApplicable: any
  discountDisplayCondition: any
  pointBonusHandler: any
  promoType: any
  disc: any
  locale: any
  t: any
  purchaseBtnHandle: any
  eventBonusHandler: any
}) {
  return (
    <div
      className={`card ${isEventBonus(packages) ? "bonus-plan" : ""} ${packages.onSale ? "on-sale-plan" : ""}`}
    >
      <div className="card-body">
        <h2 className="card-title">
          {displayPoint(packages) + t("point$") + displayPrice(packages) + ")"}{" "}
          {couponNotApplicable(packages)}
        </h2>
        {discountDisplayCondition(packages) && (
          <div className="bonus-pt-container">
            <span className="bonus-pt-sec">
              {packages.onSale ? (
                <span className="bonus-pt">{t("halfPrice")}</span>
              ) : (
                <span className="bonus-pt">
                  {pointBonusHandler(
                    packages.point,
                    packages.price,
                    promoType,
                    disc,
                  )}
                  <span className="bonus-pt-unit">
                    {pointBonusHandler(
                      packages.point,
                      packages.price,
                      promoType,
                      disc,
                    ) > 1
                      ? t("pointBonus")
                      : t("1pointBonus")}
                  </span>
                </span>
              )}
              {isEventBonus(packages) && (
                <del>
                  {t("preEventPoint", {
                    val: packages.base_pt - packages.price / 2,
                  })}
                </del>
              )}
            </span>
          </div>
        )}

        <div className="card-actions space-between">
          <button
            className="btn-action"
            onClick={() => {
              purchaseBtnHandle(packages)
            }}
          >
            {t("purchase")}
          </button>
          {packages.onSale ? (
            <span className="additional-info">{t("halfPrice")}</span>
          ) : (
            discountDisplayCondition(packages) && (
              <span className="additional-info">
                {/* <b>{((packages.point / (packages.price / 2) - 1) * 100).toFixed()}</b> */}
                {isEventBonus(packages) ? (
                  <>
                    {t("preEventBonus", {
                      val: eventBonusHandler(packages, promoType, disc).toFixed(
                        0,
                      ),
                    })}
                    <br></br>
                    {t("preEventBonusYen", {
                      val: (
                        pointBonusHandler(
                          packages.point,
                          packages.price,
                          promoType,
                          disc,
                        ) * (locale === "ja" ? 320 : 2)
                      ) // JP: 160yen * $2, EN: $2
                        .toLocaleString(locale === "ja" ? "ja-JP" : "en-US", {
                          maximumFractionDigits: locale === "ja" ? 0 : 1,
                        }),
                    })}
                  </>
                ) : (
                  <>
                    {(
                      Math.round(
                        pointBonusHandler(
                          packages.point,
                          packages.price,
                          promoType,
                          disc,
                        ) * 100,
                      ) /
                      (packages.price / 2)
                    ).toFixed() + t("percent")}
                    {t("addedBonus")}
                  </>
                )}
              </span>
            )
          )}
        </div>
      </div>
    </div>
  )
}
