import React from "react"
import { useTranslations } from "next-intl"
import { PlanType } from "./mainComponent" // Import PlanType from MainComponent

type GaugeTemplateProps = {
  type: PlanType
  days: number
  points: number
  options: number
  title: string
  chat: number
  point: number
  bonus: number
  option: number
  viponly: string
}

const GaugeTemplate = ({
  type,
  days,
  points,
  options,
  title,
  chat,
  point,
  bonus,
  option,
  viponly,
}: GaugeTemplateProps) => {
  // Calculate the width of the bar based on the current days and points
  const chatPercentage = ((days * chat) / 150) * 100 // Assuming chat is out of 150 (total_day:30 * pro.chat:5 / rate: 1.2) * rate: 1.2
  const pointPercentage =
    ((points * point + days * bonus + options * option) / 5600) * 100 // Assuming points is out of 5600 (day:30 * pro.bonus:20 + max_point:1000 * pro.point:2 + max_option:1000 * pro.option:3)
  const t = useTranslations("Dxplus")

  return (
    <div className={`${type} process-item`}>
      <h4>
        {title}
        <span>{viponly}</span>
      </h4>

      <div className="process-bar-wrap">
        <div className="process point">
          <div className="info">
            <div className="type">{t("LoginPoint")}</div>
            <div className="point">
              <span className="amount">{days * chat}</span>
              <span className="tail">Pts</span>
            </div>
          </div>
          <div className="bar">
            <div
              className="processing"
              style={{ width: `${chatPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="process miles">
          <div className="info">
            <div className="type">{t("Points")}</div>
            <div className="point">
              <span className="amount">
                {points * point + days * bonus + options * option || 0}
              </span>
              <span className="tail">{t("Miles")}</span>
            </div>
          </div>
          <div className="bar">
            <div
              className="processing"
              style={{ width: `${pointPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GaugeTemplate
