/* eslint-disable @next/next/no-img-element */
"use client"

import { useTranslations } from "next-intl"
import { Link, animateScroll as scroll } from "react-scroll"
import { useSearchParams } from "next/navigation"
import { Link as NavigationLink } from "@/app/lib/navigation"
import { useState, useEffect } from "react"
import Modal from "react-modal"
import moment from "moment"
import "moment-timezone"
import { TIMEZONE, LA_TIMEZONE } from "@/app/conf/config"
import { customStyles } from "./style"
import { PURACHASE_ERROR } from "@/app/conf/purchaseError"
import "@/app/assets/scss/components/_purchase.scss"
import {
  MEMBER_205_EVENT_PURCHASE_JA,
  MEMBER_EVENT_PURCHASE_JA,
} from "@/app/conf/purchasePlan"
import { REGULAR_VIEWER } from "@/app/conf/config"
import { UserType } from "@/types/user"
import {
  AvailablePromoType,
  PromoCodeType,
  PromoDataType,
  PurchaseParamType,
  BillingPurchaseResponseType,
} from "@/types/purchase"
import { DAY_IN_SEC, HOUR_IN_SEC, MIN_IN_SEC, SEC } from "@/app/conf/time"
//import { START_DATE, END_DATE } from "@/app/conf/campaign"
import {
  CAMPAIGN,
  endDateMS as campaignEndDateMS,
  getCampaignPurchaseBannerImage,
  getCampaignPurchaseDateDisplay,
  isCampaignActiveAt,
  shouldStartCampaignCountdownAt,
} from "@/app/conf/campaign"

import { PROMO_VIEWER } from "@/app/conf/config"
import PurchaseCard from "./purchaseCard"
import { getLocalStorage, setLocalStorage } from "@/app/lib/storage"
import { SubScriptionType } from "@/types/user"

function derivePromoFieldsFromIndex(
  promoData: PromoDataType | null,
  promoIndex: number,
): {
  promoType: number
  disc: number
  for_package: number[]
  not_for_package: number[]
} {
  if (
    !promoData ||
    promoData.available_promo_count <= 0 ||
    !promoData.available_promo?.length
  ) {
    return {
      promoType: 0,
      disc: 0,
      for_package: [],
      not_for_package: [],
    }
  }
  if (promoIndex >= 0 && promoIndex < promoData.available_promo.length) {
    const row = promoData.available_promo[promoIndex]
    return {
      promoType: Number(row.promo_code_type),
      disc: Number(row.discount_amount),
      for_package: row.for_package ? row.for_package : [],
      not_for_package: row.not_for_package ? row.not_for_package : [],
    }
  }
  return {
    promoType: 0,
    disc: 0,
    for_package: [],
    not_for_package: [],
  }
}

const DXPLUS_INFO_HIDDEN_KEY = "dxplusInfoHidden"

