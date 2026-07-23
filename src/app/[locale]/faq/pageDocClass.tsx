"use client"

import { useEffect } from "react"

export default function PageDocClass() {
  useEffect(() => {
    // Add class when component mounts
    document.body.classList.add("page-doc")

    // Remove class when component unmounts
    return () => {
      document.body.classList.remove("page-doc")
    }
  }, [])

  return null
}
