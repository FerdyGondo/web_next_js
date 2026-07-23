"use client"

import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"

type SliderProps = {
  onUpdate: (newDays: number, newPoints: number, newOption: number) => void // Define the prop type
}

const Slider = ({ onUpdate }: SliderProps) => {
  // set default values
  // https://giganik.atlassian.net/browse/VCVWMR-315?focusedCommentId=144458
  const defaultDays = 10
  const defaultPoints = 200
  const defaultOptions = 100

  const [loginDays, setLoginDays] = useState(defaultDays)
  const [chatPoints, setChatPoints] = useState(defaultPoints)
  const [options, setOptions] = useState(defaultOptions)

  useEffect(() => {
    onUpdate(loginDays, chatPoints, options)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDays = parseInt(e.target.value)
    setLoginDays(newDays)
    onUpdate(newDays, chatPoints, options) // Call the onUpdate function
  }

  const handlePointsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPoints = parseInt(e.target.value)
    setChatPoints(newPoints)
    onUpdate(loginDays, newPoints, options) // Call the onUpdate function
  }

  const handleOptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newOption = parseInt(e.target.value)
    setOptions(newOption)
    onUpdate(loginDays, chatPoints, newOption) // Call the onUpdate function
  }

  const t = useTranslations("Dxplus")

  return (
    <div className="gauge-container">
      <div className="set-value">
        <div className="box">
          <div className="value-label">
            <span>{t("LoginDays")}</span>
            <div className="value-pt">
              <input
                type="text"
                className="number day"
                data-role="none"
                value={loginDays}
                readOnly
              />
              <span>{t("Day")}</span>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="30"
            defaultValue={loginDays}
            onChange={handleDaysChange} // Update here
            className="chat-days slider"
          />
        </div>
        <div className="box">
          <div className="value-label">
            <span>{t("ChatPointUsage")}</span>
            <div className="value-pt">
              <input
                type="text"
                className="number point"
                data-role="none"
                value={chatPoints}
                readOnly
              />
              <span>pt</span>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="1000"
            step="10"
            defaultValue={chatPoints}
            onChange={handlePointsChange} // Update here
            className="use-points slider"
          />
        </div>
        <div className="box">
          <div className="value-label">
            <span>{t("OptionFeature")}</span>
            <div className="value-pt">
              <input
                type="text"
                className="number point"
                data-role="none"
                value={options}
                readOnly
              />
              <span>pt</span>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="1000"
            step="10"
            defaultValue={options}
            onChange={handleOptionChange} // Update here
            className="use-points slider"
          />
        </div>
      </div>
    </div>
  )
}

export default Slider
