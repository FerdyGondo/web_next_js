"use client"

import { memo } from "react"
import type { OnlinePerformerType } from "@/types/onlinePerformer"
import SessionTypeLabel from "@/app/[locale]/home/sessionTypeLabel"

export default memo(function PreviewStatus({
  t,
  performerOnlineStatus,
  locale,
  isWhitelabel,
}: {
  t: Function
  performerOnlineStatus: any
  locale: string
  isWhitelabel: boolean
}) {
  console.log("== performerOnlineStatus ==")
  console.log(performerOnlineStatus)
  const onlinePerformer = performerOnlineStatus.performer as OnlinePerformerType
  /*if (performerOnlineStatus.status === "offline") return null

  let status = performerOnlineStatus.status
  if (performerOnlineStatus.voicechat_in_use) {
    status = "voicechat"
  }*/

  return (
    <div className="preview-status-sec">
      <div className="preview-status-label">
        <SessionTypeLabel
          onlinePerformer={onlinePerformer}
          locale={locale}
          whitelabel={isWhitelabel}
        />
        {onlinePerformer?.freechat_mode === 1 && (
          <div className="preview-status-user-number">
            {onlinePerformer?.free_viewer_count > 0 && (
              <span className="icon-vw">
                <i className="fa-sharp fa-solid fa-eye"></i>
                {onlinePerformer?.free_viewer_count}
              </span>
            )}
            {onlinePerformer?.num_viewers > 0 && (
              <span className="icon-vw">
                <i className="fa-solid fa-user"></i>
                {onlinePerformer?.num_viewers}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
})
