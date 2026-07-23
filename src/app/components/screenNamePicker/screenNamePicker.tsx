"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"

export default function ScreennamePicker({
  user_name,
  screenNames,
  openScreenNamePicker,
  closeScreennamePicker,
  changeScreenName,
  addNewScreenName,
}: {
  user_name: string
  screenNames: any
  openScreenNamePicker: Function
  closeScreennamePicker: Function
  changeScreenName: Function
  addNewScreenName: Function
}) {
  const t = useTranslations("Login")
  const [screenName, setScreenName] = useState("")
  const [isAddition, setIsAddition] = useState(
    screenNames.length === 1 ? true : false,
  )
  const [loading, isLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [suggestedScreenNames, setSuggestedScreenNames] = useState([])

  useEffect(() => {
    //setIsOpen(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onScreenNameSubmit = async (e: any) => {
    e.preventDefault()
    const selectedScreenName = e.target.querySelector(
      'input[type="radio"]:checked',
    ).value
    if (selectedScreenName !== user_name) {
      await changeScreenName(selectedScreenName)
      window.location.reload()
    } else {
      closeScreennamePicker()
    }
  }

  const onInputScreenName = (e: any) => {
    console.log("Selected screen name:", e.target.value)
    setScreenName(e.target.value)
  }

  const _addNewScreenName = async () => {
    isLoading(true)
    const response = await addNewScreenName(screenName)
    if (response.error) {
      isLoading(false)
      setErrorMessage(response.type)
      if (response.suggestedSN) {
        setSuggestedScreenNames(response.suggestedSN)
      }
    } else {
      // display screen namepicker
      isLoading(false)
      await goBackToScreenNamePicker()
    }
  }

  const goBackToScreenNamePicker = async () => {
    await setIsAddition(false)
    await openScreenNamePicker()
  }

  return (
    <div
      className="modal modal-open"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeScreennamePicker()
        }
      }}
    >
      <div className="modal-inner">
        <button onClick={() => closeScreennamePicker()} className="btn-close">
          <i className="fa-sharp fa-light fa-circle-xmark"></i>
        </button>

        {isAddition ? (
          <>
            <h2 className="text-center">
              {t("ScreenNamePicker.CreateNewScreenname")}
            </h2>
            <p className="text-center mb-3">
              {t("ScreenNamePicker.ScreennameRequiredAdd")}
            </p>

            <form method="post">
              <div className="error-text">
                {/* error message */}
                {errorMessage && t("ScreenNamePicker." + errorMessage)}
              </div>
              <div className="input-wrapper">
                <input
                  type="text"
                  maxLength={20}
                  placeholder={t("ScreenNamePicker.EnterScreenname")}
                  onChange={onInputScreenName}
                  value={screenName}
                />
              </div>

              {suggestedScreenNames.length > 0 && (
                <div className="suggested-sn-sec">
                  <div className="suggested-sn-title">
                    {t("ScreenNamePicker.SuggestedScreennames")}
                  </div>
                  <div className="suggested-sn-list">
                    {suggestedScreenNames.map((name) => (
                      <button
                        key={name}
                        type="button"
                        className="suggested-sn"
                        onClick={() => {
                          setScreenName(name)
                          setSuggestedScreenNames([])
                          setErrorMessage("")
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                className="btn-action"
                onClick={_addNewScreenName}
                disabled={loading}
              >
                {loading
                  ? t("ScreenNamePicker.Creating")
                  : t("ScreenNamePicker.Create")}
              </button>
            </form>
            <div className="modal-footer">
              {loading || (
                <button
                  onClick={() => goBackToScreenNamePicker()}
                  className="link-text"
                >
                  {t("ScreenNamePicker.Cancel")}
                </button>
              )}
            </div>
          </>
        ) : (
          // Select screen name
          <>
            <h2 className="text-center">{t("snPicker")}</h2>
            <form onSubmit={onScreenNameSubmit} className="sn-picker-form">
              {screenNames.map((screenName: any) => {
                return (
                  <div key={screenName.user_id} className="radio-wrapper">
                    <label htmlFor={screenName.user_name}>
                      <input
                        defaultChecked={user_name === screenName.user_name}
                        type="radio"
                        id={screenName.user_name}
                        value={screenName.user_name}
                        className="radio radio-primary"
                        name="screenName"
                      />
                      <span>{screenName.user_name}</span>
                    </label>
                  </div>
                )
              })}
              <button type="submit" className="btn-action">
                {t("ScreenNamePicker.Edit")}
              </button>
            </form>
            {/* Screen Name が４つ以上だと表示しない */}
            {screenNames.length < 4 && (
              <div className="modal-footer">
                <button
                  onClick={() => {
                    setIsAddition(true)
                    setScreenName("")
                    setSuggestedScreenNames([])
                    setErrorMessage("")
                  }}
                  className="link-text"
                >
                  {t("ScreenNamePicker.CreateNewScreenname")}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
