/* eslint-disable @next/next/no-async-client-component */
"use client"
import { useTranslations } from "next-intl"
import "./vw-profile.scss"
import { ViewerType } from "@/types/viewer"
import { useEffect, useRef, useState } from "react"
import DOMPurify from "isomorphic-dompurify"
import ReactModal from "react-modal"
import ScreennamePicker from "@/app/components/screenNamePicker/screenNamePicker"
import { alertStyles } from "./style"

export default function ProfileContent({
  locale,
  user_name,
  viewer,
  living_area,
  marriage_status,
  income,
  language,
  btnSaveHandle,
  saveImage,
  changeScreenName,
  addNewScreenName,
}: {
  locale: string
  user_name: string
  viewer: ViewerType
  living_area: any
  marriage_status: any
  income: any
  language: any
  btnSaveHandle: (saveParams: any, deleteParams: any, userParams: {}) => {}
  saveImage: (imageFile: any) => {}
  changeScreenName: Function
  addNewScreenName: Function
}) {
  console.log("viewer", viewer)
  // console.log("living_area", living_area)
  // console.log("marriage_status", marriage_status)
  // console.log("income", income)
  // console.log("lang", language)
  const t = useTranslations("Profile")
  const [alert, setAlert] = useState<boolean>(false)
  const [succeed, setSucceed] = useState<boolean>(true)
  const [dialog, setDialog] = useState<string>("")
  const [isNames, setIsNames] = useState<boolean>(true)
  const [isAge, setIsAge] = useState<boolean>(true)
  const [isDay, setIsDay] = useState<boolean>(true)
  const [isArea, setIsArea] = useState<boolean>(true)
  const [isMarriage, setIsMarriage] = useState<boolean>(true)
  const [isSalary, setIsSalary] = useState<boolean>(true)
  const [isLang, setIsLang] = useState<boolean>(true)
  const [names, setNames] = useState(
    viewer && viewer.nicknames ? [{ nicknames: viewer.nicknames }] : [],
  )
  const [age, setAge] = useState(
    viewer && viewer.age ? [{ age: viewer.age }] : [],
  )
  const [msg, setMsg] = useState(
    viewer && viewer.message ? [{ message: viewer.message }] : [],
  )
  const [day, setDay] = useState(
    viewer && viewer.dob_day ? [{ dob_day: viewer.dob_day }] : [],
  )
  const [month, setMonth] = useState(
    viewer && viewer.dob_month ? [{ dob_month: viewer.dob_month }] : [],
  )
  const [area, setArea] = useState(living_area ? living_area : [])
  const [marriage, setMarriage] = useState(
    marriage_status ? marriage_status : [],
  )
  const [salary, setSalary] = useState(income ? income : [])
  const [lang, setLang] = useState(language ? language : [])

  const [uploading, setUploading] = useState<boolean>(false)
  const [img, setImg] = useState<string>(
    `url("${
      process.env.NEXT_PUBLIC_IMAGE_URL
    }/WebArchive/Viewers/${user_name}/thumbs/LinkedImage.jpg?${new Date().getTime()}")`,
  )
  const onSelectName = (e: any) =>
    setNames([{ nicknames: e.target.value.trim() }])
  const onSelectMsg = (e: any) => setMsg([{ message: e.target.value.trim() }])
  const onSelectAge = (e: any) => setAge([{ age: e.target.value }])
  const onSelectDay = (e: any) => setDay([{ dob_day: e.target.value }])
  const onSelectMonth = (e: any) => setMonth([{ dob_month: e.target.value }])
  const onSelectArea = (e: any) =>
    setArea([
      { category_id: Number(e.target.value), category_domain: "living_area" },
    ])
  const onSelectMarriage = (e: any) =>
    setMarriage([
      {
        category_id: Number(e.target.value),
        category_domain: "marriage_status",
      },
    ])
  const onSelectSalary = (e: any) =>
    setSalary([
      { category_id: Number(e.target.value), category_domain: "income" },
    ])
  const onSelectLang = (e: any) =>
    setLang([
      { category_id: Number(e.target.value), category_domain: "language" },
    ])

  const [deleteParams, setDeleteParams] = useState([
    ...area,
    ...marriage,
    ...salary,
    ...lang,
  ])

  const btnClickHandle = async () => {
    const saveParams = [...area, ...marriage, ...salary, ...lang]
    const userParams = [...names, ...age, ...msg, ...day, ...month]
    console.log("saveParams", saveParams)
    console.log("userParams", userParams)

    setIsNames(names.length !== 0 && names[0].nicknames ? true : false)
    setIsAge(age.length !== 0 && age[0].age ? true : false)
    setIsDay(day.length !== 0 && day[0].dob_day ? true : false)
    setIsArea(area.length !== 0 && area[0].category_id ? true : false)
    setIsMarriage(
      marriage.length !== 0 && marriage[0].category_id ? true : false,
    )
    setIsSalary(salary.length !== 0 && salary[0].category_id ? true : false)
    setIsLang(lang.length !== 0 && lang[0].category_id ? true : false)
    if (
      names.length !== 0 &&
      names[0].nicknames &&
      age.length !== 0 &&
      age[0].age &&
      day.length !== 0 &&
      day[0].dob_day &&
      area.length !== 0 &&
      area[0].category_id &&
      marriage.length !== 0 &&
      marriage[0].category_id &&
      salary.length !== 0 &&
      salary[0].category_id &&
      lang.length !== 0 &&
      lang[0].category_id
    ) {
      const res = await btnSaveHandle(saveParams, deleteParams, userParams)
      console.log("res======", res)
      setSucceed(res as boolean)
    } else {
      const element = document.getElementById("profile-page")
      element?.scrollIntoView({
        behavior: "smooth",
      })
    }
    setAlert(true)
  }

  const [imageObject, setImageObject] = useState({
    imagePreview: "" as any,
    imageFile: "" as any,
    imageName: "" as any,
    imageSize: "" as any,
  })

  const handleFileInput = useRef(null) as any
  // const handleClick = () => {
  //   console.log("handleFileInput.current", handleFileInput.current)
  //   handleFileInput.current.click()
  //   console.log("handleClick imageObject", imageObject)
  // }

  const handleImageChange = async (event: any) => {
    // console.log("event.target.files[0]", event.target.files[0])
    setUploading(true)
    setImageObject({
      imagePreview: URL.createObjectURL(event.target.files[0]),
      imageFile: event.target.files[0],
      imageName: event.target.files[0].name,
      imageSize: event.target.files[0].size,
    })
    let bodyFormData = new FormData()
    bodyFormData.append("photo", event.target.files[0])
    const res = await saveImage(bodyFormData)
    if (res) {
      setUploading(false)
      setImg(
        `url("${
          process.env.NEXT_PUBLIC_IMAGE_URL
        }/WebArchive/Viewers/${user_name}/thumbs/LinkedImage.jpg?${new Date().getTime()}")`,
      )
    }

    setImageObject({
      imagePreview: "" as any,
      imageFile: "" as any,
      imageName: "" as any,
      imageSize: "" as any,
    })
  }

  useEffect(() => {
    ReactModal.setAppElement("#profile-page")

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    console.log("isArea", isArea)
    if (
      !isNames ||
      !isAge ||
      !isDay ||
      !isArea ||
      !isMarriage ||
      !isSalary ||
      !isLang
    ) {
      setDialog(t("MissingData"))
    } else {
      if (succeed) {
        setDialog(t("Updated"))
      } else {
        setDialog(t("DBFailed"))
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [succeed, isNames, isAge, isDay, isArea, isMarriage, isSalary, isLang])

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [alert])

  const Alert = () => {
    return (
      <ReactModal
        //@ts-expect-error: Unreachable code error
        style={alertStyles}
        isOpen={alert}
        onRequestClose={() => setAlert(!alert)}
        className={"auto-fades-dialog-sec"}
        shouldReturnFocusAfterClose={false}
      >
        {/* <i className="fa-solid fa-circle-check"></i> */}
        {dialog}
      </ReactModal>
    )
  }

  // Screen Name Picker
  const [screenNames, setScreenNames] = useState([])
  const [isScreenNamePickerOpen, setIsScreenNamePickerOpen] = useState(false)

  const openScreenNamePicker = async () => {
    // http://redmine.vc/issues/16545
    // use fetch api instead of getScreenNames
    const response = await fetch("/api/profile/screenName")
    const screenNames = await response.json()
    setScreenNames(screenNames)
    setIsScreenNamePickerOpen(true)
  }

  const closeScreennamePicker = () => {
    setScreenNames([])
    setIsScreenNamePickerOpen(false)
  }

  return (
    <main id="profile-page">
      <div className="container-form">
        <Alert />
        {isScreenNamePickerOpen && (
          <ScreennamePicker
            user_name={user_name}
            screenNames={screenNames}
            openScreenNamePicker={openScreenNamePicker}
            closeScreennamePicker={closeScreennamePicker}
            changeScreenName={changeScreenName}
            addNewScreenName={addNewScreenName}
          />
        )}
        <div className="heading-sec">
          <h1>{t("MyProfile")}</h1>
        </div>
        {/* <form> */}

        <div
          className={
            user_name ? "profile-img-sec" : "profile-img-sec error-sec"
          }
        >
          <label className="profile-uploader" style={{ backgroundImage: img }}>
            {!!uploading && <i className="fas fa-spinner fa-pulse"></i>}
            <span className="icon-camera">
              <i className="fa-regular fa-camera"></i>
            </span>
            <input
              style={{ display: "none" }}
              type="file"
              accept="capture=camera,image/*"
              ref={handleFileInput}
              onChange={handleImageChange}
            />
          </label>

          <span
            className="error-text-profile"
            style={{
              display: user_name ? "none" : "",
            }}
          >
            <i className="fa-solid fa-circle-exclamation"></i>
            {t("UploadYourProfilePicture")}
          </span>

          <p>
            {t.rich("YourOwnPics", { br: () => <br /> })}
            {/* <br /> */}
            {/* {t("AsProfilePicture")} */}
          </p>
          {/* <span className="error-text-profile">プロフィール画像をアップロードしてください。</span> */}
        </div>

        <section className="vw-info-sec form-sec form-sec-profile">
          <div className="form-group">
            <label>{t("ScreenName")}</label>
            <div className="btn-wrapper">
              <button
                type="button"
                className="sn-btn"
                onClick={openScreenNamePicker}
              >
                {user_name}
              </button>
            </div>
          </div>
          <div className={`form-group ${!isNames && "error-sec"}`}>
            <label>{t("Nickname")}</label>
            <input
              placeholder={t("FillInYourNickname")}
              defaultValue={names[0] && DOMPurify.sanitize(names[0].nicknames)}
              onChange={onSelectName}
              maxLength={15}
            ></input>
            <span
              className="errorSec error-text"
              style={{
                display: isNames ? "none" : "",
              }}
            >
              <i className="fa-solid fa-circle-exclamation"></i>
              {t("PleaseFillInYourNickname")}
            </span>
          </div>

          <div className={`form-group ${!isAge && "error-sec"}`}>
            <label>{t("Age")}</label>
            <div className="select-wrapper">
              <select
                name="age"
                defaultValue={viewer && viewer.age ? viewer.age : ""}
                onChange={onSelectAge}
              >
                <option value={""} disabled hidden>
                  {t("SelectYourAge")}
                </option>
                <option value="18">１８～２５{t("Years")}</option>
                <option value="26">２６～３５{t("Years")}</option>
                <option value="36">３６～４５{t("Years")}</option>
                <option value="46">４６～５５{t("Years")}</option>
                <option value="56">５６～６５{t("Years")}</option>
                <option value="66">６６～７５{t("Years")}</option>
                <option value="76">７６{t("Older")}</option>
                <option value="1">{t("N/A")}</option>
              </select>
            </div>

            <span
              className="error-text"
              style={{
                display: isAge ? "none" : "",
              }}
            >
              <i className="fa-solid fa-circle-exclamation"></i>
              {t("SelectYourAge")}
            </span>
          </div>

          <div className={`form-group ${!isArea && "error-sec"}`}>
            <label>{t("YourLocation")}</label>
            {locale === "ja" ? (
              <div className="select-wrapper">
                <select
                  name="living_area"
                  defaultValue={
                    living_area && living_area[0]
                      ? living_area[0].category_id
                      : ""
                  }
                  onChange={onSelectArea}
                >
                  <option value={""} disabled hidden>
                    {t("SelectYourResidence")}
                  </option>
                  <option value="2347">沖縄</option>
                  <option value="2348">北海道</option>
                  <option value="2349">東北</option>
                  <option value="2350">関東</option>
                  <option value="2351">中部</option>
                  <option value="2352">関西</option>
                  <option value="2353">中国</option>
                  <option value="2354">四国</option>
                  <option value="2355">九州</option>
                  <option value="2357">無回答</option>
                  <option value="2399">海外</option>
                </select>
              </div>
            ) : (
              <div className="select-wrapper">
                <select
                  name="living_area"
                  defaultValue={
                    living_area && living_area[0]
                      ? living_area[0].category_id
                      : ""
                  }
                  onChange={onSelectArea}
                >
                  <option value={""} disabled hidden>
                    {t("SelectYourResidence")}
                  </option>
                  <option value="2400">{t("NorthAmerica")}</option>
                  <option value="2451">{t("SouthAmerica")}</option>
                  <option value="2500">{t("Europe")}</option>
                  <option value="2600">{t("Asia")}</option>
                  <option value="2357">{t("Other")}</option>
                </select>
              </div>
            )}
            <span
              className="error-text"
              style={{
                display: isArea ? "none" : "",
              }}
            >
              <i className="fa-solid fa-circle-exclamation"></i>
              {t("SelectYourResidence")}
            </span>
          </div>

          <div className={`form-group ${!isMarriage && "error-sec"}`}>
            <label>{t("MaritalStatus")}</label>
            <div className="select-wrapper">
              <select
                name="marriage_status"
                defaultValue={
                  marriage_status && marriage_status[0]
                    ? marriage_status[0].category_id
                    : ""
                }
                onChange={onSelectMarriage}
              >
                <option value={""} disabled hidden>
                  {t("SelectYourMaritalStatus")}
                </option>
                <option value="3101">{t("Single")}</option>
                <option value="3102">{t("Married")}</option>
                <option value="3103">{t("Divorced")}</option>
                <option value="3109">{t("N/A")}</option>
              </select>
            </div>
            <span
              className="error-text"
              style={{
                display: isMarriage ? "none" : "",
              }}
            >
              <i className="fa-solid fa-circle-exclamation"></i>
              {t("SelectYourMaritalStatus")}
            </span>
          </div>

          <div className={`form-group ${!isSalary && "error-sec"}`}>
            <label>{t("AnnualIncome")}</label>
            <div className="select-wrapper">
              <select
                name="income"
                defaultValue={income && income[0] ? income[0].category_id : ""}
                onChange={onSelectSalary}
              >
                <option value={""} disabled hidden>
                  {t("SelectYourAnnualIncome")}
                </option>
                <option value="5000">{t("Under $50,000")}</option>
                <option value="5005">{t("$50,000 - $100,000")}</option>
                <option value="5010">{t("$100,000 - $200,000")}</option>
                <option value="5011">{t("$200,000 - $500,000")}</option>
                <option value="5012">{t("Over $500,000")}</option>
                <option value="5016">{t("NoIncome")}</option>
              </select>
            </div>
            <span
              className="error-text"
              style={{
                display: isSalary ? "none" : "",
              }}
            >
              <i className="fa-solid fa-circle-exclamation"></i>
              {t("SelectYourAnnualIncome")}
            </span>
          </div>

          <div className={`form-group ${!isDay && "error-sec"}`}>
            <label>{t("Birthday")}</label>

            <div className="date-of-birth-sec">
              <div className="select-wrapper">
                <select
                  name="dob_month"
                  defaultValue={
                    viewer && viewer.dob_month ? viewer.dob_month : ""
                  }
                  onChange={onSelectMonth}
                >
                  <option value={""} disabled hidden>
                    {t("MM")}
                  </option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                  <option value="7">7</option>
                  <option value="8">8</option>
                  <option value="9">9</option>
                  <option value="10">10</option>
                  <option value="11">11</option>
                  <option value="12">12</option>
                </select>
              </div>

              <span>
                <i className="fa-light fa-slash-forward"></i>
              </span>

              <div className="select-wrapper">
                <select
                  name="dob_day"
                  defaultValue={viewer && viewer.dob_day ? viewer.dob_day : ""}
                  onChange={onSelectDay}
                >
                  <option value={""} disabled hidden>
                    {t("DD")}
                  </option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                  <option value="7">7</option>
                  <option value="8">8</option>
                  <option value="9">9</option>
                  <option value="10">10</option>
                  <option value="11">11</option>
                  <option value="12">12</option>
                  <option value="13">13</option>
                  <option value="14">14</option>
                  <option value="15">15</option>
                  <option value="16">16</option>
                  <option value="17">17</option>
                  <option value="18">18</option>
                  <option value="19">19</option>
                  <option value="20">20</option>
                  <option value="21">21</option>
                  <option value="22">22</option>
                  <option value="23">23</option>
                  <option value="24">24</option>
                  <option value="25">25</option>
                  <option value="26">26</option>
                  <option value="27">27</option>
                  <option value="28">28</option>
                  <option value="29">29</option>
                  <option value="30">30</option>
                  <option value="31">31</option>
                </select>
              </div>
            </div>
            <span
              className="error-text"
              style={{
                display: isDay ? "none" : "",
              }}
            >
              <i className="fa-solid fa-circle-exclamation"></i>
              {t("SelectYourBirthday")}
            </span>
          </div>

          <div className={`form-group ${!isLang && "error-sec"}`}>
            <label>{t("Language")}</label>
            <div className="select-wrapper">
              <select
                name="language"
                defaultValue={
                  language && language[0] ? language[0].category_id : ""
                }
                onChange={onSelectLang}
              >
                <option value={""} disabled hidden>
                  {t("SelectLanguage")}
                </option>
                <option value="1002">{t("English")}</option>
                <option value="1005">{t("Français")}</option>
                <option value="1006">{t("Italiano")}</option>
                <option value="1007">{t("Spanish")}</option>
                <option value="1001">{t("Ja")}</option>
                <option value="1003">{t("ChineseSimplified")}</option>
                <option value="1009">{t("ChineseTaiwan")}</option>
              </select>
            </div>
            <span
              className="error-text"
              style={{
                display: isLang ? "none" : "",
              }}
            >
              {t("SelectLanguage")}
            </span>
          </div>

          <div className={"form-group"}>
            <label>{t("Message")}</label>
            <textarea
              placeholder={t("ShortMessage")}
              defaultValue={msg[0] && DOMPurify.sanitize(msg[0].message)}
              onChange={onSelectMsg}
              maxLength={1000}
            ></textarea>
            {/* <span
              className="error-text"
              style={{
                display: isMsg ? "none" : "",
              }}
            >
              {t("WriteShortMessage")}
            </span> */}
          </div>
        </section>

        <button className="btn-action" onClick={btnClickHandle}>
          {t("UpdateProfile")}
        </button>
        {/* </form> */}
      </div>
    </main>
  )
}
