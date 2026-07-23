import { useTranslations } from "next-intl"
import { useLoginContext } from "@/app/providers/loginForm"
import { usePathname } from "@/app/lib/navigation"
import { usePreviewReferral } from "@/app/providers/previewReferral"

export default function Signup({
  locale,
  whitelabel,
}: {
  locale: string
  whitelabel: any
}) {
  const t = useTranslations("Home")
  const path = usePathname()
  const { openFreeJoin, openLoginForm } = useLoginContext()
  const primalColor = whitelabel?.branding?.custom_primary_color || null
  const isOnPreviewPage = path?.includes("/preview/")
  const { handleReferral: previewHandleReferral } = usePreviewReferral()
  const onFreeJoinClick =
    isOnPreviewPage && previewHandleReferral
      ? previewHandleReferral
      : () => openFreeJoin(true)

  return whitelabel?.site?.whitelabel === false ? (
    // When primal-color applied on portal, add class name "primary-on" to the ul element //
    <ul className={`sign-up-btn-sec ${primalColor ? "primary-on" : ""}`}>
      <li>
        <a onClick={onFreeJoinClick}>
          {t("join")}
          {locale !== "en" && locale !== "es" && <span>{t("joinToHere")}</span>}
        </a>
      </li>
      <li>
        <a onClick={() => openLoginForm(true)}>
          {t("login")}
          <span>{t("loginToHere")}</span>
        </a>
      </li>
    </ul>
  ) : null
}
