"use client"

import { Link } from "@/app/lib/navigation"
import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import { mileageCalc } from "@/app/util/mileage"
import { UserType, UserMileagePromoType } from "@/types/user"
import { PROMO_VIEWER } from "@/app/conf/config"
import ReactModal from "react-modal"
import { customStyles } from "./style"
import "./mileage-exchange.scss"
import "@/app/assets/scss/components/_exchange.scss"
import { setCookie } from "@/app/lib/util"

export default function MileageExchange({
  locale,
  loginUser,
  currentMileage,
  mileagePromo,
  whitelabel,
  getMileageBalance,
  exchangeMileage,
}: {
  locale: string
  loginUser: UserType
  currentMileage: number
  mileagePromo: UserMileagePromoType
  whitelabel: any
  getMileageBalance: Function
  exchangeMileage: Function
}) {
  const t = useTranslations("MileageExchange")
  const ws = (chunks: any) => (
    <span className="whitespace-nowrap">{chunks}</span>
  )

  const [submit, setSubmit] = useState(false)
  const [curMileage, setCurrentMileage] = useState(currentMileage)
  const [mileage, setMileage] = useState(Math.floor(currentMileage))
  const [point, setPoint] = useState(0)
  const [openModal, setOpenModal] = useState<boolean>(false)
  const [showButton, setShowButton] = useState<boolean>(false)
  const [dialog, setDialog] = useState<React.ReactNode>(null)

  useEffect(() => {
    ReactModal.setAppElement("#mileage-exchange-page")
  }, [])

  const MileageModal = () => {
    return (
      <ReactModal
        style={customStyles}
        isOpen={openModal}
        onRequestClose={() => {
          setOpenModal(!openModal)
          setSubmit(false)
        }}
        className={"auto-fades-dialog-sec"}
        shouldReturnFocusAfterClose={false}
      >
        <ModalContent />
      </ReactModal>
    )
  }

  const ModalContent = () => {
    return (
      <div className="overlay">
        <div className="dialog">
          <div>{dialog}</div>
          {showButton ? (
            <>
              <div>&nbsp;</div>
              <div className="dialog-button-sec">
                <button
                  // style={alertStyles.buttonStyle}
                  onClick={() => confirmMileage()}
                >
                  {t("Yes")}
                </button>
                <button
                  // style={alertStyles.buttonStyle}
                  onClick={() => {
                    setDialog(t("90015"))
                    setSubmit(false)
                    setShowButton(false)
                  }}
                >
                  {t("No")}
                </button>
              </div>
            </>
          ) : (
            <>
              <div>&nbsp;</div>
              <div className="dialog-button-sec">
                <button
                  // style={alertStyles.buttonStyle}
                  onClick={() => setOpenModal(false)}
                >
                  {t("Close")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  const confirmMileage = async () => {
    const { result, errorCode } = await exchangeMileage(mileage)
    if (result) {
      const new_mileage = Math.floor(await getMileageBalance(false))
      _setMileageandPoint(new_mileage)
      setCurrentMileage(new_mileage)
      setDialog(t.rich("00000", { points: errorCode }))
    } else {
      // there is no errorCode for double click in 5 sec
      if (errorCode) {
        setDialog(t.rich(errorCode, { br: () => <br /> }))
      }
    }
    setSubmit(false)
    setShowButton(false)
  }

  const _setMileageandPoint = (mileage: number) => {
    setMileage(mileage)
    setPoint(mileageCalc(mileage, loginUser.user_type as number))
  }

  const updateExchangeMileage = (e: any) => {
    if (!isNaN(Number(e.target.value))) {
      _setMileageandPoint(Number(e.target.value))
    }
  }

  const submitForm = async () => {
    setOpenModal(true)

    // validation check
    if (loginUser.user_type === PROMO_VIEWER) {
      setDialog(t("90009"))
      return false
    }

    if (currentMileage < 100) {
      setDialog(t("90010"))
      return false
    }

    if (!Number.isInteger(Number(mileage))) {
      setDialog(t("90012"))
      return false
    } else if (Number(mileage) < 100) {
      setDialog(t("90011"))
      return false
    }

    if (Number(mileage) > Number(currentMileage)) {
      setDialog(t("90013"))
      return false
    }

    // disable the submit button
    setSubmit(true)

    setDialog(
      <>
        {mileage}
        {t.rich("90014", { br: () => <br /> })}
      </>,
    )

    setShowButton(true)
  }

  // https://giganik.atlassian.net/browse/VCVWMR-348
  // set the newVCMobSite cookie value = “opt_in”
  const goToMailbox = async (event: Event | any) => {
    await setCookie("newVCMobSite", "opt_in")
  }

  useEffect(() => {
    setPoint(mileageCalc(mileage, loginUser.user_type as number))

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <main id="mileage-exchange-page" className="exchange-sec">
      <MileageModal />
      {whitelabel?.site?.whitelabel ? null : (
        <nav className="sub-navigation">
          <ul>
            <li>
              <Link href="/member/pointsRewards">
                {/* 消費ポイント特典 */}
                {t("PointRewards")}
              </Link>
            </li>
            <li className="selected">
              {/* マイレージ */}
              {t("Mileage")}
            </li>
          </ul>
        </nav>
      )}

      <div className="heading-sec">
        <h1>{t("MileageProgram")}</h1>
        <p className="subtitle-sec">
          {t("100miles=1point")} {t("Redeemablefrom100miles")}
        </p>
      </div>

      <section className="exchange-convert-sec">
        <div className="container-form">
          <div className="exchange-table-sec">
            <div className="exchange-table-row">
              <span className="label">{t("TotalMiles")}</span>
              <span className="amount">
                {curMileage.toFixed(2)} {t("Miles")}
              </span>
            </div>

            <div className="exchange-table-row">
              <span className="label">
                {/* 交換マイル : */}
                {t("MilestoRedeem")}
              </span>

              <div className="amount">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Type here"
                  className="amount input-bordered"
                  value={mileage}
                  onChange={updateExchangeMileage}
                />

                <span className="prefix">{t("Miles")}</span>
              </div>
            </div>

            <div className="exchange-table-row result">
              <span className="label">
                {/* 交換ポイント数 : */}
                {t("PointstoReceive")}
              </span>
              <span className="amount">
                {point} {t("PT")}
              </span>
            </div>
          </div>

          <button className="btn-action" onClick={submitForm} disabled={submit}>
            {/* ポイントに交換する */}
            {t("RedeemPoints")}
          </button>

          <div className="rewards-info-sec" aria-label="マイル交換特典">
            <div className="reward-option left-side-sec">
              <h3 className="animate-glow glow-text">
                {/* 500マイル交換特典 */}
                {t.rich("500MilesBonus", { span: ws })}
                <i>
                  {/* 20％増し */}
                  {t("20%Extra")}
                </i>
              </h3>

              <p>
                {/* 通常5ポイント */}
                {t("Std5PTBack")}
                <i className="fa-solid fa-chevron-down"></i>
                {/* 6ポイント還元 */}
                {t("6PTBack")}
              </p>
            </div>

            <hr className="divider" aria-hidden="true" />

            <div className="reward-option right-side-sec">
              <h3 className="animate-glow glow-text">
                {/* 1000マイル交換特典 */}
                {t.rich("1000MilesBonus", { span: ws })}
                <i>
                  {/* 50％増し */}
                  {t("50%Extra")}
                </i>
              </h3>
              <p>
                {/* 通常10ポイント */}
                {t("Std10PTBack")}
                <i className="fa-solid fa-chevron-down"></i>
                {/* 15ポイント還元 */}
                {t("15PTBack")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/*
  {
  "user_id": 60245498,
  "edit_profile": null,
  "complete_profile": null,
  "upload_avatar": 123445324,
  "send_first_mail": null,
  "verify_notificaiton_mail": null,
  "add_favorite": 123477699,
  "post_pf_review": null,
  "date_claimed": "2024-11-28T08:11:17.000Z",
  "consecutive_count": 1,
  "date_created": "2022-09-03T12:32:00.000Z",
  "date_modified": "2024-11-28T08:13:33.000Z"
} 
*/}

      <section className="exchange-bonus-sec">
        <div className="container-form">
          <div className="mileage-bonus-list-sec">
            <h2 className="animate-glow glow-text">
              {/* ボーナスマイル獲得のチャンスが５つ！ */}
              {t.rich(whitelabel?.site?.whitelabel ? "WL5Ways" : "5Ways", {
                span: ws,
              })}
            </h2>

            {whitelabel?.site?.whitelabel ? null : (
              <p>
                {/* 下記の５つの項目は、より楽しくDXライブをご利用いただくためにご紹介させていただいております。<br /><br />
            ぜひ全ての項目をクリアして、ボーナスマイルをゲットして下さい！ */}
                {/* Here are 5 ways to enjoy DX Live even more! <br />
            Complete each item below and earn extra bonus miles! <br />
            Try to complete all tasks to maximize your miles. */}
                {t.rich("desc1", { br: () => <br /> })}
              </p>
            )}

            <ul>
              {whitelabel?.site?.whitelabel ? null : (
                <li
                  className={
                    mileagePromo?.send_first_mail ? "bonus-earned" : ""
                  }
                >
                  <i className="fa-solid fa-badge-check"></i>
                  <a
                    onClick={goToMailbox}
                    href={
                      locale === "ja"
                        ? `${process.env.NEXT_PUBLIC_MAILBOX_URL}`
                        : `${process.env.NEXT_PUBLIC_EN_PC_SITE_URL}/mailbox`
                    }
                  >
                    <span className="label">
                      {/* 女の子へのメール送信 */}
                      {t("SendaDXMail")}
                    </span>
                    <div className="bonus-point-sec">
                      <span>
                        <i>
                          {/* 100マイル */}
                          100{t("Miles")}
                        </i>
                      </span>
                      {/* (初回のみ) */}
                      {t("Firsttimeonly")}
                    </div>
                  </a>
                </li>
              )}

              <li className={mileagePromo?.add_favorite ? "bonus-earned" : ""}>
                <i className="fa-solid fa-badge-check"></i>
                <Link href="/member/favorite">
                  {/* お気に入りへ追加 */}
                  <span className="label">{t("AddaPerformer")}</span>
                  <div className="bonus-point-sec">
                    <span>
                      <i>
                        {/* 20マイル */}
                        20{t("Miles")}
                      </i>
                    </span>
                    {/* (初回のみ) */}
                    {t("Firsttimeonly")}
                  </div>
                </Link>
              </li>

              <li className={mileagePromo?.upload_avatar ? "bonus-earned" : ""}>
                <i className="fa-solid fa-badge-check"></i>
                <Link href="/member/profile">
                  {/* プロフィール写真のアップロード */}
                  <span className="label">{t("UploadPicture")}</span>
                  <div className="bonus-point-sec">
                    <span>
                      <i>
                        {/* 200マイル */}
                        200{t("Miles")}
                      </i>
                    </span>
                    {/* (初回のみ) */}
                    {t("Firsttimeonly")}
                  </div>
                </Link>
              </li>

              <li
                className={mileagePromo?.complete_profile ? "bonus-earned" : ""}
              >
                <i className="fa-solid fa-badge-check"></i>
                <Link href="/member/profile">
                  {/* プロフィールの完成 */}
                  <span className="label">{t("CompleteProfile")}</span>
                  <div className="bonus-point-sec">
                    <span>
                      <i>
                        {/* 500マイル */}
                        500{t("Miles")}
                      </i>
                    </span>
                    {/* (初回のみ) */}
                    {t("Firsttimeonly")}
                  </div>
                  <small>
                    {/* プロフ写真のアップロードと全項目の設定・記入が必要です */}
                    {t("desc2")}
                  </small>
                </Link>
              </li>

              <li className={"bonus-earned"}>
                <i className="fa-solid"></i>
                <div className="bonus-plain">
                  {/* 推薦文を書く */}
                  <span className="label">{t("WriteaReview")}</span>
                  <div className="bonus-point-sec">
                    <small>
                      {/* プロフ写真のアップロードと全項目の設定・記入が必要です */}
                      {t("desc5")}
                    </small>
                  </div>
                </div>
              </li>

              {locale === "ja" && (
                <li className={"bonus-earned"}>
                  <i className="fa-solid"></i>
                  <div className="bonus-plain">
                    {/* 連日でチャットをする */}
                    <span className="label">{t("ChatConsecutive")}</span>
                    <ul>
                      <li>
                        {/* 3日以上連続で有料でチャットをする
                    10マイル(１日につき0.2ポイント以上) */}
                        {/*Chat 3+ consecutive days with paid chat:
                    <br />
                    10 Miles (minimum 0.5 points per day)*/}
                        {t.rich("desc3", { br: () => <br /> })}
                      </li>
                      <li>
                        {/* 5日目毎(5日、15日、25日・・・)にマイル増量 50マイル */}
                        {t("Every5thday")}
                      </li>
                      <li>
                        {/* 10日毎にマイル増量 100マイル */}
                        {t.rich("Every10thday", { span: ws })}
                      </li>
                    </ul>
                  </div>
                </li>
              )}
            </ul>

            <h2 className="animate-glow glow-text">
              {/* マイレージサービスとは？ */}
              {t("WhatIstheMileage")}
            </h2>

            <p>
              {/* チャットウィンドウ内でご利用いただけるすべてのポイントに応じてマイルが加算されます。<br />

            マイレージを貯めるとチャットポイントと交換することが出来ます。<br />

            (※2017年1月18日以降、マイルは有効期限なくご利用いただけるようになりました。)<br /><br />

            マイル積算率：<br />
            一般会員は1ポイント消費につき <strong>1.0</strong>マイル<br />
            VIP会員は1ポイント消費につき <strong>2.0</strong>マイル */}
              {/* Besides Bonus Miles above, miles are accumulated based on all points
            used within the chat window. Earn mileage to redeem for chat points! */}
              {t.rich("desc4", {
                br: () => <br />,
                strong: (chunks) => <strong>{chunks}</strong>,
              })}
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
