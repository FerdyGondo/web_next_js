"use client"

import { memo } from "react"
import {
  FREECHAT,
  INSESSION,
  LOGOUT,
  OFFLINE,
  STANDBY,
  TWO_SHOT,
} from "@/app/conf/sessionType"
import { OnlinePerformerStatusType } from "@/types/onlinePerformer"
import { useTranslations } from "next-intl"

type PreviewMessageProps = {
  t: ReturnType<typeof useTranslations>
  performerName: string
  performerOnlineStatus: OnlinePerformerStatusType
  onlineStatus: string
  nextLoginTimes: string[]
  playing: boolean
  hasPlaybackError: boolean
}

export default memo(function PreviewMessage({
  t,
  performerName,
  performerOnlineStatus,
  onlineStatus,
  nextLoginTimes,
  playing,
  hasPlaybackError,
}: PreviewMessageProps) {
  console.log("== onlineStatus ==", onlineStatus)
  const availableNextLoginTimes = nextLoginTimes.filter(Boolean)

  // if there is an error loading the stream
  if (hasPlaybackError) {
    return (
      <div className="onplayer-msg-container">
        <p>
          {t.rich("previewMessage.streamUnavailable", { br: () => <br /> })}
        </p>
      </div>
    )
  }

  if (onlineStatus === STANDBY) {
    return null
  }

  if (onlineStatus === OFFLINE) {
    return (
      <div className="onplayer-msg-container">
        <div className="onplayer-msg-content">
          <strong>
            {t.rich("previewMessage.offlineTitle", {
              name: performerName,
              br: () => <br />,
            })}
          </strong>
          {availableNextLoginTimes.length > 0 ? (
            <>
              <span className="deco-bars">{t("schedule")}</span>
              {availableNextLoginTimes.map((time, index) => (
                <span
                  className="message-emph-schedule"
                  key={`${time}-${index}`}
                >
                  {time}
                </span>
              ))}
            </>
          ) : (
            t.rich("previewMessage.offlineMessage", {
              br: () => <br />,
              favorite: (chunks) => (
                <span className="message-emph-favorite">{chunks}</span>
              ),
            })
          )}
        </div>
      </div>
    )
  }

  if (onlineStatus === LOGOUT) {
    return (
      <div className="onplayer-msg-container">
        <div className="onplayer-msg-content">
          {t.rich("previewMessage.logoutTitle", {
            name: performerName,
            br: () => <br />,
          })}
        </div>
      </div>
    )
  }

  // performer is in 2shot session
  if (onlineStatus === TWO_SHOT) {
    return (
      <div className="onplayer-msg-container">
        <div className="onplayer-msg-content">
          <strong>{t("previewMessage.2shotTitle")}</strong>
          {t("previewMessage.2shotMessage")}
        </div>
      </div>
    )
  }

  // performer is in voicechat session
  if (
    (performerOnlineStatus?.num_viewers === 0 ||
      performerOnlineStatus?.num_viewers === undefined) &&
    performerOnlineStatus?.voicechat_in_use
  ) {
    return (
      <div className="onplayer-msg-container">
        <div className="onplayer-msg-content">
          <strong>{t("previewMessage.zeroVoicechatTitle")}</strong>
          {t("previewMessage.voicechatMessage")}
        </div>
      </div>
    )
  }

  // performer is in voicechat session with some viewers
  if (
    performerOnlineStatus?.num_viewers &&
    performerOnlineStatus?.num_viewers > 0 &&
    performerOnlineStatus?.voicechat_in_use
  ) {
    return (
      <div className="onplayer-msg-container">
        <div className="onplayer-msg-content">
          <strong>
            {t.rich("previewMessage.voicechatTitle", {
              num_viewers: String(performerOnlineStatus.num_viewers),
              br: () => <br />,
            })}
          </strong>
          {t("previewMessage.voicechatMessage")}
        </div>
      </div>
    )
  }

  // performer session turns into from standby/freechat to paid session during watching the preview
  if (
    (performerOnlineStatus?.num_viewers === 0 ||
      performerOnlineStatus?.num_viewers === undefined) &&
    !playing &&
    (onlineStatus === INSESSION || onlineStatus === FREECHAT)
  ) {
    return (
      <div className="onplayer-msg-container">
        <div className="onplayer-msg-content">
          <strong>{t("previewMessage.zeroInSessionTitle")}</strong>
          {t("previewMessage.inSessionMessage")}
        </div>
      </div>
    )
  }

  // performer is in paid session with some viewers
  if (
    performerOnlineStatus?.num_viewers &&
    performerOnlineStatus?.num_viewers > 0 &&
    (onlineStatus === INSESSION || (!playing && onlineStatus === FREECHAT))
  ) {
    return (
      <div className="onplayer-msg-container">
        <div className="onplayer-msg-content">
          <strong>
            {t.rich(
              `previewMessage.inSessionTitle${performerOnlineStatus.num_viewers > 1 ? "2" : ""}`,
              {
                num_viewers: String(performerOnlineStatus.num_viewers),
                br: () => <br />,
              },
            )}
          </strong>
          {t("previewMessage.inSessionMessage")}
        </div>
      </div>
    )
  }

  return null
})
