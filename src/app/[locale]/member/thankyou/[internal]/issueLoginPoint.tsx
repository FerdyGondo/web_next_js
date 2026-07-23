"use client"

import { useEffect } from "react"
import { redirect, usePathname } from "@/app/lib/navigation"
import { issueLoginPoint } from "./action"

export default function IssueLoginPoint({
  locale,
  internal,
}: {
  locale: string
  internal: string
}) {
  const pathname = usePathname()

  const _issueLoginPoint = async () => {
    const result = await issueLoginPoint(internal)

    //  success to issue login point
    if (result === true) {
      redirect({ href: "/home?did_coupon=1", locale: locale })
    }

    //  coupon already exists
    if (result === "exists") {
      redirect({ href: "/home?coupon=1", locale: locale })
    }

    //  failed to issue login point
    if (result === false) {
      redirect({ href: "/home", locale: locale })
    }
  }

  useEffect(() => {
    if (pathname.includes("mar2025thankyou")) {
      _issueLoginPoint()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="error-box">
      <i className="fas fa-spinner fa-pulse"></i>
    </div>
  )
}
