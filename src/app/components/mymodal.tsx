"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import Modal from "react-modal"
import { YEAR_ARR, MONTH_ARR } from "@/app/conf/time"

const customStyles = {
  content: {
    width: "0px",
    height: "0px",
    border: "0px",
    inset: "0px",
    padding: "0px",
  },
}

export default function MyModal({
  locale,
  isOpen,
  setIsOpen,
  title,
  description,
  btn1,
  btn2,
  clickBtn1,
  clickBtn2,
  btn1Text,
  btn2Text,
  loading,
  cardInfo,
  four_digits,
  four_digits_error,
  expire_error,
  changeFourDigits,
  selectMonth,
  selectYear,
  fourDigitsPurchase,
}: {
  locale: string
  isOpen: boolean
  setIsOpen: Function
  title?: string
  description?: React.ReactNode
  btn1?: boolean
  btn2?: boolean
  clickBtn1?: Function
  clickBtn2?: Function
  btn1Text?: string
  btn2Text?: string
  loading?: boolean
  cardInfo?: boolean
  four_digits?: number
  four_digits_error?: boolean
  expire_error?: boolean
  changeFourDigits?: React.ChangeEventHandler<HTMLInputElement>
  selectMonth?: React.ChangeEventHandler<HTMLSelectElement>
  selectYear?: React.ChangeEventHandler<HTMLSelectElement>
  fourDigitsPurchase?: React.MouseEventHandler<HTMLButtonElement>
}) {
  const mt = useTranslations("month")
  const ft = useTranslations("fourGiditsPurchase")

  const br = () => {
    return <br />
  }

  useEffect(() => {
    Modal.setAppElement("#my-modal")
  }, [])

  const ToggleModal = () => {
    setIsOpen(!isOpen)
  }

  const monthArray = () => {
    return MONTH_ARR.map((v) => {
      return (
        <option
          value={v}
          key={v}
          onClick={(e: any) => {
            e.stopPropagation()
          }}
        >
          {mt(`${v}`)}
        </option>
      )
    })
  }

  const yearArray = () => {
    return YEAR_ARR.map((v) => {
      return (
        <option
          value={v}
          key={v}
          onClick={(e: any) => {
            e.stopPropagation()
          }}
        >
          {locale === "ja" ? `${v}年` : v === "" ? "Year" : v}
        </option>
      )
    })
  }

  const preventDefault = (e: any) => {
    e.preventDefault()
  }

  return (
    <div id="my-modal">
      <Modal
        style={customStyles}
        isOpen={isOpen}
        onRequestClose={ToggleModal}
        id="reactModal"
      >
        <div className="overlay" onClick={ToggleModal}>
          {cardInfo ? (
            <div className="dialog time-sale-error-dialog">
              {!!loading ? (
                <>
                  <h2>
                    {ft.rich("proceessing", {
                      br: () => br(),
                    })}
                  </h2>
                  <p>
                    <i className="fa-duotone fa-spinner-third fa-spin fa-2xl"></i>
                  </p>
                </>
              ) : (
                <>
                  <h2>
                    {ft.rich("purchaseFail", {
                      br: () => br(),
                    })}
                  </h2>
                  <form onSubmit={preventDefault}>
                    <div
                      className={`four-digit-sec ${
                        four_digits_error && "error-sec"
                      }`}
                    >
                      <p>
                        {ft.rich("inputFourDigits", {
                          br: () => br(),
                        })}
                      </p>

                      <input
                        id="digitCord"
                        type="text"
                        name="fourDigit"
                        value={four_digits ? four_digits : ""}
                        maxLength={4}
                        placeholder={ft("placeholder")}
                        onChange={changeFourDigits}
                        onClick={(e: any) => {
                          e.stopPropagation()
                        }}
                      />
                      {four_digits_error && (
                        <span className="error-text">
                          <i className="fa-solid fa-circle-exclamation"></i>
                          {ft("cardError")}
                        </span>
                      )}
                    </div>

                    <div
                      className={`validated-date-sec ${
                        expire_error && "error-sec"
                      }`}
                    >
                      <p>
                        {ft.rich("inputExpire", {
                          br: () => br(),
                        })}
                      </p>
                      <select
                        name="expMonth"
                        onChange={selectMonth}
                        onClick={(e: any) => {
                          e.stopPropagation()
                        }}
                      >
                        {monthArray()}
                      </select>
                      <span>/</span>
                      <select
                        name="expYear"
                        onChange={selectYear}
                        onClick={(e: any) => {
                          e.stopPropagation()
                        }}
                      >
                        {yearArray()}
                      </select>
                      {expire_error && (
                        <span className="error-text">
                          <i className="fa-solid fa-circle-exclamation"></i>
                          {ft("expireError")}
                        </span>
                      )}
                    </div>

                    <button
                      type="submit"
                      onClick={fourDigitsPurchase}
                      className="btn-action"
                    >
                      {ft("submit")}
                    </button>
                  </form>
                </>
              )}
            </div>
          ) : (
            <div className="dialog">
              {!!title && <h2>{title}</h2>}
              <p style={{ whiteSpace: "pre-line" }}>{description}</p>
              {!!loading && (
                <p>
                  <i className="fa-duotone fa-spinner-third fa-spin fa-2xl"></i>
                </p>
              )}
              <div className="dialog-button-sec">
                {btn1 && !!clickBtn1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      clickBtn1()
                    }}
                  >
                    {btn1Text}
                  </button>
                )}
                {btn2 && !!clickBtn2 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      clickBtn2()
                    }}
                  >
                    {btn2Text}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
