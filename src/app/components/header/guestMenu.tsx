"use client"
/* eslint-disable @next/next/no-img-element */

import { Link } from "@/app/lib/navigation"
import { useLoginContext } from "@/app/providers/loginForm"

export default function GuestMenu({
  handleClick,
  clearLocalStorage,
  locale,
  t,
  path,
  whitelabel,
}: {
  handleClick: React.MouseEventHandler<HTMLLIElement>
  clearLocalStorage: React.MouseEventHandler<HTMLAnchorElement>
  locale: string
  t: Function
  path: string
  whitelabel: any
}) {
  const { openLoginForm } = useLoginContext()

  return (
    <>
      <li onClick={handleClick}>
        <a
          className={`block p-4 font-semibold rounded ${
            path.includes("home") && "active"
          }`}
          href={`/home`}
          onClick={clearLocalStorage}
        >
          {t("home")}
        </a>
      </li>
      {/* ranking */}
      <li onClick={handleClick}>
        <Link
          className={`block p-4 font-semibold hover:text-blue-500 rounded ${
            path.includes("ranking") && "active"
          }`}
          href={`/ranking`}
        >
          {t("ranking")}
        </Link>
      </li>
      <li onClick={handleClick}>
        <Link
          className={`block p-4 font-semibold hover:text-blue-500 rounded ${
            path.includes("join") && "active"
          }`}
          href={`/join`}
        >
          {t("pointPurchase")}
        </Link>
      </li>
      <li onClick={handleClick}>
        <Link
          className={`block p-4 font-semibold hover:text-blue-500 rounded ${
            path.includes("faq") && "active"
          }`}
          href={`/faq`}
        >
          {t("faq")}
        </Link>
      </li>
      {/*  RM16415 Link to Blog DX JP Only */}
      {!whitelabel?.site?.whitelabel && locale === "ja" ? (
        <li onClick={handleClick}>
          <Link
            className={`block p-4 hover:text-blue-500 rounded ${
              path.includes("blog") && "active"
            }`}
            href={`${process.env.NEXT_PUBLIC_PC_SITE_URL}/blog`}
          >
            {t("blog")}
          </Link>
        </li>
      ) : null}
      <li>
        <a
          onClick={() => openLoginForm(true)}
          className="block p-4 font-semibold hover:text-blue-500 rounded"
        >
          {t("login")}
        </a>
      </li>
    </>
  )
}
