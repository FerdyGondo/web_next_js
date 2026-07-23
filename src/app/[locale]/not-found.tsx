//https://next-intl-docs.vercel.app/docs/environments/error-files

"use client"

import { useRouter } from "@/app/lib/navigation"
import { useEffect } from "react"

export default function NotFoundPage() {
  const router = useRouter()

  useEffect(() => {
    router.push("/home")
  }, [router])

  return null
}
