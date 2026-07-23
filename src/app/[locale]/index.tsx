/* eslint-disable @next/next/no-img-element */
"use client"

import { useTranslations } from "next-intl"
import "@/app/assets/scss/components/_cover-page.scss"
import Link from "next/link"

export default function Index({ locale }: { locale: string }) {
  const t = useTranslations("Index")

  return (
    <>
      <main id="cover-page">
        <div className="cover-img-blur">
          <div className="cover-img">
            <div className="logo-and-title">
              <img
                src="/img/cover-page/logo-cover-page.png"
                alt="dxlive-logo"
              />
              <h1>Best Asian Cam Site</h1>
              <span>
                <i>{t("campaign")}</i>
              </span>
            </div>
          </div>
        </div>
        <div className="cont-sec">
          <div className="enter-sec">
            <a href={`/${locale}/home`} className="en-btn">
              {t("enter")}
            </a>
            <a
              href="http://www.google.com/"
              id="door_exit"
              className="cancel-btn"
            >
              {t("exit")}
            </a>
          </div>
          <div id="age-verify-sec" className="age-verify-sec">
            <h2>{t("warningTitle")}</h2>
            <div className="warning-subtitle">{t("warningSubtitle")}</div>
            <div className="warning-box">
              <p>{t("warningMessage")}</p>
              <p>{t("warningMessage2")}</p>
              <p>{t("warningMessage3")}</p>
              <p>{t("warningMessage4")}</p>
              <p>{t("warningMessage5")}</p>
              <p>{t("warningMessage6")}</p>
              <p>{t("warningMessage7")}</p>
              <p>{t("warningMessage8")}</p>
              {/*
              <br />
              <br />
              1. You are at least 18 years of age, or the age of legal majority
              in the jurisdiction in which you reside, whichever is greater.
              <br />
              2. You desire to receive/view sexually explicit material.
              <br />
              3. The viewing, reading and downloading of sexually explicit
              materials does not violate the standards of your community, town,
              city, state or country.
              <br />
              4. The sexually explicit material you wish to view on this website
              is for your own personal use and you will not expose minors to the
              material.
              <br />
              5. You are solely responsible for any false disclosures and the
              legal ramifications of viewing, reading or downloading any
              material on this website. Furthermore, this website and its
              affiliates shall not be held responsible for any legal
              ramifications arising from your fraudulent entry into or use of
              this website.
              */}
              {locale === "ja" && (
                <>
                  {/*
                  <br />
                  <br />
                  当サイトのコンテンツは成人を対象としています。
                  <br />
                  下記事項に同意する方のみご利用頂けます。
                  <br />
                  <br />
                   
                  アダルトコンテンツ表示のご注意：
                  <br />
                  貴殿がこれから開こうとしているウェブサイトにはアダルトコンテンツが含まれています。このページを閲覧するには、下記内容に同意しなければなりません。
                  私は18歳以上の成人であり、このアダルトコンテンツ同意書を読んでその内容を理解しました。本同意書の規約は
                  DXLIVE（ＤＸライブ）
                  およびその後継サイト、譲渡人、使用権所得者の利益のために、効力を生じることを理解します。
                  <br />
                  <br />
                  私は本サイトの内容が、アダルト関連または物議の対象となりそうな言語、コンテンツ、イメージ、テーマを含むものであること、本サイトには不快なヌードコンテンツあるいは性的描写は含まれていないことを理解します。
                  <br />
                  <br />
                  
                  私は私の居住する地域社会における風俗関連のメディアに関する規範・法律を理解しています。こうした地域社会の規範・法律を理解している私は、本サイトの閲覧がこうした規範・法律に違反しないことを言明します。また、私の本サイトの閲覧に関し、
                  DXLIVE(DXライブ)
                  には一切の責任がないことを言明し、本同意書の規約に同意します。
                  <br />
                  <br />
                  
                  私は本サイトに表示されるコンテンツが、本サイト、すなわちパフォーマーと私の意見や見識を反映するものであり、DXLIVE（ＤＸライブ）の意見や見識を反映するものではないことを理解します。また、こうしたパフォーマーはDXLIVE（ＤＸライブ）の社員または代理人ではなく、またそうした解釈の範囲にも含まれないことを理解します。
                  <br />
                  <br />
                  本サイトを利用する私またパフォーマーは、共に独立した利用者であり、よって、独立した情報コンテンツのプロバイダーとして認識されることを理解し、それに同意します。DXLIVE（ＤＸライブ）はインタラクティブ（相互対話型）のコンピュータサービスを提供しているに過ぎないことを理解します。
                  <br />
                  <br />
                  私に不快感を与えるコンテンツがあった場合にも、DXLIVE（ＤＸライブ）は、そのコンテンツを削除する義務を負いません。
                  <br />
                  <br />
                  契約または保証の違反、過失を含む不法行為、補償的損害賠償、利益の損失、データおよび製造物責任他により発生したいかなる実害、付随的損害、間接的損害、懲罰的損害に関しても、DXLIVE（ＤＸライブ）は私に対して一切の責任を負う必要はありません。仮にDXLIVE（ＤＸライブ）がこうした損害の可能性を事前に知らされていた場合にも、DXLIVE（ＤＸライブ）には責任がないことを理解します。
                  <br />
                  <br />
                  本同意書に対する改訂または条項への修正は、DXLIVE（ＤＸライブ）によって行われることを理解します。何らかの理由により、管轄の裁判所が本同意書内の条項または一部を施行不可とみなした場合にも、それ以外の本同意書の条項ならびに内容は施行可能・有効となります。本同意書は、本同意書の目的に関する当事者間の完全な了解事項を含みかつ過去の書面または口頭による明示的または黙示的な全ての了解事項に優先することを理解します。
                  */}
                </>
              )}
            </div>

            <h2>{t("noteTitle")}</h2>
            <div className="warning-box">
              <p>{t("noteMessage1")}</p>
              <p>{t("noteMessage2")}</p>
              <p>{t("noteMessage3")}</p>
            </div>
            <p>
              {t("parentsTitle")}: {t("parentsMessage")}{" "}
              <a href="/parentalGuide" target="_blank">
                {t("parentsLinkText")}
              </a>{" "}
              {t("parentsMessage1")}
            </p>
            <p>
              {t("parentsMessage2")}
              <br />
              {t("parentsMessage3")}:{" "}
              <a href="/parentalGuide" target="_blank">
                {t("parentsLinkText")}
              </a>{" "}
            </p>
          </div>
        </div>
      </main>

      <footer>
        <a
          href={
            locale === "ja"
              ? `${process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL}/cert.html`
              : `${process.env.NEXT_PUBLIC_EN_PC_SITE_URL}/usc2257.html`
          }
          target="_blank"
          rel="nofollow"
        >
          18 U.S.C. 2257 Record-Keeping Requirements Compliance Statement
        </a>{" "}
        |
        <a
          href={`${process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL}/dti-website-2021-human-trafficking-policies.pdf`}
          target="_blank"
          rel="nofollow"
        >
          Human Rights Policies
        </a>{" "}
        |
        <a
          href="https://privacy.dtiservices.com/privacy-policy#california-privacy-notice"
          target="_blank"
          rel="noreferrer noopener"
        >
          California Privacy Notice
        </a>
        |
        <a
          href="https://service.allbrightinformation.com/content-removal/inquiry"
          target="_blank"
        >
          Content Removal
        </a>
        <p>Copyright © 2002 DXLIVE.COM ALL RIGHTS RESERVED.</p>
      </footer>
    </>
  )
}
