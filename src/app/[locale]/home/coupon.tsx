"use client"

import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import { useSearchParams } from "next/navigation"
import { redirect } from "@/app/lib/navigation"
import MyModal from "@/app/components/mymodal"

export default function Coupon({ locale }: { locale: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const mt = useTranslations("modal")
  const ct = useTranslations("coupon")
  const searchParams = useSearchParams()
  const did_coupon = searchParams?.get("did_coupon")

  useEffect(() => {
    if (did_coupon) {
      setIsOpen(true)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const description = ct("success")

  const ok = () => {
    setIsOpen(false)
    redirect({ href: `/home?coupon=1`, locale: locale })
    //window.location.href = `/home?coupon=1`
  }

  const okBtnText = mt("ok")

  return (
    <MyModal
      locale={locale}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      description={description}
      btn1={true}
      clickBtn1={ok}
      btn1Text={okBtnText}
    />
  )
}
