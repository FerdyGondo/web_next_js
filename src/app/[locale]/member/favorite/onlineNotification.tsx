import { useNotificationContext } from "@/app/providers/notificationProvider"
import { validateEmail } from "@/app/util/validation"
import { UserType } from "@/types/user"
import { useTranslations } from "next-intl"
import { useState } from "react"
import ReactModal from "react-modal"
import { notificationAlertStyles } from "./style"
export default function OnlineNotification({
  user,
  setUser,
  getUserByID,
  setEmailAndLoginNotice,
  isWhitelabel,
  installUrl,
}: {
  user: UserType
  setUser: any
  getUserByID: () => {}
  setEmailAndLoginNotice: (
    notice_email: string,
    login_notice_flag: boolean,
  ) => {}
  isWhitelabel: boolean
  installUrl?: string | null
}) {
  const t = useTranslations("Notification")
  const tPwaBanner = useTranslations("pwaBanner")
  const [alert, setAlert] = useState<boolean>(false)

  const [error, setError] = useState<boolean>(false)
  const [email, setEmail] = useState<string>(
    user.notice_email ? user.notice_email : "",
  )
  const [check, setCheck] = useState<boolean>(
    user.login_notice_flag ? true : false,
  )
  const notificationContext = useNotificationContext()

  const Alert = () => {
    return (
      <ReactModal
        //@ts-expect-error: Unreachable code error
        style={notificationAlertStyles}
        isOpen={alert}
        onRequestClose={() => setAlert(!alert)}
        className={"auto-fades-dialog-sec"}
        shouldReturnFocusAfterClose={false}
      >
        {t("Updated")}
      </ReactModal>
    )
  }

  return (
    <div className="overlay" style={{ display: "" }}>
      <div className="dialog">
        <Alert />
        <h2>{t("OnlineSetting")}</h2>
        <p>{t("ReceiveNotification")}</p>
        {/* Redmine #16603: Notification App install CTA — below オンライン通知設定 */}
        {installUrl && (
          <div className="notification-install-cta">
            <p>{t("InstallCtaText")}</p>
            <button
              type="button"
              className="notification-install-cta-btn"
              onClick={() => window.open(installUrl, "_blank")}
            >
              {tPwaBanner("install")}
            </button>
          </div>
        )}
        {/* If the user gets an error when saving the email address, add the class name “error-sec” in the <label> tag below */}
        <label
          className={`form-control w-full max-w-xs ${error ? "error-sec" : null} `}
        >
          <div className="label">{t("NotificationEmail")}</div>
          <input
            type="text"
            placeholder={
              user.notice_email ? user.notice_email : t("EnterEmail")
            }
            defaultValue={user.notice_email ? user.notice_email : ""}
            className="input input-bordered w-full max-w-xs"
            onChange={(e) => setEmail(e.target.value.trim())}
          />
          {error && (
            <div className="label">
              <span className="exp_sec">{t("CheckEmail")}</span>
            </div>
          )}
        </label>
        {!isWhitelabel && (
          <div className="consent-checkbox">
            <input
              type="checkbox"
              id="consent"
              className="checkbox"
              defaultChecked={check}
              onChange={() => setCheck(!check)}
            />
            <label htmlFor="consent">{t("EnableNotification")}</label>
          </div>
        )}
        <div className="dialog-button-sec vertical">
          <button
            onClick={async () => {
              const valid_email = await validateEmail(email)
              if (valid_email) {
                const res = await setEmailAndLoginNotice(email, check)
                console.log("setEmailAndLoginNotice res", res)
                if (res) setAlert(true)
                setError(!res)
                setUser(await getUserByID())
              } else {
                setError(true)
              }
            }}
          >
            {t("Save")}
          </button>

          <button
            onClick={() => {
              notificationContext.toggleOpen()
            }}
            className="link-text"
          >
            {t("Close")}
          </button>
        </div>
      </div>
    </div>
  )
}
