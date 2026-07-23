"use client"

import { useTranslations } from "next-intl"
import { redirect, useRouter } from "@/app/lib/navigation"
import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { useLoginContext } from "@/app/providers/loginForm"
import { getFreeJoinFormUrl } from "@/app/util/purchase"
import { useIsInAppBrowser } from "@/app/util/inAppBrowser"
import {
  login as authenticate,
  finalizeUserAuthentication,
} from "@/app/[locale]/login/action"

const MAX_USERNAME_LENGTH = 200
const FAIL = "fail"
const SUCCESS = "success"
const ERROR_SSO_INVALID_CREDENTIALS = "invalid credentials"
const ERROR_SSO_MISSING_PARAM = "missing params"
const ERROR_SSO_INVALID_USERNAME_FORMAT = "invalid username format"
const ERROR_SSO_INVALID_PASSWORD_FORMAT = "invalid password format"
const ERROR_SSO_INVALID_SITE_DOMAIN = "invalid site domain format"
const ERROR_SSO_MANY_ATTEMPTS = `invalid credential for more than failed 6 times,  block for 30 minutes`
const ERROR_SSO_METHOD_NOT_ALLOWED = "Method Not Allowed"
const ERROR_SSO_BANNED_USER_ID = "banned user ID"
const ERROR_SSO_INVALID_CHARACTERS =
  "Invalid characters detected in request parameters"

