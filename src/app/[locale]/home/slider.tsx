"use client"
/* eslint-disable @next/next/no-img-element */

import { Useragent } from "@/app/lib/useragent"
import { useState } from "react"
import { useKeenSlider } from "keen-slider/react"
import DiscountAdmin from "./discountAdmin"
import { BannerType } from "@/types/banner"
import { DiscountRateType } from "@/types/campaign"

export default function Slider({
  banners,
  campaigns,
  locale,
  user_type,
}: {
  banners: BannerType[]
  campaigns: DiscountRateType
  locale: string
  user_type?: number
}) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [loaded, setLoaded] = useState(true)

  const bannerLength = banners.length | 0
  const isUserTypeAllowed =
    !campaigns.target_usertype ||
    (Array.isArray(campaigns.target_usertype) &&
      campaigns.target_usertype.includes(user_type as number))

  const bannerSimple =
    bannerLength === 0 &&
    campaigns.banner_type === 1 &&
    campaigns.discount_type !== "" &&
    isUserTypeAllowed

  const [ref, instanceRef] = useKeenSlider<HTMLDivElement>(
    Useragent.isMobile || locale !== "ja"
      ? {
          loop: bannerSimple ? false : true,
          initial: 0,
          slideChanged(slider) {
            setCurrentSlide(slider.track.details.rel)
          },
          created() {
            setLoaded(true)
          },
        }
      : {
          loop: bannerSimple ? false : true,
          mode: "free",
          slides: { perView: 4, spacing: 0 },
          breakpoints: {
            "(max-width: 1500px)": {
              slides: { perView: 3, spacing: 0 },
            },
            "(max-width: 1000px)": {
              slides: { perView: 2, spacing: 0 },
            },
            "(max-width: 800px)": {
              slides: { perView: 1, spacing: 0 },
            },
          },
          slideChanged(slider) {
            setCurrentSlide(slider.track.details.rel)
          },
          created() {
            setLoaded(true)
          },
        },
    [
      (slider) => {
        let timeout: ReturnType<typeof setTimeout>
        let mouseOver = false
        function clearNextTimeout() {
          clearTimeout(timeout)
        }
        function nextTimeout() {
          clearTimeout(timeout)
          if (mouseOver) return
          if (Useragent.isMobile) {
            timeout = setTimeout(() => {
              slider.next()
            }, 4000)
          }
        }
        slider.on("created", () => {
          slider.container.addEventListener("mouseover", () => {
            mouseOver = true
            clearNextTimeout()
          })
          slider.container.addEventListener("mouseout", () => {
            mouseOver = false
            nextTimeout()
          })
          nextTimeout()
        })
        slider.on("dragStarted", clearNextTimeout)
        slider.on("animationEnded", nextTimeout)
        slider.on("updated", nextTimeout)
      },
    ],
  )

  return (
    <div className={`banner-sec ${bannerSimple && "banner-simple"}`}>
      <div className="slider-sec">
        <div
          className={`slider keen-slider`}
          ref={ref}
          style={{ width: "100%" }}
        >
          {campaigns.banner_type === 1 &&
            campaigns.discount_type &&
            isUserTypeAllowed && (
              <DiscountAdmin campaigns={campaigns} locale={locale} />
            )}
          {bannerLength > 0 &&
            banners.map((banner, index: number) => {
              return banner?.chatDiscount && isUserTypeAllowed ? (
                <DiscountAdmin campaigns={campaigns} locale={locale} />
              ) : (
                <div
                  key={index}
                  className={`banner-box keen-slider__slide`}
                  style={{
                    backgroundImage: `url(${banner.src})`,
                  }}
                >
                  <a href={banner.linkURL} target={banner.popup}>
                    <img src={banner.src} alt={`banner_${index}`} />
                  </a>
                </div>
              )
            })}
        </div>
        {loaded && instanceRef.current && (
          <div className="dots">
            {[
              ...Array(instanceRef.current.track.details.slides.length).keys(),
            ].map((idx) => {
              return (
                <button
                  key={idx}
                  onClick={() => {
                    instanceRef.current?.moveToIdx(idx)
                  }}
                  className={"dot" + (currentSlide === idx ? " active" : "")}
                ></button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

/*: (
    <div className="banner-sec">
      <div className="slider-sec">
        <div className={`slider keen-slider`} style={{ width: "100%" }}>
          {campaigns.banner_type === 1 && campaigns.discount_type && (
            <DiscountAdmin campaigns={campaigns} locale={locale} />
          )}
        </div>
      </div>
    </div>
  )*/
