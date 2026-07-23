"use client"

import { DiscountRateType } from "@/types/campaign"

export default function DiscountAdmin({
  campaigns,
  locale,
}: {
  campaigns: DiscountRateType
  locale: string
}) {
  const discount_type =
    locale !== "ja" ? `${campaigns.discount_type}_en` : campaigns.discount_type
  return (
    <div className={`banner-box keen-slider__slide ${discount_type}`}>
      <div className="background-sec">
        {locale === "ja" ? (
          <a
            // https://giganik.atlassian.net/browse/VCVWMR-278
            // blog is Japanese only and url is fixed
            href={`//www.dxlive.com/blog/${campaigns.blog_url}`}
            target="_blank"
          >
            <span className="sale">
              {campaigns.discount_type !== "stargirl" && (
                <>
                  {Number(campaigns.discount_rate)}
                  <span>%</span>
                </>
              )}
            </span>
            <span className="date">{campaigns?.admin_memo}</span>
          </a>
        ) : (
          <a>
            <span className="sale">
              {campaigns.discount_type !== "stargirl" && (
                <>
                  {Number(campaigns.discount_rate)}
                  <span>%</span>
                </>
              )}
            </span>
          </a>
        )}
      </div>
    </div>
  )
}
