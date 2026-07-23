/* eslint-disable @next/next/no-img-element */

"use client"

import { Link } from "@/app/lib/navigation"
import { OnlinePerformerType } from "@/types/onlinePerformer"

export default function Row({
  onlinePerformers,
}: {
  onlinePerformers: OnlinePerformerType[]
}) {
  return (
    <>
      {onlinePerformers.map((onlinePerformer, index: number) => {
        return (
          <div className="pfGridBox" key={index}>
            <Link
              rel="external"
              href={`/preview/${onlinePerformer?.user_name}`}
            >
              <img
                className="pfGridBox_img"
                alt={onlinePerformer?.user_name}
                src={`https://imageup.dxlive.01.stg.vc/WebArchive/${onlinePerformer?.user_name}/live/LinkedImage.jpg`}
                loading="lazy"
              />
              <div className="starI"></div>
              <span className="performerName">
                {onlinePerformer?.user_name}
              </span>
              <p>{onlinePerformer?.thumbnail_message}</p>
              <ul>
                <li className="performerStatus">
                  {onlinePerformer?.num_viewers > 0 ? (
                    <span className="sessionHD">チャット中</span>
                  ) : (
                    <span className="standbyHD">待機中</span>
                  )}
                </li>
                {onlinePerformer?.num_viewers > 0 && (
                  <li style={{ display: "block" }} className="viewerNum">
                    覗き：<span>1</span>人
                  </li>
                )}
              </ul>
              {(onlinePerformer.rate_id === 11000000 ||
                onlinePerformer.rate_id === 17708113) &&
                !onlinePerformer.hidden_key && (
                  <span className="nl-th-icon-mobile-listStyle"></span>
                )}
            </Link>
          </div>
        )
      })}
    </>
  )
}