// Move Popup component outside the main component
const Popup = ({
  isOpen,
  onRequestClose,
  title,
  btn1,
  btn2,
  btn1str,
  btn2str,
  loading,
  openD2PlinkBool,
  onBtn1Click,
  showDxplusInfo,
  onNotInterested,
  t,
}: {
  isOpen: boolean
  onRequestClose: () => void
  title: string
  btn1: boolean
  btn2: boolean
  btn1str: string
  btn2str: string
  loading: boolean
  openD2PlinkBool: boolean
  onBtn1Click: (e: React.MouseEvent) => void
  showDxplusInfo: boolean
  onNotInterested: () => void
  t: any
}) => {
  return (
    <Modal
      style={customStyles}
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      id="reactModal"
    >
      <div className="overlay">
        <div className="dialog">
          {loading && (
            <p>
              <i className="fa-duotone fa-spinner-third fa-spin fa-2xl"></i>
            </p>
          )}
          <p>{title}</p>
          <div
            className={
              openD2PlinkBool
                ? "dialog-button-sec error-dialog-button-sec"
                : "dialog-button-sec"
            }
          >
            {btn1 && <button onClick={onBtn1Click}>{btn1str}</button>}
            {btn2 && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onRequestClose()
                }}
              >
                {btn2str}
              </button>
            )}
          </div>

          {showDxplusInfo && (
            <div className="insert-container dxplus-info-container">
              <img src="/img/dxplus_logo.svg" alt="DXPlus logo" />
              <h3>{t.rich("dxplusInfoTitle", { br: () => <br /> })}</h3>
              <p>{t.rich("dxplusInfoDescription", { br: () => <br /> })}</p>
              <NavigationLink href="/member/dxplus" id="dialog-info--dxplus">
                <button className="btn-action" type="button">
                  {t("seeMoreDetails")}
                </button>
              </NavigationLink>
              <button
                className="dxplus-info-hide-button"
                onClick={(e) => {
                  e.stopPropagation()
                  onNotInterested()
                }}
              >
                {t("notInterested")}
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

const CountdownTime = ({
  isEvent,
  timer,
  locale,
  t,
}: {
  isEvent: boolean
  timer: string
  locale: string
  t: any
}) => {
  if (!isEvent) {
    return null
  }

  const bannerImage = getCampaignPurchaseBannerImage(locale)
  const campaignDateDisplay = getCampaignPurchaseDateDisplay(locale)

  return (
    <div className="notice-sec campaign-countdown-sec">
      <header>
        <h2>
          <img src={bannerImage} alt="Bonus Sale" />
          {/* <span>{t.rich("BonusSaleText", { br: () => br() })}</span> */}
        </h2>

        <div className="countdown-sec-info">
          <div className="countdown-sec-info-inside">
            {timer !== "" ? (
              <span className="countdown-note-text">
                {t("campaignEnd")}{" "}
                <span className="countdown-timer-value">{timer}</span>
              </span>
            ) : (
              <span className="countdown-note-text">
                <span className="date">{campaignDateDisplay.range}</span>
                <span>{campaignDateDisplay.end}</span>
              </span>
            )}
          </div>
        </div>
      </header>
    </div>
  )
}

export default function PurchaseContent({
  locale,
  loginUser,
  _promoData,
  userPoints,
  PURCHASE_LIST,
  whitelabel,
  getDataFromPromoCode,
  purchasePointHandle,
  userPointsHandle,
  getPurchaseList,
  getPromoData,
  affPromoCode,
  subscription,
}: {
  locale: string
  loginUser: UserType
  _promoData: PromoDataType
  userPoints: { points: number }
  PURCHASE_LIST: any
  whitelabel: any
  getDataFromPromoCode: (promoCode: string) => {}
  purchasePointHandle: (purchaseParam: PurchaseParamType) => {}
  userPointsHandle: () => {}
  getPurchaseList: () => {}
  getPromoData: () => {}
  affPromoCode: string
  subscription: SubScriptionType
}) {
  const t = useTranslations("Join")
  const purchaseErrorT = useTranslations("Purchase")
  const searchParams = useSearchParams()
  const coupon_code = searchParams?.get("coupon_code")

  const MIN_PRICE_APPLY_COUPON = 19

  const initialPromoIndex = affPromoCode ? -2 : 0
  const initialPromoFields = derivePromoFieldsFromIndex(
    _promoData,
    initialPromoIndex,
  )

  const br = () => {
    return <br />
  }

  // Modal
  const [title, setTitle] = useState<string>("")
  const [btn1str, setBtn1str] = useState<string>("")
  const [btn2str, setBtn2str] = useState<string>("")
  const [btn1, setBtn1] = useState<boolean>(false)
  const [btn2, setBtn2] = useState<boolean>(false)
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [proceedBool, setProceedBool] = useState<boolean>(true)
  const [openD2PlinkBool, setOpenD2PlinkBool] = useState<boolean>(false)
  const [errorCode, setErrorCode] = useState<string>("0")
  const [showDxplusInfo, setShowDxplusInfo] = useState<boolean>(false)

  // Swipe Down Icon
  const [visible, setVisible] = useState<boolean>(true)

  // Display coupon Detail info
  const [couponDetail, setCouponDetail] = useState({
    open: false,
    expire: "",
    rate: 0,
  })

  // Purchase
  const [purchaseState, setPurchaseState] = useState({
    goodsId: 0,
    packageId: 0,
    basePt: 0,
    price: 0,
    pt: 0,
    couponNotApplicable: false,
  })

  // on select Promo list
  const [index, setIndex] = useState<number>(initialPromoIndex)

  // Promo (initialize from server props so first paint matches post-effect promo math)
  const [promoData, setPromoData] = useState<PromoDataType | null>(_promoData)
  const [promoCode, setPromoCode] = useState<string>(
    coupon_code ? coupon_code : "",
  )
  const [balance, setBalance] = useState<number>(0)
  const [promoCoupon, setPromoCoupon] = useState<{}>({})
  const [promoType, setPromoType] = useState<number>(
    initialPromoFields.promoType,
  )
  const [disc, setDisc] = useState<number>(initialPromoFields.disc)
  const [for_package, setForPackage] = useState<number[]>(
    initialPromoFields.for_package,
  )
  const [not_for_package, setNotForPackage] = useState<number[]>(
    initialPromoFields.not_for_package,
  )

  const [isEvent, setIsEvent] = useState<boolean>(false)
  const [_PURCHASE_LIST, setPurchaseList] = useState<any[]>(PURCHASE_LIST)

  useEffect(() => {
    // set modal app element
    Modal.setAppElement("#purchase-page")

    let intervalID: NodeJS.Timeout | undefined
    const nowDateMS = Date.now()

    if (!whitelabel?.site?.whitelabel && loginUser.user_type !== PROMO_VIEWER) {
      if (isCampaignActiveAt(nowDateMS)) {
        setIsEvent(true)
        setPurchaseList(
          loginUser.user_type === REGULAR_VIEWER
            ? [...MEMBER_205_EVENT_PURCHASE_JA, ...MEMBER_EVENT_PURCHASE_JA]
            : MEMBER_EVENT_PURCHASE_JA,
        )
      }

      if (shouldStartCampaignCountdownAt(nowDateMS)) {
        intervalID = startCountdown(campaignEndDateMS)
      }
    }

    const checkDxplusInfoHidden = async () => {
      if (!whitelabel?.site?.whitelabel && !(subscription?.is_active === 1)) {
        const isHidden = await getLocalStorage(DXPLUS_INFO_HIDDEN_KEY)
        if (!isHidden) {
          setShowDxplusInfo(true)
          return
        }
      }
    }
    checkDxplusInfoHidden()

    // set Deafult Promo Data
    setPromoData(_promoData)

    return () => {
      if (intervalID) {
        clearInterval(intervalID)
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscription?.is_active])

  // Handler for "I'm not interested" button
  const handleNotInterested = async () => {
    await setLocalStorage(DXPLUS_INFO_HIDDEN_KEY, true)
    setShowDxplusInfo(false)
  }

  // Cleanup effect to ensure modal is closed on unmount
  useEffect(() => {
    return () => {
      // Close modal when component unmounts to prevent modal instance conflicts
      if (isOpen) {
        setIsOpen(false)
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  useEffect(() => {
    setBalance(userPoints.points) //userPointsHandle()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userPoints.points])

  useEffect(() => {
    if (affPromoCode) {
      setIndex(-2)
      setPromoCode(affPromoCode)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [affPromoCode])

  useEffect(() => {
    if (promoData && promoData.available_promo_count > 0) {
      if (index >= 0) {
        setPromoType(Number(promoData.available_promo[index].promo_code_type))
        setDisc(Number(promoData.available_promo[index].discount_amount))
        if (promoData.available_promo[index]?.for_package) {
          setForPackage(promoData.available_promo[index].for_package)
        } else {
          setForPackage([])
        }
        if (promoData.available_promo[index]?.not_for_package) {
          setNotForPackage(promoData.available_promo[index].not_for_package)
        } else {
          setNotForPackage([])
        }
      } else {
        setPromoType(0)
        setDisc(0)
        setForPackage([])
        setNotForPackage([])
      }
    } else {
      setPromoType(0)
      setDisc(0)
      setForPackage([])
      setNotForPackage([])
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, promoData])

  const [timer, setTimer] = useState("")
  const startCountdown = (endDateMS: number): NodeJS.Timeout => {
    console.log("=== startCountdown ===")

    const intervalID = setInterval(() => {
      const difference = endDateMS - Date.now()

      //console.log("difference", difference)
      const hour = Math.floor((difference % DAY_IN_SEC) / HOUR_IN_SEC)
      const min = Math.floor((difference % HOUR_IN_SEC) / MIN_IN_SEC)
      const sec = Math.floor((difference % MIN_IN_SEC) / SEC)

      if (difference < 0) {
        clearInterval(intervalID)
        setTimer("")
        setIsEvent(false)
        setPurchaseList(PURCHASE_LIST)
      } else if (hour <= 24 && min <= 60) {
        setTimer(
          `${hour < 10 ? "0" + hour : hour}:${min < 10 ? "0" + min : min}:${sec < 10 ? "0" + sec : sec}`,
        )
      } else {
        setTimer("")
        setIsEvent(false)
        setPurchaseList(PURCHASE_LIST)
      }
    }, SEC) as NodeJS.Timeout

    return intervalID
  }

  const onSelectHandle = (e: any) => {
    setIndex(e.target.value)
    setPromoCoupon({})
    if (e.target.value !== -2) {
      setPromoCode(affPromoCode ? affPromoCode : "")
      setCouponDetail({
        open: false,
        expire: "",
        rate: 0,
      })
    }
  }

  const ToggleModal = () => {
    // Ensure we're not trying to open a modal that's already open
    if (isOpen) {
      setIsOpen(false)
    } else {
      setIsOpen(true)
    }
  }

  const purchaseBtnHandle = async (packages: any) => {
    const price = displayPrice(packages)
    const point = displayPoint(packages)

    setPurchaseState({
      goodsId: packages.goods_id,
      packageId: packages.package_id,
      basePt: packages.point,
      price: price,
      pt: point,
      couponNotApplicable: isCouponNotApplicable(packages),
    })

    setProceedBool(true)
    setOpenD2PlinkBool(false)
    ToggleModal()
    setBtn1str(t("yes"))
    setBtn2str(t("no"))
    setBtn1(true)
    setBtn2(true)
    // @ts-expect-error: Unreachable code error
    setTitle(t.rich("proceed", { price: price, pt: point, br: () => br() }))
    setLoading(false)
  }

  const Proceed = async () => {
    setLoading(true)
    // @ts-expect-error: Unreachable code error
    setTitle(t.rich("proceessing", { br: () => br() }))
    setBtn1(false)
    setBtn2(false)
    console.log("Proceed promoCoupon", promoCoupon)
    const purchaseParam = {
      promoData:
        // already check the coupon not applicable in the purchaseBtnHandle
        // purchaseState.price < MIN_PRICE_APPLY_COUPON ||
        purchaseState.couponNotApplicable
          ? null
          : Object.keys(promoCoupon).length !== 0
            ? promoCoupon
            : promoData
              ? promoData.available_promo_count > 0
                ? promoData.available_promo[index]
                : null
              : null,
      loginUser: loginUser,
      memberPurchase: {
        price: purchaseState.price,
        point: purchaseState.pt,
        goods_id: purchaseState.goodsId,
        package_id: purchaseState.packageId,
        base_pt: purchaseState.basePt,
      },
    }

    console.log(purchaseParam)
    console.log(promoCode)
    console.log(promoType)
    console.log("Proceed purchaseParam", purchaseParam)

    const res =
      ((await purchasePointHandle(
        purchaseParam as PurchaseParamType,
      )) as BillingPurchaseResponseType) || String
    console.log("Proceed res", res)
    await Confirm(res)
  }

  const successTitle = async () => {
    setTitle(
      // @ts-expect-error: Unreachable code error
      t.rich("confirm", {
        price: purchaseState.price,
        pt: purchaseState.pt,
        br: () => br(),
      }),
    )
    setBtn2str(t("close"))
    setBtn2(true)
    setBalance((await userPointsHandle()) as number)
  }

  const errorTitle = () => {
    setBtn2str(t("close"))
    setBtn1(true)
    setBtn2(true)
    setProceedBool(false)
    setOpenD2PlinkBool(true)
  }

  const Confirm = async (res: {}) => {
    console.log("==== Confirm ====")
    console.log(res)
    setLoading(false)

    if (typeof res === "object") {
      // whitelable purchase return object
      // http://flash.billing.d2p/addition
      if ("success" in res && res.success) {
        await successTitle()
      } else if (
        "errorCode" in res &&
        res.errorCode &&
        PURACHASE_ERROR.hasOwnProperty(res.errorCode as string)
      ) {
        const errorCode = String(res.errorCode)
        const btnText = errorCode.includes("30") ? "cardLink" : "d2pLink"
        setErrorCode(errorCode)
        setTitle(purchaseErrorT(`error.${errorCode}`))
        setBtn1str(t(btnText))
        errorTitle()
      } else {
        setTitle(t("purchaseFailed"))
        setBtn1str(t("d2pLink"))
        errorTitle()
      }
    } else {
      // Dxlive purchase return string
      // https://centralwiki.hypermediasystems.com/A/DTI_FlashPurchase
      if (res === "result=1") {
        await successTitle()
      } else {
        if (String(res).includes("error")) {
          if (String(res).includes("API_PROMO_CODE_ALREADY_USED")) {
            setTitle(t("errorCouponPurchase1"))
          } else {
            setTitle(t("errorCouponPurchase2"))
          }
        } else if (String(res).includes("440")) {
          // API_PROMO_CODE_ALREADY_USED
          setTitle(t("errorCouponPurchase1"))
        } else if (res == 0) {
          // @ts-expect-error: Unreachable code error
          setTitle(t.rich("errorCouponPurchase3", { br: () => br() }))
        } else {
          setTitle(t("purchaseFailed"))
        }
        setBtn1str(t("d2pLink"))
        errorTitle()
      }
    }

    // get purchase list after 208 user purchase and becomes 205
    if (loginUser.user_type === PROMO_VIEWER) {
      const purchase_list = await getPurchaseList()
      setPurchaseList(purchase_list as any[])
    }

    // get Promo Data and reset Promo Code List
    const promoData = await getPromoData()
    setPromoData(promoData as PromoDataType)
  }

  const openD2Plink = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    window.open(
      whitelabel?.site?.whitelabel
        ? errorCode.includes("30")
          ? `${process.env.NEXT_PUBLIC_WL_PAY_URL}${locale === "ja" ? "ja" : "en"}/card`
          : locale === "ja"
            ? `${process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_JA_URL}`
            : process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_EN_URL
        : locale === "ja"
          ? process.env.NEXT_PUBLIC_D2P_SUPPORT
          : process.env.NEXT_PUBLIC_D2P_SUPPORT_EN,
    )
    ToggleModal()
  }

  const promoBtnHandle = async () => {
    const { promo_code } = (await getDataFromPromoCode(
      promoCode,
    )) as PromoCodeType
    console.log("promo_code", promo_code)
    if (promo_code) {
      if (
        moment(promo_code.expires).format() < moment.utc().format() ||
        String(promo_code).includes("error")
      ) {
        if (String(promo_code).includes("API_PROMO_CODE_ALREADY_USED")) {
          setTitle(t("errorCouponPurchase1"))
        } else {
          // @ts-expect-error: Unreachable code error
          setTitle(t.rich("expiredCode", { br: () => br() }))
        }
        setBtn1str(t("d2pLink"))
        setBtn2str(t("close"))
        setBtn1(true)
        setBtn2(true)
        setProceedBool(false)
        setOpenD2PlinkBool(true)
        ToggleModal()
      } else {
        setPromoType(Number(promo_code.discount_type))
        setDisc(Number(promo_code.discount_amount))
        setPromoCoupon(promo_code)

        _couponDetail(promo_code as any)
      }
    } else {
      setTitle(t("invalidCode"))
      setBtn1str(t("d2pLink"))
      setBtn2str(t("close"))
      setBtn1(true)
      setBtn2(true)
      setProceedBool(false)
      setOpenD2PlinkBool(true)
      ToggleModal()
    }
  }

  const _couponDetail = (promo_code: any) => {
    let val = promo_code.discount_amount
    if (promo_code.discount_type === 2 && promo_code.discount_amount < 1) {
      val = (promo_code.discount_amount * 100).toFixed()
    }

    // discount_type = 1, 2 => price
    // discount type = 3, 4 => points
    // mobile/member/include/D2PpointpackagePromo.html
    if (promo_code.discount_type > 0 && promo_code.discount_type < 5) {
      setCouponDetail({
        open: true,
        expire: promo_code.expires.substring(0, 10),
        rate: val,
      })
    }
  }

  const pointBonusHandler = (
    point: number,
    price: number,
    promoType: number,
    disc: number,
  ): number => {
    {
      /* <b>{((packages.point / (packages.price / 2) - 1) * 100).toFixed()}</b> */
    }

    // no discount for price under $19
    if (price < MIN_PRICE_APPLY_COUPON) {
      return point - price / 2
    }

    const bonusPoints = Number(
      // noPromo ? point - price / 2
      // promoType === 1 ? point - (price - ( disc )) / 2
      // promoType === 2 ? point - (price -   price * disc ) / 2
      // promoType === 3 ?  point + (disc ) -  price / 2
      // promoType === 4 ?  point + (point * disc) / 100  -  price / 2
      (
        point +
        (promoType === 3 ? disc : promoType === 4 ? (point * disc) / 100 : 0) -
        (price -
          (promoType === 1 ? disc : promoType === 2 ? price * disc : 0)) /
          2
      ).toFixed(2),
    )
    console.log("bonusPoints", bonusPoints)
    // http://redmine.vc/issues/16263
    // Sales Copy
    // For JA
    // $XX お得！
    // XXX 円相当
    // For EN
    // $xxx value!

    return bonusPoints
  }

  const promoValue = (promoParam: AvailablePromoType) => {
    switch (promoParam.promo_code_type) {
      case 1:
        return (
          "$" +
          promoParam.discount_amount +
          t("prDisc") +
          t.rich("expDate", {
            val: moment
              .utc(promoParam?.expire_date)
              .tz(locale === "ja" ? TIMEZONE : LA_TIMEZONE)
              .format("YYYY-MM-DD HH:mm"),
          })
        )
        break
      case 2:
        return (
          promoParam.discount_amount * 100 +
          "%" +
          t("prDisc") +
          t.rich("expDate", {
            val: moment
              .utc(promoParam?.expire_date)
              .tz(locale === "ja" ? TIMEZONE : LA_TIMEZONE)
              .format("YYYY-MM-DD HH:mm"),
          })
        )
        break
      case 3:
        return (
          promoParam.discount_amount +
          t("ptDisc") +
          t.rich("expDate", {
            val: moment
              .utc(promoParam?.expire_date)
              .tz(locale === "ja" ? TIMEZONE : LA_TIMEZONE)
              .format("YYYY-MM-DD HH:mm"),
          })
        )
        break
      case 4:
        return (
          promoParam.discount_amount +
          "%" +
          t("ptDisc") +
          t.rich("expDate", {
            val: moment
              .utc(promoParam?.expire_date)
              .tz(locale === "ja" ? TIMEZONE : LA_TIMEZONE)
              .format("YYYY-MM-DD HH:mm"),
          })
        )
        break
      default:
        null
    }
  }

  // calculate discount point amount based on promo type
  const calculateDiscountPoint = (packages: any) => {
    return promoType === 3
      ? disc
      : promoType === 4
        ? (packages.point * disc) / 100
        : 0
  }

  // calculate discount price amount based on promo type
  const calculateDiscountPrice = (packages: any) => {
    return promoType === 1 ? disc : promoType === 2 ? packages.price * disc : 0
  }

  // display point amount
  const displayPoint = (packages: any) => {
    return (
      packages.point +
      (packages.price < MIN_PRICE_APPLY_COUPON ||
      isCouponNotApplicable(packages)
        ? 0
        : calculateDiscountPoint(packages))
    )
  }

  // display price amount
  const displayPrice = (packages: any) => {
    return (
      packages.price -
      (packages.price < MIN_PRICE_APPLY_COUPON ||
      isCouponNotApplicable(packages) ||
      packages.price === calculateDiscountPrice(packages)
        ? 0
        : calculateDiscountPrice(packages))
    )
  }

  // check if coupon is not applicable
  const isCouponNotApplicable = (packages: any) => {
    // when coupon is applyed and if price becomes less than $19, coupon is not applicable
    /*if (
      promoType !== 0 &&
      packages.price - calculateDiscountPrice(packages) < MIN_PRICE_APPLY_COUPON
    ) {
      return true
    }*/

    return (
      (promoType !== 0 && packages.price < MIN_PRICE_APPLY_COUPON) ||
      packages.price === calculateDiscountPrice(packages) ||
      (for_package.length === 0
        ? false
        : for_package.length > 0 && for_package.includes(packages.package_id)
          ? false
          : true) ||
      (not_for_package.length === 0
        ? false
        : not_for_package.length > 0 &&
            !not_for_package.includes(packages.package_id)
          ? false
          : true)
    )
  }

  // display coupon not applicable message
  const couponNotApplicable = (packages: any) => {
    return (
      isCouponNotApplicable(packages) && (
        <span>{t.rich("couponNotApplicable", { br: () => br() })}</span>
      )
    )
  }

  // check if discount display condition is met
  const discountDisplayCondition = (packages: any) => {
    return (
      !isCouponNotApplicable(packages) &&
      packages.point + calculateDiscountPoint(packages) !==
        (packages.price - calculateDiscountPrice(packages)) / 2 &&
      packages.price !== calculateDiscountPrice(packages)
    )
  }

  // http://redmine.vc/issues/15605
  const eventBonusHandler = (
    packages: any,
    promoType: number,
    disc: number,
  ) => {
    // http://redmine.vc/issues/16263
    // Multiply the bonus point amount by $2 to get the USD value,
    return ((pointBonusHandler(
      packages.point,
      packages.price,
      promoType,
      disc,
    ) -
      (packages.base_pt - packages.price / 2)) *
      2) as number
  }

  const isEventBonus = (packages: any) => {
    return (
      isEvent &&
      packages.price > CAMPAIGN.purchaseBonus.minPriceExclusive &&
      packages.price < CAMPAIGN.purchaseBonus.maxPriceExclusive
    )
  }
  // Purchase list: member/purchasePoints/page.tsx getPurchaseList (206: member206PurchaseListForUser, super HR: superHighRollerPurchaseForViewport)
  return (
    <main id="purchase-page">
      <div className="container-pkg">
        <div className="heading-sec">
          <h1>{t("heading")}</h1>
        </div>

        <CountdownTime isEvent={isEvent} timer={timer} locale={locale} t={t} />

        <div className="coupon-code-sec">
          <Link
            onSetInactive={() => setVisible(true)}
            activeClass="active"
            className="show"
            to="show"
            spy={true}
            smooth={true}
            duration={500}
          >
            <label className="label">
              <span className="label-text">{t("ptBalance")}</span>
              <span className="label-text-alt">
                {balance ? balance + " pt" : "0 pt"}
              </span>
            </label>
          </Link>

          {promoData && promoData.available_promo_count > 0 && (
            <div className="select-wrapper">
              <select
                onChange={onSelectHandle}
                name="promo-code-select"
                defaultValue={affPromoCode ? "-2" : index}
              >
                {promoData.available_promo.map((data, index) => (
                  <option key={index} value={index}>
                    {promoValue(promoData.available_promo[index])}
                  </option>
                ))}
                <option value={-2}>{t("typeCode")}</option>
                <option value={-1}>{t("noCode")}</option>
              </select>
            </div>
          )}

          {((promoData && promoData.available_promo_count === 0) ||
            String(index) === "-2" ||
            String(promoData).includes("error")) && (
            <div className="coupon-input-sec">
              <input
                className="join-item"
                placeholder={t("promoCode")}
                onChange={(e) => setPromoCode(e.target.value)}
                type="text"
                value={promoCode}
              />
              <button
                className="btn-action btn-apply"
                onClick={() => promoBtnHandle()}
              >
                {t("apply")}
              </button>
              <button
                className="btn-reset"
                onClick={() => {
                  setPromoCode("")
                  setPromoCoupon({})
                  setPromoType(0)
                  setDisc(0)
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          )}

          {promoType !== 0 && (couponDetail.open || String(index) === "-2") && (
            <p className="coupon-description-sec">
              {t.rich(`couponType${promoType}`, {
                br: () => br(),
                val: couponDetail.rate,
              })}
              <br />
              {t.rich("expire", { val: couponDetail.expire })}
            </p>
          )}
        </div>

        <Popup
          isOpen={isOpen}
          onRequestClose={ToggleModal}
          title={title}
          btn1={btn1}
          btn2={btn2}
          btn1str={btn1str}
          btn2str={btn2str}
          loading={loading}
          openD2PlinkBool={openD2PlinkBool}
          onBtn1Click={(e) => {
            e.stopPropagation()
            e.preventDefault()
            if (openD2PlinkBool) {
              openD2Plink(e)
            }
            if (proceedBool) {
              Proceed()
            }
          }}
          showDxplusInfo={showDxplusInfo && !whitelabel?.site?.whitelabel}
          onNotInterested={handleNotInterested}
          t={t}
        />

        <div className="card-sec-pkg">
          {_PURCHASE_LIST.map((packages, index) =>
            index === 3 ? (
              <Link
                onSetActive={() => setVisible(false)}
                activeClass="active"
                className="hide"
                to="hide"
                spy={true}
                smooth={true}
                duration={500}
                key={index}
              >
                <PurchaseCard
                  packages={packages}
                  key={index}
                  isEventBonus={isEventBonus}
                  displayPoint={displayPoint}
                  displayPrice={displayPrice}
                  couponNotApplicable={couponNotApplicable}
                  discountDisplayCondition={discountDisplayCondition}
                  pointBonusHandler={pointBonusHandler}
                  promoType={promoType}
                  disc={disc}
                  locale={locale}
                  t={t}
                  purchaseBtnHandle={purchaseBtnHandle}
                  eventBonusHandler={eventBonusHandler}
                />
              </Link>
            ) : (
              <PurchaseCard
                packages={packages}
                key={index}
                isEventBonus={isEventBonus}
                displayPoint={displayPoint}
                displayPrice={displayPrice}
                couponNotApplicable={couponNotApplicable}
                discountDisplayCondition={discountDisplayCondition}
                pointBonusHandler={pointBonusHandler}
                promoType={promoType}
                disc={disc}
                locale={locale}
                t={t}
                purchaseBtnHandle={purchaseBtnHandle}
                eventBonusHandler={eventBonusHandler}
              />
            ),
          )}

          {locale === "en" && (
            <p className="epoch-sec">
              Please visit our authorized sales agent
              <a href="https://www.epoch.com" target="_blank" className="mx-1">
                www.epoch.com
              </a>
            </p>
          )}
        </div>
      </div>

      {/* Swipe Down Icon */}
      {visible && (
        <a
          className="scroll"
          href="#next-section"
          onClick={() => scroll.scrollMore(850)}
        >
          {t("swipe_down")}
          <span></span>
        </a>
      )}

      {/* footnotes section */}
      <div className="footnotes-sec">
        <div className="container-pkg">
          <p>{t("unablePurchase")}</p>

          <ul>
            <li>
              {t("cardLimit")}
              <br />
              {t.rich("useOtherCard", {
                ahref: (chunks) => (
                  <a
                    href={
                      whitelabel?.site?.whitelabel
                        ? `${process.env.NEXT_PUBLIC_WL_PAY_URL}${locale === "ja" ? "ja" : "en"}/card`
                        : `${process.env.NEXT_PUBLIC_D2P_URL}/account/card?NetiFL=1&lang=${locale === "ja" ? "jp" : locale}`
                    }
                    target="_blank"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </li>
            <li>
              {t("fraudPrevention")}
              <br />
              {t("settlement")}
              <a
                href={
                  whitelabel?.site?.whitelabel
                    ? locale === "ja"
                      ? `${process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_JA_URL}`
                      : process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_EN_URL
                    : `${process.env.NEXT_PUBLIC_SETTLEMENT_URL}`
                }
                target="_blank"
              >
                {t("here")}
              </a>
              {t("contactUs")}
            </li>
          </ul>
        </div>
      </div>
    </main>
  )
}

//developer note , please ignore below this line

/* JA			
PackageID	GoodsID	 Price	Points
20044306	20046516	30	15
20044316	20046526	60	31
20044326	20046536	120	63
20044336	20046546	250	140
20044346	20046556	500	290
20044356	20046566	1000	590
EN			
PackageID	GoodsID	 Price	Points
20046526	20048816	30	15
20046536	20048826	60	31
20046546	20048836	120	63
20046556	20048846	250	140
20046566	20048856	500	290
20046576	20048866	1000	590 */

/* 
  useEffect(() => {
    (async () => {
      const balance = await getUserPointsHandle(loginUser.master_user_id);
    })();
  },[]);
   */
