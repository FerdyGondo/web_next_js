"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import MyModal from "@/app/components/mymodal"

type PurchasePointAction = (
  point: number,
  fourDigits?: number,
  expDate?: string,
) => Promise<number>

export function useTimesalePurchase({
  locale,
  purchasePoint,
  timesaleEnd,
}: {
  locale: string
  purchasePoint: PurchasePointAction
  timesaleEnd: boolean
}) {
  const t = useTranslations("timesale")
  const [reloadAfterClose, setReloadAfterClose] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isBtn1, setBtn1] = useState(false)
  const [isBtn2, setBtn2] = useState(false)
  const [btn1Text] = useState(t("yes"))
  const [btn2Text, setBtn2Text] = useState(t("no"))
  const [point, setPoint] = useState(0)
  const [price, setPrice] = useState(0)
  const [description, setDescription] = useState<React.ReactNode>("")
  const [cardInfo, setCardInfo] = useState(false)
  const [fourDigits, setFourDigits] = useState(0)
  const [month, setMonth] = useState(0)
  const [year, setYear] = useState(0)
  const [fourDigitsError, setFourDigitsError] = useState(false)
  const [expireError, setExpireError] = useState(false)
  const wasOpenRef = useRef(false)

  const br = () => <br />
  const linkInquiry = (chunks: string) => (
    <a href={process.env.NEXT_PUBLIC_ALLBRIGHT_CONTACT} target="_blank">
      {chunks}
    </a>
  )

  const resetModalState = useCallback(() => {
    setLoading(false)
    setPoint(0)
    setPrice(0)
    setBtn1(false)
    setBtn2(false)
    setBtn2Text(t("no"))
    setCardInfo(false)
    setFourDigits(0)
    setExpireError(false)
    setFourDigitsError(false)
  }, [t])

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true
      return
    }

    if (!wasOpenRef.current) return

    wasOpenRef.current = false
    resetModalState()

    if (reloadAfterClose) {
      window.location.reload()
    }
  }, [isOpen, reloadAfterClose, resetModalState])

  const showFinalMessage = useCallback(() => {
    setIsOpen(true)
    setBtn1(false)
    setBtn2(true)
    setBtn2Text(t("close"))
    setCardInfo(false)
    setFourDigits(0)
    setExpireError(false)
    setFourDigitsError(false)
  }, [t])

  const responseCodeHandle = useCallback(
    (responseCode: number) => {
      switch (responseCode) {
        case 1:
          setDescription(
            t.rich("success", { point: point, price: price, br: () => br() }),
          )
          showFinalMessage()
          setReloadAfterClose(true)
          break
        case 1402:
        case 1403:
          setDescription(t.rich("1404fail", { br: () => br() }))
          setIsOpen(true)
          setCardInfo(true)
          setFourDigitsError(true)
          setExpireError(true)
          setYear(0)
          setMonth(0)
          break
        case 1404:
          setDescription(t.rich("1404fail", { br: () => br() }))
          setIsOpen(true)
          setCardInfo(true)
          setExpireError(true)
          setYear(0)
          setMonth(0)
          break
        case 1406:
          setDescription("with another non-expired card.")
          showFinalMessage()
          break
        case 1407:
          setDescription("Different ISP.")
          showFinalMessage()
          break
        case 1500:
          setDescription(t("alreadyPurchased"))
          showFinalMessage()
          break
        default:
          setDescription(
            t.rich("defaultFail", {
              br: () => br(),
              linktag: (chunks) => linkInquiry(chunks as string),
            }),
          )
          showFinalMessage()
      }
    },
    [point, price, showFinalMessage, t],
  )

  const confirmPurchasePoint = (point: number, price: number) => {
    if (timesaleEnd) return

    setIsOpen(true)
    setPoint(point)
    setPrice(price)
    setBtn1(true)
    setBtn2(true)
    setDescription(
      t.rich("confirm", { point: point, price: price, br: () => br() }),
    )
  }

  const purchase = async () => {
    if (timesaleEnd) return

    setLoading(true)
    setDescription(t.rich("proceessing", { br: () => br() }))
    setBtn1(false)
    setBtn2(false)

    const responseCode = await purchasePoint(point)
    setLoading(false)
    responseCodeHandle(responseCode)
  }

  const changeFourDigits = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation()
    setFourDigits(Number(e.target.value))
  }

  const selectMonth = (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation()
    setMonth(Number(e.target.value))
  }

  const selectYear = (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation()
    setYear(Number(e.target.value))
  }

  const fourDigitsPurchase = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    let hasFourDigitsError = false
    let hasExpireError = false

    if (fourDigits >= 1 && fourDigits <= 9999) {
      setFourDigitsError(false)
    } else {
      setFourDigitsError(true)
      hasFourDigitsError = true
    }

    if (month && year) {
      setExpireError(false)
    } else {
      setExpireError(true)
      hasExpireError = true
    }

    if (hasFourDigitsError || hasExpireError) return

    setLoading(true)
    const expDate = `${month < 10 ? "0" + month : month}${year
      .toString()
      .slice(2)}`
    const responseCode = await purchasePoint(point, fourDigits, expDate)
    setLoading(false)
    responseCodeHandle(responseCode)
  }

  const closeModal = () => {
    setIsOpen(false)
  }

  const purchaseModal = (
    <MyModal
      locale={locale}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      description={description}
      btn1={isBtn1}
      clickBtn1={purchase}
      btn1Text={btn1Text}
      btn2={isBtn2}
      clickBtn2={closeModal}
      btn2Text={btn2Text}
      loading={loading}
      cardInfo={cardInfo}
      four_digits={fourDigits}
      four_digits_error={fourDigitsError}
      expire_error={expireError}
      changeFourDigits={changeFourDigits}
      selectMonth={selectMonth}
      selectYear={selectYear}
      fourDigitsPurchase={fourDigitsPurchase}
    />
  )

  return {
    confirmPurchasePoint,
    purchaseModal,
  }
}
