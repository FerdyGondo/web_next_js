/* eslint-disable @next/next/no-img-element */
"use client"

import { useMemo, useState, useEffect, memo } from "react"
import { useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import DOMPurify from "isomorphic-dompurify"
import { useLoginContext } from "@/app/providers/loginForm"
import { usePreviewReferral } from "@/app/providers/previewReferral"
import type { UserType } from "@/types/user"
import type { PerformerType } from "@/types/performer"
import type { OnlinePerformerStatusType } from "@/types/onlinePerformer"
import type { GetUserDataResult } from "@/app/model/fanblebeeModel"
import Msbar from "./components/Msbar"
import PreviewVideo from "./components/PreviewVideo"
import SignUp from "@/app/[locale]/home/signup"
import Links from "./components/Links"
import Profile from "./components/Profile"
import Gallery from "./components/Gallery"
import Tag from "./components/Tag"
import Introduction from "./components/Introduction"
import Review from "./components/Review"
import Referral from "./components/Referral"
import Call2Chat from "./components/Call2Chat"
import { addUserComment, setUserCommentLikes, updateFavorite } from "./action"
import { SITE_ID } from "@/app/conf/siteId"
import { dateFormat } from "@/app/util/formatter"
import { callUnifiedApi } from "@/app/util/callApi"
import "./preview.scss"

type PreviewContentProps = {
  locale: string
  loginUser: UserType
  performerName: string
  performerInfo: PerformerType
  isMember: boolean
  user_name: string
  points: number
  performerOnlineStatus: OnlinePerformerStatusType
  randomPreview: any
  NO_FREECHAT_PREVIEW: boolean
  fanblebeeInfo: (GetUserDataResult & { is_subscribed?: boolean }) | null
  totalContactID: number
  freeServers: string[]
  performerSocketID: string
  whitelabel: any
  setWlTrackingCookie: Function
}

type PerformerComment = {
  user_comment_id: number
  from_nickname?: string
  comment?: string
  like_count?: number
  viewer_comment_vote?: number
  date_created?: string
}

const LOCALIZED_FALLBACK = { ja: "", en: "" }

export default memo(function PreviewContent({
  locale,
  loginUser,
  performerName,
  performerInfo,
  isMember,
  user_name,
  points,
  performerOnlineStatus,
  randomPreview,
  NO_FREECHAT_PREVIEW,
  fanblebeeInfo,
  totalContactID,
  freeServers,
  performerSocketID,
  whitelabel,
  setWlTrackingCookie,
}: PreviewContentProps) {
  const t = useTranslations("Preview")
  const searchParams = useSearchParams()
  const wl_click_id = searchParams?.get("wl_click_id")
  const wl_origin = searchParams?.get("origin")
  const { openLoginForm, openFreeJoin } = useLoginContext()
  const { setHandleReferral } = usePreviewReferral()

  const [referral, setReferral] = useState(false)
  const [favorite, setFavorite] = useState(performerInfo.favorite_flag || 0)
  const [totalFavoriteID, setTotalFavoriteID] = useState(totalContactID)
  const [nickname, setNickname] = useState(loginUser.user_name || "")
  const [review, setReview] = useState("")
  const [reviewMessage, setReviewMessage] = useState("")
  const [call2Chat, setCall2Chat] = useState(false)
  const [viewerName, setViewerName] = useState(user_name)
  const [viewerPoints, setViewerPoints] = useState(points)
  const [comments, setComments] = useState<PerformerComment[]>(
    Array.isArray(performerInfo.comments) ? performerInfo.comments : [],
  )
  const [onlineStatus, setOnlineStatus] = useState<string>(
    performerOnlineStatus?.status ?? "offline",
  )

  const performerImage = `${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/${performerName}/flash/LinkedImage.jpg`
  const isOnline = performerOnlineStatus?.status
    ? performerOnlineStatus.status !== "offline"
    : false
  const twitterLink = performerInfo?.x_url
    ? `https://x.com/${decodeURIComponent(performerInfo.x_url)}`
    : ""

  const isGuestReferralCode = performerInfo?.referral_code === ""
  const hasWishList =
    (performerInfo?.has_wish_list &&
      locale === "ja" &&
      !whitelabel?.site?.whitelabel) ||
    false

  const performerCall2Chat = (
    performerInfo as PerformerType & {
      call2chat?: number
    }
  )?.call2chat
  const allowCall2Chat = useMemo(
    () =>
      !isOnline &&
      !whitelabel?.site?.whitelabel &&
      performerCall2Chat === 1 &&
      locale === "ja",
    [isMember, isOnline, whitelabel, performerCall2Chat, locale],
  )
  const wlTrackingSessionKey =
    whitelabel?.site?.whitelabel && wl_click_id
      ? `wlTracking:${performerName}:${wl_click_id}:${wl_origin || "external"}`
      : null

  const handleReferral = () => {
    if (isMember) return
    if (locale !== "ja") {
      openFreeJoin(true)
      return
    }
    setReferral(true)
  }

  useEffect(() => {
    if (wlTrackingSessionKey) {
      const hasAttempted = sessionStorage.getItem(wlTrackingSessionKey) === "1"
      if (!hasAttempted) {
        sessionStorage.setItem(wlTrackingSessionKey, "1")
        setWlTrackingCookie({
          wl_click_id,
          ...(wl_origin && { origin: wl_origin }),
        })
      }
    }

    if (Object.keys(loginUser).length > 0) {
      callUnifiedApi(performerName, whitelabel)
    }

    setHandleReferral(handleReferral)
    return () => setHandleReferral(null)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const localizedValue = (value: any) => {
    if (!value) return ""
    if (typeof value === "string") return value
    return value?.[locale] || value?.en || value?.ja || ""
  }

  const scheduleTimes = useMemo(() => {
    const times = [
      performerInfo.date_next_online,
      performerInfo.date_next_online2,
      performerInfo.date_next_online3,
    ]
      .filter(Boolean)
      .map((time) => dateFormat(locale, time as string, true))
    return times

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    performerInfo.date_next_online,
    performerInfo.date_next_online2,
    performerInfo.date_next_online3,
  ])

  const handleLogin = () => {
    openLoginForm(true)
    if (referral) setReferral(false)
  }

  const handleFavorite = async () => {
    if (!isMember) {
      handleReferral()
      return
    }

    const method = favorite > 0 ? "delete" : "add"
    const result = await updateFavorite(
      performerInfo.user_id,
      performerName,
      method,
    )

    if (result?.errorCode === 0) {
      const next = favorite > 0 ? 0 : 1
      setFavorite(next)
      setTotalFavoriteID(totalFavoriteID + (favorite > 0 ? -1 : 1))
    }
  }

  const handleMailbox = async () => {
    if (!isMember) {
      handleReferral()
      return
    }
    const mailboxUrl =
      locale === "ja"
        ? `${process.env.NEXT_PUBLIC_MAILBOX_URL}/compose?toidlist=${performerName}`
        : `${process.env.NEXT_PUBLIC_EN_PC_SITE_URL}/mailbox/compose?toidlist=${performerName}`
    window.open(mailboxUrl, "_blank")
  }

  const handleStartChat = () => {
    if (!isMember) {
      handleReferral()
      return
    }

    const fromSite = whitelabel?.site?.whitelabel
      ? whitelabel?.site?.d2_site_id
      : SITE_ID["d2" as keyof typeof SITE_ID]

    const chatType = performerOnlineStatus.voicechat_in_use
      ? "voicechat"
      : "chat"

    const chatURL = `/${chatType}/${performerName}${
      chatType === "voicechat" ? "" : "/115"
    }/${fromSite}/${locale}`

    window.open(chatURL, "_self")
  }

  const handleCall2Chat = () => {
    if (!isMember) {
      handleReferral()
      return
    }
    setCall2Chat(true)
  }

  const handleFanblebee = () => {
    if (!isMember) {
      handleReferral()
      return
    }

    window.open(
      locale === "ja"
        ? fanblebeeInfo?.fbb_profile_jp_url
        : fanblebeeInfo?.fbb_profile_en_url,
      "_blank",
    )
  }

  const handleWishlist = () => {
    if (!isMember) {
      handleReferral()
      return
    }

    window.open(
      `${process.env.NEXT_PUBLIC_PC_SITE_URL}/gift/wish${hasWishList ? `?giftsendto=${performerName}&NetiFL=1` : ""}`,
      "_blank",
    )
  }

  const handleSubmitReview = async () => {
    if (!isMember) {
      handleReferral()
      return
    }
    if (!review.trim()) {
      setReviewMessage("noinput")
      return
    }

    const response = await addUserComment(
      nickname,
      review,
      performerInfo.user_id,
    )

    if (response) {
      setReviewMessage(response as string)
      setReview("")
      setNickname("")
    } else {
      setReviewMessage("error")
    }
  }

  const toggleLike = async (comment: PerformerComment) => {
    if (!isMember) {
      handleLogin()
      return
    }
    const nextLike = comment.viewer_comment_vote ? 0 : 1
    const response = await setUserCommentLikes(
      performerInfo.user_id,
      comment.user_comment_id,
      nextLike,
    )
    if (response?.errorCode === 0) {
      setComments((prev) =>
        prev.map((item) => {
          if (item.user_comment_id !== comment.user_comment_id) return item
          const currentLikes = item.like_count || 0
          return {
            ...item,
            viewer_comment_vote: nextLike,
            like_count: currentLikes + (nextLike ? 1 : -1),
          }
        }),
      )
    }
  }

  const galleryImages = Array.isArray(performerInfo.gallery)
    ? performerInfo.gallery
    : []

  // performrInfo.interests string into array
  const interests = (
    performerInfo as PerformerType & {
      interests?: Record<string, string>
    }
  ).interests?.[locale]
    ? (
        (
          performerInfo as PerformerType & {
            interests?: Record<string, string>
          }
        ).interests?.[locale] || ""
      )
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : []

  // performrInfo.sexual_habits string into array
  const sexualHabits = (
    performerInfo as PerformerType & {
      sexual_habits?: Record<string, string>
    }
  ).sexual_habits?.[locale]
    ? (
        (
          performerInfo as PerformerType & {
            sexual_habits?: Record<string, string>
          }
        ).sexual_habits?.[locale] || ""
      )
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : []

  // performrInfo.men_types string into array
  const menTypes = (
    performerInfo as PerformerType & {
      men_types?: Record<string, string>
    }
  ).men_types?.[locale]
    ? (
        (
          performerInfo as PerformerType & {
            men_types?: Record<string, string>
          }
        ).men_types?.[locale] || ""
      )
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : []

  const introHtml = DOMPurify.sanitize(performerInfo.introduction || "")
  const starRating = performerInfo.star_rating ?? 0

  const profileRows = [
    {
      label: t("age"),
      value:
        performerInfo.age && performerInfo.age > 0
          ? locale === "ja"
            ? `${performerInfo.age}${t("ageSuffix")}`
            : `${performerInfo.age}`
          : t("secret"),
    },
    {
      label: t("birthday"),
      value:
        localizedValue(performerInfo.birthday || LOCALIZED_FALLBACK) ||
        t("notAvailable"),
    },
    {
      label: t("measurements"),
      value:
        performerInfo.breast_size &&
        performerInfo.waist_size &&
        performerInfo.hip_size
          ? `B:${performerInfo.breast_size || 0} W:${performerInfo.waist_size || 0} H:${performerInfo.hip_size || 0}`
          : t("notAvailable"),
    },
    {
      label: t("bustCup"),
      value:
        localizedValue(performerInfo.breast_cup || LOCALIZED_FALLBACK) ||
        t("notAvailable"),
    },
    {
      label: t("languages"),
      value:
        localizedValue(performerInfo.languages || LOCALIZED_FALLBACK) ||
        t("notAvailable"),
    },
    /*{ -- this is replaced to place_of_origin #16829
      label: t("country"),
      value:
        localizedValue(performerInfo.country || LOCALIZED_FALLBACK) ||
        t("notAvailable"),
    },
    {
      label: t("livingArea"),
      value:
        localizedValue(performerInfo.living_area || LOCALIZED_FALLBACK) ||
        t("notAvailable"),
    },*/
    {
      label: t("place_of_origin"),
      value:
        localizedValue(performerInfo.place_of_origin || LOCALIZED_FALLBACK) ||
        t("notAvailable"),
    },
    {
      label: t("what_do_you_do"),
      value:
        localizedValue(performerInfo.what_do_you_do || LOCALIZED_FALLBACK) ||
        t("notAvailable"),
    },
    ...(twitterLink
      ? [
          {
            label: t("followTitle"),
            value: (
              <a href={twitterLink} target="_blank" rel="noopener noreferrer">
                <img className="icons" src="/img/logo-x.svg" alt="X" />
              </a>
            ),
          },
        ]
      : []),
  ]

  return (
    <main id="preview-page">
      <Msbar locale={locale} t={t} isMember={isMember} />
      <PreviewVideo
        isOnline={isOnline}
        performerOnlineStatus={performerOnlineStatus}
        performerImage={performerImage}
        performerName={performerName}
        locale={locale}
        isMember={isMember}
        onStartChat={handleStartChat}
        onCall2Chat={handleCall2Chat}
        handleReferral={handleReferral}
        randomPreview={randomPreview}
        NO_FREECHAT_PREVIEW={NO_FREECHAT_PREVIEW}
        t={t}
        onlineStatus={onlineStatus}
        setOnlineStatus={setOnlineStatus}
        nextLoginTimes={scheduleTimes}
        allowCall2Chat={allowCall2Chat}
        freeServers={freeServers}
        performerSocketID={performerSocketID}
        isWhitelabel={Boolean(whitelabel?.site?.whitelabel)}
        referral={referral}
        call2Chat={call2Chat}
      />
      {!isMember && <SignUp locale={locale} whitelabel={whitelabel} />}
      {/*<Notification onlineStatus={onlineStatus} performerName={performerName} />*/}
      <Links
        locale={locale}
        isWhitelabel={Boolean(whitelabel?.site?.whitelabel)}
        favorite={favorite}
        totalFavoriteID={totalFavoriteID}
        onFavorite={handleFavorite}
        onMailbox={handleMailbox}
        onFanblebee={handleFanblebee}
        onWishlist={handleWishlist}
        t={t}
        fanblebeeInfo={fanblebeeInfo}
      />
      <div className="preview-contents">
        <Profile
          locale={locale}
          performerImage={performerImage}
          performerName={performerName}
          starRating={starRating}
          isMember={isMember}
          favorite={favorite}
          profileRows={profileRows}
          scheduleTimes={scheduleTimes}
          onFavorite={handleFavorite}
          onLogin={handleLogin}
          t={t}
        />
        <Gallery
          performerName={performerName}
          galleryImages={galleryImages}
          t={t}
        />
        <Tag
          interests={interests}
          sexualHabits={sexualHabits}
          menTypes={menTypes}
          t={t}
        />
        <Introduction introHtml={introHtml} t={t} />
        <Review
          isMember={isMember}
          nickname={nickname}
          review={review}
          reviewMessage={reviewMessage}
          comments={comments}
          onNicknameChange={setNickname}
          onReviewChange={setReview}
          onSubmitReview={handleSubmitReview}
          onResetReview={() => {
            setReview("")
            setNickname("")
            setReviewMessage("")
          }}
          onToggleLike={toggleLike}
          locale={locale}
          t={t}
        />
      </div>

      {referral && (
        <Referral
          locale={locale}
          t={t}
          referralPromoCode={performerInfo?.referral_code || ""}
          performerName={performerName}
          performerImage={performerImage}
          setReferral={setReferral}
          onLogin={handleLogin}
        />
      )}
      {allowCall2Chat && isMember && viewerName && call2Chat && (
        <Call2Chat
          performerName={performerName}
          performerImage={performerImage}
          viewerName={viewerName}
          viewerPoints={viewerPoints}
          onCallStatusChange={() => {}}
          call2chat={call2Chat}
          setCall2Chat={setCall2Chat}
          t={t}
        />
      )}
    </main>
  )
})
