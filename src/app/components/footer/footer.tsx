"use client"

import { useTranslations } from "next-intl"
import { UserType } from "@/types/user"
import { usePathname, useRouter, Link } from "@/app/lib/navigation"
import { LOCALES, NO_FOOTER } from "@/app/conf/config"
import { setCookie } from "@/app/lib/util"

export default function Footer({
  locale,
  loginUser,
}: {
  locale: string
  loginUser: UserType
}) {
  const t = useTranslations("Footer")
  const path = usePathname()
  const router = useRouter()
  const switchLang = (event: React.ChangeEvent<HTMLSelectElement>) => {
    router.push(path, { locale: event.target.value })
  }

  const goToPCSite = async () => {
    await setCookie("DX2MobilePreferredSite", "pc")
    window.open(
      `${
        locale === "ja"
          ? process.env.NEXT_PUBLIC_PC_SITE_URL
          : process.env.NEXT_PUBLIC_EN_PC_SITE_URL
      }?from=mobile`,
      "_self",
    )
  }

  return (
    <>
      {/*   JA footer  */}
      {!NO_FOOTER.includes(path) && locale === "ja" && (
        <footer className="footer p-10">
          <div>
            <span className="footer-title">チャット案内</span>
            {Object.keys(loginUser).length === 0 && (
              <Link href="/join" className="link link-hover">
                無料チャット体験
              </Link>
            )}
            <Link href="/faq" className="link link-hover">
              ヘルプ
            </Link>
            <a href="#" className="link link-hover" onClick={goToPCSite}>
              PCサイトを表示
            </a>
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
            <span className="footer-title">サイト情報</span>
            <a
              href="https://twitter.com/DXLIVE_INFO"
              className="link link-hover"
              target="_blank"
            >
              DXLIVE公式 X（エックス）
            </a>
            <a href="https://www.dxlive.com/blog/" className="link link-hover">
              DXLIVE公式ブログ
            </a>
            <a
              href={`${process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL}/terms/index.html`}
              className="link link-hover"
              target="_blank"
            >
              DXLIVE利用規約
            </a>
            <a
              href={`${process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL}/terms_d2.html`}
              className="link link-hover"
              target="_blank"
            >
              D2Pass利用規定
            </a>
            <a
              href="https://privacy.dtiservices.com/privacy-policy"
              className="link link-hover"
              target="_blank"
              rel="noreferrer noopener"
            >
              DXLIVEプライバシー声明
            </a>
          </div>

          <div>
            <span className="footer-title">募集してます</span>
            <a
              href="https://www.okozukailady.com/"
              className="link link-hover"
              target="_blank"
            >
              チャットレディ募集中
            </a>
            <a
              href="https://www.dxlive.com/affiliate.html"
              className="link link-hover"
              target="_blank"
            >
              アダルトアフィリエイト
            </a>
          </div>

          <div>
            {/* Japanese VIP or Admin */}
            <span className="footer-title">おすすめサイト</span>
            <a
              href="https://www.d2pass.com/members/?lang=jp"
              className="link link-hover"
              target="_blank"
            >
              D2PASS(ポータル)
            </a>
            <a
              href="https://clear-tv.com/redir.fcgi?click=1400&amp;site=6&amp;b=1400&amp;lang=tokyo"
              className="link link-hover"
              target="_blank"
            >
              カリビアンコム(動画)
            </a>
            <a
              href="https://clear-tv.com/redir.fcgi?click=1400&amp;site=18&amp;b=1400&amp;lang=tokyo"
              className="link link-hover"
              target="_blank"
            >
              一本道(動画)
            </a>
          </div>
        </footer>
      )}
      {/*   End of JA footer  */}

      {/*   NO JA footer  */}
      {!NO_FOOTER.includes(path) && locale !== "ja" && (
        <footer className="footer p-10">
          <div>
            <span className="footer-title">{t("HelpSupport")}</span>
            <Link href="/faq" className="link link-hover">
              {t("FAQ")}
            </Link>
            <a
              href="https://service.d2pass.com/dxenmember/inquiry/"
              className="link link-hover"
              target="_blank"
            >
              {t("ContactUs")}
            </a>
            <a
              href="https://service.allbrightinformation.com/contents/inquiry/"
              className="link link-hover"
              target="_blank"
              rel="noreferrer"
            >
              {t("ContentRemoval")}
            </a>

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
            <span className="footer-title">{t("Legal")}</span>
            <a
              href="https://privacy.dtiservices.com/privacy-policy"
              target="_blank"
              className="link link-hover"
            >
              {t("PrivacyPolicy")}
            </a>
            <a
              href="https://en.dxlive.com/terms.html"
              target="_blank"
              className="link link-hover"
            >
              {t("TermsAndConditions")}
            </a>
          </div>
          <div>
            <span className="footer-title">{t("WorkWithUs")}</span>
            <a
              href="https://clear-tv.com/redir.fcgi?click=1400&site=99&=1400&lang=tokyo"
              className="link link-hover"
              target="_blank"
            >
              {t("AffiliateProgram")}
            </a>
          </div>

          <div>
            {/* English VIP or Admin */}
            <span className="footer-title">{t("Discover")}</span>
            <a
              href="http://www.d2pass.com/members/?lang=en"
              className="link link-hover"
              target="_blank"
            >
              D2pass
            </a>
            <a
              href="https://clear-tv.com/redir.fcgi?click=1401&site=6&b=1401&lang=tokyo"
              className="link link-hover"
              target="_blank"
            >
              Caribbeancom
            </a>
            <a
              href="https://clear-tv.com/redir.fcgi?click=1401&site=18&b=1401&lang=tokyo"
              className="link link-hover"
              target="_blank"
            >
              1pondo
            </a>
          </div>
        </footer>
      )}
      {/*   End NO JA footer  */}

      {NO_FOOTER.includes(path) ? null : (
        <footer className="footer py-4">
          <div className="copyright-sec">
            <div className="copyright-copyright">
              (C)2002 DXLIVE.COM ALL RIGHTS RESERVED
            </div>
            <ul className="copyright-links">
              <li>
                <a
                  href={`${process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL}/cert.html`}
                  className="link link-hover"
                  target="_blank"
                >
                  18 U.S.C. 2257 Record-Keeping Requirements Compliance
                  Statement{" "}
                </a>
              </li>
              <li>
                <a
                  href={`${process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL}/dti-website-2021-human-trafficking-policies.pdf`}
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
