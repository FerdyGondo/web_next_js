"use client"

import { useTranslations } from "next-intl"
import { UserType } from "@/types/user"
import { usePathname, useRouter, Link } from "@/app/lib/navigation"
import { LOCALES, NO_FOOTER } from "@/app/conf/config"

export default function WlFooter({
  locale,
  loginUser,
  whitelabel,
}: {
  locale: string
  loginUser: UserType
  whitelabel: any
}) {
  const t = useTranslations("Footer")
  const path = usePathname()
  const router = useRouter()
  const switchLang = (event: React.ChangeEvent<HTMLSelectElement>) => {
    router.push(path, { locale: event.target.value })
  }

  return (
    <>
      <footer className="footer p-10">
        <div>
          <span className="footer-title">{t("Legal")}</span>
          <Link
            href="https://privacy.dtiservices.com/privacy-policy"
            className="link link-hover"
            target="_blank"
            rel="noreferrer noopener"
          >
            {t("PrivacyPolicy")}
          </Link>
          <Link href="/terms" className="link link-hover">
            {t("TermsAndConditions")}
          </Link>
          <Link href="/cert" className="link link-hover">
            {t("DMCAPolicy")}
          </Link>
          <div className="multi-language-box">
            <i className="icon-earth fa-duotone fa-earth-americas"></i>
            <select
              id="multi-language-sec"
              name="selectLang"
              onChange={switchLang}
              defaultValue={locale}
            >
              {LOCALES.map((v: string, index: number) => {
                return (
                  <option value={v} key={index}>
                    {t(`locale.${v}`)}
                  </option>
                )
              })}
            </select>
            <i className="icon-down-arrow fa-solid fa-caret-down"></i>
          </div>
        </div>

        <div>
          <span className="footer-title">{t("JoinUs")}</span>
          <a
            href={
              locale === "ja"
                ? "https://www.okozukailady.com/"
                : "https://www.sakuralive.com/job/ "
            }
            className="link link-hover"
            target="_blank"
          >
            {t("BecomeModel")}
          </a>
          <a
            href={
              locale === "ja"
                ? "https://www.910work.com"
                : "https://www.sakuralive.com/job/ "
            }
            className="link link-hover"
            target="_blank"
          >
            {t("Studios")}
          </a>
          <a
            href="https://clear-tv.com/redir.fcgi?click=1400&site=99&=1400&lang=tokyo"
            className="link link-hover"
            target="_blank"
          >
            {t("AffiliateProgram")}
          </a>
        </div>

        <div>
          <span className="footer-title">{t("HelpSupport")}</span>
          <Link href="/faq" className="link link-hover">
            {t("FAQ")}
          </Link>
          <a
            href={
              locale === "ja"
                ? process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_JA_URL
                : process.env.NEXT_PUBLIC_WL_SERVICE_INQUIRY_EN_URL
            }
            className="link link-hover"
            target="_blank"
          >
            {t("ContactUs")}
          </a>
        </div>

        {whitelabel?.seo?.custom_links.length > 0 &&
          Array.isArray(whitelabel?.seo?.custom_links) && (
            <div>
              <span className="footer-title">{t("Partners")}</span>
              {whitelabel?.seo?.custom_links.map((link: any, index: number) => (
                <a
                  href={link.url}
                  className="link link-hover"
                  target="_blank"
                  key={index}
                >
                  {link.text}
                </a>
              ))}
            </div>
          )}
      </footer>

      {NO_FOOTER.includes(path) ? null : (
        <footer className="footer py-4">
          <div className="copyright-sec">
            <div className="copyright-copyright">(C) ALL RIGHTS RESERVED</div>
            <ul className="copyright-links">
              <li>
                <Link href={`/cert`} className="link link-hover">
                  18 U.S.C. 2257 Record-Keeping Requirements Compliance
                  Statement{" "}
                </Link>
              </li>
              <li>
                <a
                  href={`/dti-website-2021-human-trafficking-policies.pdf`}
                  className="link link-hover"
                  target="_blank"
                >
                  Human Rights Policies
                </a>
              </li>
              <li>
                <a
                  href="https://privacy.dtiservices.com/privacy-policy#california-privacy-notice"
                  className="link link-hover"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  California Privacy Notice
                </a>
              </li>
              <li>
                <a
                  href="https://service.allbrightinformation.com/content-removal/inquiry"
                  className="link link-hover"
                  target="_blank"
                >
                  Content Removal
                </a>
              </li>
            </ul>
          </div>
        </footer>
      )}
    </>
  )
}