export default function Login({
  locale,
  whitelabel,
}: {
  locale: string
  whitelabel: any
}) {
  const t = useTranslations("Login")
  const router = useRouter()
  const { redirectURL, closeLoginForm } = useLoginContext()
  const isInAppBrowser = useIsInAppBrowser()

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
      screen_name: "",
      master_user_id: 0,
      token: "",
    },
  })

  const [errorMessage, setErrorMessage] = useState("")
  const [screenNames, setScreenNames] = useState<any>([])
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  // http://redmine.vc/issues/16586
  // X or Line browser doesn't support window.open
  const [freeJoinUrl, setFreeJoinUrl] = useState<string>("")
  useEffect(() => {
    const fetchFreeJoinUrl = async () => {
      const url = await getFreeJoinFormUrl(locale)
      setFreeJoinUrl(url)
    }
    fetchFreeJoinUrl()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onSubmit = async (data: any) => {
    // to prevent double submission (synchronous guard)
    if (submittingRef.current) {
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      const response = await authenticate(data)

      if (response.status === FAIL) {
        if (response.message === ERROR_SSO_INVALID_CREDENTIALS) {
          setErrorMessage(t("error.ERROR_SSO_INVALID_CREDENTIALS"))
        }

        if (response.message === ERROR_SSO_MISSING_PARAM) {
          setErrorMessage(t("error.ERROR_SSO_MISSING_PARAM"))
        }

        if (response.message === ERROR_SSO_INVALID_USERNAME_FORMAT) {
          setErrorMessage(t("error.ERROR_SSO_INVALID_USERNAME_FORMAT"))
        }

        if (response.message === ERROR_SSO_INVALID_PASSWORD_FORMAT) {
          setErrorMessage(t("error.ERROR_SSO_INVALID_PASSWORD_FORMAT"))
        }

        if (response.message === ERROR_SSO_INVALID_SITE_DOMAIN) {
          setErrorMessage(t("error.ERROR_SSO_INVALID_SITE_DOMAIN"))
        }

        if (response.message === ERROR_SSO_MANY_ATTEMPTS) {
          setErrorMessage(t("error.ERROR_SSO_MANY_ATTEMPTS"))
        }

        if (response.message === ERROR_SSO_METHOD_NOT_ALLOWED) {
          setErrorMessage(t("error.ERROR_SSO_METHOD_NOT_ALLOWED"))
        }

        if (response.message === ERROR_SSO_BANNED_USER_ID) {
          setErrorMessage(t("error.ERROR_SSO_BANNED_USER_ID"))
        }

        if (response.message === ERROR_SSO_INVALID_CHARACTERS) {
          setErrorMessage(t("error.ERROR_SSO_INVALID_CHARACTERS"))
        }
      }

      if (response.status === SUCCESS && response.userId) {
        // check response.tags includes "dx"
        if (!response.tags.some((str) => str.includes("dx"))) {
          setErrorMessage(t("error.ERROR_SSO_INVALID_CREDENTIALS"))
          return
        }

        setValue("token", response.token)
        setValue("master_user_id", response.userId)

        // http://redmine.vc/issues/16545
        // use fetch api instead of getScreenNames
        const responseScreenNames = await fetch(
          `/api/profile/screenName?master_user_id=${response.userId}`,
        )
        const screenNames = await responseScreenNames.json()
        console.log(screenNames)

        // no user info matched with credentials
        if (screenNames.length === 0) {
          setErrorMessage(t("error.ERROR_SSO_INVALID_CREDENTIALS"))
          return
        }

        // user has one screen name
        if (screenNames.length === 1) {
          const token = await finalizeUserAuthentication(
            response.token,
            screenNames[0].user_name,
            response.userId,
          )
          finishLoginProcess()
        }

        // user has multiple screen name
        if (screenNames.length > 1) {
          // check user login with screenName or email
          const screenNameLogin = screenNames.find(
            (screenName: any) => screenName.user_name === data.email,
          )

          if (screenNameLogin === undefined) {
            // user login with email
            // display screenName picker
            setScreenNames(screenNames)
            // Set the first screen name as default
            setValue("screen_name", screenNames[0].user_name)
          } else {
            // user login with screenName
            const token = await finalizeUserAuthentication(
              response.token,
              screenNameLogin.user_name,
              response.userId,
            )
            finishLoginProcess()
          }
        }
        setErrorMessage("")
        setValue("email", "")
        setValue("password", "")
      }
    } finally {
      setIsSubmitting(false)
      submittingRef.current = false
    }
  }

  const onScreenNameSubmit = async (data: any) => {
    console.log("=== onScreenNameSubmit ===")
    console.log(data)
    const token = await finalizeUserAuthentication(
      data.token,
      data.screen_name,
      data.master_user_id,
    )
    console.log(token)
    finishLoginProcess()
  }

  const finishLoginProcess = () => {
    closeLoginForm()

    if (redirectURL) {
      redirect({ href: redirectURL, locale: locale })
    }

    router.refresh()
  }

  return (
    <>
      {screenNames.length > 1 ? (
        <>
          <h2 className="text-center">{t("snPicker")}</h2>
          <form
            onSubmit={handleSubmit(onScreenNameSubmit)}
            className="sn-picker-form"
          >
            {screenNames.map((screenName: any) => {
              return (
                <div key={screenName.user_id} className="radio-wrapper">
                  <label htmlFor={screenName.user_name}>
                    <input
                      {...register("screen_name")}
                      type="radio"
                      id={screenName.user_name}
                      value={screenName.user_name}
                      className="radio radio-primary"
                      required
                    />
                    <span>{screenName.user_name}</span>
                  </label>
                </div>
              )
            })}

            <button type="submit" className="btn-action">
              {t("snSubmit")}
            </button>
          </form>
        </>
      ) : (
        <>
          <h2 className="text-center">{t("signIn")}</h2>

          <form
            onSubmitCapture={(event) => {
              if (submittingRef.current) {
                event.preventDefault()
                event.stopPropagation()
              }
            }}
            onSubmit={handleSubmit(onSubmit)}
            className="login-form"
          >
            <div className="error-text">{errorMessage}</div>

            <div className="input-wrapper">
              <input
                {...register("email", {
                  maxLength: MAX_USERNAME_LENGTH, // 200
                  pattern: /(^[\x20-\x7f]+)$/i,
                })}
                id="email"
                placeholder={t("email")}
                required
                autoComplete="email"
                spellCheck="false"
                name="email"
                autoCapitalize="off"
              />
              {errors?.email && (
                <span className="text-xs text-red-500 mt-1 block">
                  {t("invalidEmail")}
                </span>
              )}
            </div>

            <div className="input-wrapper">
              <input
                {...register("password")}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={t("password")}
                required
                name="password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="pw-eye-icon"
                onClick={() => setShowPassword((prev) => !prev)}
                tabIndex={-1}
                aria-label={
                  showPassword ? t("hidePassword") : t("showPassword")
                }
              >
                <i
                  className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                ></i>
              </button>
              {errors?.password && t("invalidPassword")}
            </div>

            {/* prevent double submission by submittingRef.current === true */}
            {isSubmitting || submittingRef.current || (
              <button
                type="submit"
                className="btn-action"
                disabled={isSubmitting || submittingRef.current}
              >
                {t("signIn")}
              </button>
            )}
          </form>

          <div className="modal-footer">
            <a
              className="link-text"
              href={freeJoinUrl || ""}
              target={isInAppBrowser ? "_self" : "_blank"}
              rel={isInAppBrowser ? undefined : "noopener noreferrer"}
            >
              {t("clickHereToJoin")}
            </a>

            <a
              className="link-text"
              target="_blank"
              href={
                whitelabel?.site?.whitelabel
                  ? `${process.env.NEXT_PUBLIC_WL_FORGET_PASS_URL}/${locale === "ja" ? "ja" : "en"}`
                  : `${process.env.NEXT_PUBLIC_FORGET_PASS_URL}/${locale === "ja" ? "ja" : "en"}`
              }
            >
              {t("forgotPassword")}
            </a>
          </div>
        </>
      )}
    </>
  )
}
