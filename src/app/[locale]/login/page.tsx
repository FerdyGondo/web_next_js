import { Suspense } from "react"
import Login from "@/app/components/login/login"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Login locale={locale} />
    </Suspense>
  )
}
