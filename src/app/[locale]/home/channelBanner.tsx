"use client"
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react"
import Slider from "./slider"
import { Link } from "@/app/lib/navigation"
import { getFreeJoinFormUrl } from "@/app/util/purchase"
import { useIsInAppBrowser } from "@/app/util/inAppBrowser"
import { UserType } from "@/types/user"
import { BannerType } from "@/types/banner"
import { DiscountRateType } from "@/types/campaign"
import { useFilterSearchContext } from "@/app/providers/filterSearch"
import "keen-slider/keen-slider.min.css"
import "./slider.css"

const WhitelabelChannelBanner = ({
  loginUser,
  signUpUrl,
  locale,
  isInAppBrowser,
}: {
  loginUser: UserType
  signUpUrl: string
  locale: string
  isInAppBrowser: boolean
}) => {
  // WLSD-116 Hide banner for whitelabel at first release
  return null

  if (Object.keys(loginUser).length > 0) {
    return null
  }

  return (
    <div className="banner-sec">
      <div className="slider-sec">
        <div className="slider">
          <a
            className="banner-box"
            href={signUpUrl || ""}
            target={isInAppBrowser ? "_self" : "_blank"}
            rel={isInAppBrowser ? undefined : "noopener noreferrer"}
          >
            <img
              src={
                locale === "ja"
                  ? "/img/banner/jp_top_signup.webp"
                  : "/img/banner/en_top_signup.webp"
              }
              alt="EN top signup"
              className="banner-signup"
            />
          </a>
        </div>
      </div>
    </div>
  )
}

export default function ChannelBanner({
  loginUser,
  locale,
  banners,
  campaigns,
  whitelabel,
}: {
  loginUser: UserType
  locale: string
  banners: BannerType[]
  campaigns: DiscountRateType
  whitelabel: any
}) {
  const { filterState } = useFilterSearchContext()
  const isInAppBrowser = useIsInAppBrowser()

  // http://redmine.vc/issues/16586
  // X or Line browser doesn't support window.open
  const [signUpUrl, setSignUpUrl] = useState<string>("")
  useEffect(() => {
    const fetchSignUpUrl = async () => {
      const url = await getFreeJoinFormUrl("en")
      setSignUpUrl(url)
    }
    fetchSignUpUrl()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isUserTypeAllowed =
    !campaigns?.target_usertype ||
    (Array.isArray(campaigns.target_usertype) &&
      campaigns.target_usertype.includes(loginUser?.user_type as number))

  // Regular banners from Mob_BN_*.js should always show regardless of user_type
  // Only campaign banners need to check user_type restrictions
  const hasCampaignBanner =
    campaigns.banner_type === 1 && campaigns.discount_type
  const shouldShowCampaignBanner =
    hasCampaignBanner && isUserTypeAllowed && loginUser?.user_type !== undefined
  const shouldShowSlider = banners.length > 0 || shouldShowCampaignBanner

  return whitelabel?.site?.whitelabel ? (
    <WhitelabelChannelBanner
      loginUser={loginUser}
      signUpUrl={signUpUrl}
      locale={locale}
      isInAppBrowser={isInAppBrowser}
    />
  ) : locale === "ja" && filterState.voicechat ? ( //  for JA
    <div className="banner-sec">
      <div className="slider-sec">
        <div className="slider">
          <div
            className="banner-box"
            style={{
              backgroundImage:
                "url('//www.dxlive.com/promo/2024/091724_mpv/smp.jpg')",
            }}
          >
            <img
              src="//www.dxlive.com/promo/2024/091724_mpv/smp.jpg"
              alt="ボイスチャット"
            />
          </div>
        </div>
      </div>
    </div>
  ) : shouldShowSlider ? (
    <Slider
      banners={banners}
      campaigns={campaigns}
      locale={locale}
      user_type={loginUser?.user_type}
    />
  ) : locale !== "ja" ? ( // for non JA
    // <div className="spacer-for-eng"></div>
    // https://giganik.atlassian.net/browse/VCVWMR-333
    Object.keys(loginUser).length > 0 ? (
      <div className="banner-sec">
        <div className="slider-sec">
          <div className="slider">
            <div
              className="banner-box"
              style={{
                backgroundImage:
                  "url('https://www.dxlive.com/promo/2025/032625_arip/smp_en_mem.png')",
              }}
            >
              <Link href={`/member/thankyou/mar2025thankyou`}>
                <img
                  src="https://www.dxlive.com/promo/2025/032625_arip/smp_en_mem.png"
                  alt="Ari-P banner for EN member."
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    ) : (
      <div className="banner-sec">
        <div className="slider-sec">
          <div className="slider">
            <div
              className="banner-box en-signup-box"
              style={{
                backgroundImage:
                  "url('https://en.dxlive.com/promo/FREE/newfreejoin/join_smp.jpg')",
              }}
              // when rollback, use this
              // style={{ backgroundImage: "url('/img/banner/en-signup.jpg')" }}
              // <img src="/img/banner/en-signup.jpg" alt="vctpImage" /
            >
              <a
                href={signUpUrl || ""}
                target={isInAppBrowser ? "_self" : "_blank"}
                rel={isInAppBrowser ? undefined : "noopener noreferrer"}
              >
                <img
                  src="https://en.dxlive.com/promo/FREE/newfreejoin/join_smp.jpg"
                  alt="Login points banner for En guest."
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  ) : null
}

// For EN guest
//<div className="banner-sec">
//  <div className="slider-sec">
//    <div className="slider">
//      <div className="banner-box">
//        <img src="img/banner/en_top_signup.webp" alt="EN top signup" className="banner-signup"/>
//      </div>
//    </div>
//  </div>
//</div>
// For EN member
