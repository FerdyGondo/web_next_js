/* eslint-disable @next/next/no-img-element */

import React, { useState, useRef, useEffect } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import DiscountLabel from "./discountLabel"
import SessionTypeLabel from "./sessionTypeLabel"
import { UserType } from "@/types/user"
import { OnlinePerformerType } from "@/types/onlinePerformer"
import { DiscountRateType } from "@/types/campaign"
import { DAYS_IN_SUPER_NEWBIE, DAYS_IN_NEWBIE } from "@/app/conf/config"
import {
  PERFORMER_WEBRTCCHAT_MOBILE_RATE_ID,
  PERFORMER_MOBILE_APP_RATE_ID,
  PERFORMER_VOICECHAT_MOBILE_RATE_ID,
  PERFORMER_VOICECHAT_PC_RATE_ID,
} from "@/app/conf/rateId"
import { FREE_SESSION } from "@/app/conf/sessionType"
import HlsPlayer from "@/app/components/hlsplayer/hlsplayer"
import { Useragent } from "@/app/lib/useragent"

function Thumbnail({
  loginUser,
  locale,
  onlinePerformers,
  campaigns,
  user_test_flag,
  viewerHidePfs,
  whitelabel,
}: {
  loginUser: UserType
  locale: string
  onlinePerformers: OnlinePerformerType[]
  campaigns: DiscountRateType
  user_test_flag: boolean
  viewerHidePfs: string
  whitelabel: any
}) {
  const t = useTranslations("thumbnail")
  const [hoveredIndex, setHoveredIndex] = useState<number>(-1)
  const [isClientMounted, setIsClientMounted] = useState(false)
  const mouseEnterTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const touchStartTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const pointerEnterTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const HLS_PLAY_TIMEOUT = 200

  useEffect(() => {
    // to prevent hydration error
    setIsClientMounted(true)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const getStar = (performer: OnlinePerformerType) => {
    let star = ""
    if (performer?.categories) {
      if (performer.categories.includes("9801")) {
        star = "starI"
      } else if (
        performer.categories.includes("9802") ||
        performer.categories.includes("9803")
      ) {
        star = "starII"
      } else if (
        performer.categories.includes("9804") ||
        performer.categories.includes("9805")
      ) {
        star = "starIII"
      }
    }
    return star
  }

  return (
    <>
      {onlinePerformers.length > 0 &&
        onlinePerformers.map((onlinePerformer, index: number) => {
          // Allow viewer hide performer http://redmine.vc/issues/7455
          // SAkuralive PF block http://redmine.vc/issues/8962
          return viewerHidePfs.includes(onlinePerformer.user_name) ||
            (Object.keys(loginUser).length === 0 &&
              onlinePerformer?.categories &&
              onlinePerformer?.categories.includes("9929")) ? null : (
            <li
              //style={{
              //  backgroundImage: `url('${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${onlinePerformer.user_name}/flash/LinkedImage.jpg')`,
              //}}
              key={index}
              // Mouse events
              onMouseEnter={() => {
                if (mouseEnterTimeoutRef.current) {
                  clearTimeout(mouseEnterTimeoutRef.current)
                }
                mouseEnterTimeoutRef.current = setTimeout(
                  () => setHoveredIndex(index),
                  HLS_PLAY_TIMEOUT,
                )
              }}
              onMouseLeave={() => {
                setHoveredIndex(-99)
                if (mouseEnterTimeoutRef.current) {
                  clearTimeout(mouseEnterTimeoutRef.current)
                  mouseEnterTimeoutRef.current = null
                }
              }}
              // Touch events
              onTouchStart={(e) => {
                if (touchStartTimeoutRef.current) {
                  clearTimeout(touchStartTimeoutRef.current)
                }
                touchStartTimeoutRef.current = setTimeout(() => {
                  e.preventDefault()
                  setHoveredIndex(index)
                }, HLS_PLAY_TIMEOUT)
              }}
              onTouchEnd={(e) => {
                if (touchStartTimeoutRef.current) {
                  clearTimeout(touchStartTimeoutRef.current)
                  touchStartTimeoutRef.current = null
                }
              }}
              onTouchCancel={(e) => {
                if (touchStartTimeoutRef.current) {
                  clearTimeout(touchStartTimeoutRef.current)
                  touchStartTimeoutRef.current = null
                }
              }}
              // Pointer events
              onPointerEnter={(e) => {
                // Only handle pointer events for non-touch devices
                if (e.pointerType !== "touch") {
                  if (pointerEnterTimeoutRef.current) {
                    clearTimeout(pointerEnterTimeoutRef.current)
                  }
                  pointerEnterTimeoutRef.current = setTimeout(() => {
                    setHoveredIndex(index)
                  }, HLS_PLAY_TIMEOUT)
                }
              }}
              onPointerLeave={(e) => {
                // Only handle pointer events for non-touch devices
                if (e.pointerType !== "touch") {
                  setHoveredIndex(-99)
                  if (pointerEnterTimeoutRef.current) {
                    clearTimeout(pointerEnterTimeoutRef.current)
                    pointerEnterTimeoutRef.current = null
                  }
                }
              }}
            >
              <a
                href={`/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${onlinePerformer.user_name}`}
              >
                <div className="thumb-content">
                  <div className="data-sec">
                    {!!(
                      !whitelabel?.site?.whitelabel &&
                      onlinePerformer?.categories &&
                      onlinePerformer?.categories.includes("9930")
                    ) && (
                      <div className="icon-pf-event">
                        <img
                          src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/eventIcon/iconImage.png`}
                          alt="event icon"
                        />
                      </div>
                    )}
                    <div className="label-sec">
                      {onlinePerformer.hidden_key !== "" &&
                      onlinePerformer.hidden_key !==
                        null ? null : onlinePerformer.session_type === 125 ? (
                        <span className="two-shot-duration">
                          {onlinePerformer.two_shot_minutes}
                          <span className="time">{t("min")}</span>
                        </span>
                      ) : onlinePerformer?.freechat_mode === 1 &&
                        onlinePerformer?.free_viewer_count > 0 ? (
                        <span className="icon-vw">
                          <i className="fa-sharp fa-solid fa-eye"></i>
                          {onlinePerformer?.free_viewer_count}
                        </span>
                      ) : onlinePerformer?.freechat_mode === 0 &&
                        onlinePerformer?.num_viewers > 0 ? (
                        <span className="icon-vw">
                          <i className="fa-solid fa-user"></i>
                          {onlinePerformer?.num_viewers}
                        </span>
                      ) : null}
                      {(onlinePerformer.rate_id ===
                        PERFORMER_WEBRTCCHAT_MOBILE_RATE_ID ||
                        onlinePerformer.rate_id ===
                          PERFORMER_MOBILE_APP_RATE_ID) &&
                        !onlinePerformer.hidden_key && (
                          <span className="icon-mobile"></span>
                        )}
                      {(onlinePerformer.rate_id ===
                        PERFORMER_VOICECHAT_MOBILE_RATE_ID ||
                        onlinePerformer.rate_id ===
                          PERFORMER_VOICECHAT_PC_RATE_ID) && (
                        <span className="icon-voice-chat">
                          <div className="indicator-container">
                            <div className="box box1"></div>
                            <div className="box box2"></div>
                            <div className="box box3"></div>
                            <div className="box box4"></div>
                          </div>
                        </span>
                      )}
                      {onlinePerformer.session_type !== 125 &&
                        onlinePerformer.lovense_status === 1 && (
                          <span
                            className={`${
                              onlinePerformer.lovense_in_use === 1
                                ? "icon-lovense-active"
                                : "icon-lovense"
                            }`}
                          >
                            <Image
                              src="/img/icon-lovense.png"
                              alt="lovense icon"
                              width={120}
                              height={192}
                            />
                          </span>
                        )}
                      {onlinePerformer.days_logged_in <=
                      DAYS_IN_SUPER_NEWBIE ? (
                        <span className="icon-super-new-girl"></span>
                      ) : onlinePerformer.active_days <= DAYS_IN_NEWBIE ? (
                        <span className="icon-new-girl"></span>
                      ) : null}
                    </div>
                  </div>

                  {isClientMounted &&
                  Useragent.isMobile &&
                  (onlinePerformer.session_type === FREE_SESSION ||
                    onlinePerformer.freechat_mode === 1) ? (
                    <HlsPlayer
                      channelID={onlinePerformer?.channel_id?.toString() || ""}
                      performerName={onlinePerformer.user_name}
                      playing={hoveredIndex === index}
                    />
                  ) : (
                    <img
                      alt={onlinePerformer.user_name}
                      src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${onlinePerformer.user_name}/flash/LinkedImage.jpg`}
                      loading="lazy"
                    />
                  )}
                  {onlinePerformer.thumbnail_message && (
                    <span
                      className={`thumbnail-message${
                        hoveredIndex === index ? " is-visible" : ""
                      }`}
                    >
                      {onlinePerformer.thumbnail_message}
                    </span>
                  )}

                  {whitelabel?.site?.whitelabel ? null : (
                    <DiscountLabel
                      onlinePerformer={onlinePerformer}
                      campaigns={campaigns}
                      getStar={getStar}
                      user_test_flag={user_test_flag}
                      user_type={loginUser?.user_type}
                    />
                  )}

                  <div className={getStar(onlinePerformer)}></div>
                </div>

                <div className="thumb-meta">
                  <div className="thumb-meta-inner">
                    <span className="pf-name">{onlinePerformer.user_name}</span>
                    <SessionTypeLabel
                      onlinePerformer={onlinePerformer}
                      locale={locale}
                      whitelabel={whitelabel?.site?.whitelabel}
                    />
                  </div>
                  <img
                    className="bg-image"
                    alt={onlinePerformer.user_name}
                    src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${onlinePerformer.user_name}/flash/LinkedImage.jpg`}
                    loading="lazy"
                  />
                </div>
              </a>
            </li>
          )
        })}
    </>
  )
}

export default React.memo(Thumbnail)
