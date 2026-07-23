import React, { useState } from "react"
import GaugeTemplate from "./gaugeTemplate"
import Slider from "./slider"
import Plans from "./plans"
import { useTranslations } from "next-intl"

export type PlanType = keyof typeof Plans

const MainComponent = () => {
  // Accept plans as a prop
  const [days, setDays] = useState(0) // Default value set to 0
  const [points, setPoints] = useState(0) // Default value set to 0
  const [options, setOptions] = useState(0) // Default value set to 0
  // Update the days and points values based on Slider changes
  const updateValues = (
    newDays: number,
    newPoints: number,
    newOptions: number,
  ) => {
    setDays(newDays)
    setPoints(newPoints)
    setOptions(newOptions)
  }
  const t = useTranslations("Dxplus")
  const plans = Plans()

  return (
    <div className="gauge-sec">
      <div className="container-pkg">
        <div className="intro">
          <h2>{t("GaugeIntro")}</h2>
          <p className="subtitle-sec">
            {t.rich("GaugeSubtitle", { br: () => <br /> })}
          </p>
        </div>

        {/* Slider Component */}
        <Slider onUpdate={updateValues} />

        {/* GaugeTemplate Components for Each Plan */}
        <div className="process-info">
          {Object.keys(plans).map((type) => (
            <GaugeTemplate
              key={type}
              type={type as PlanType} // Type assertion to satisfy TypeScript
              days={days}
              points={points}
              options={options}
              title={plans[type as PlanType]["title"]}
              chat={plans[type as PlanType]["chat"]}
              point={plans[type as PlanType]["point"]}
              bonus={plans[type as PlanType]["bonus"]}
              option={plans[type as PlanType]["option"]}
              viponly={plans[type as PlanType]["viponly"]}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default MainComponent
