import Footer from "./footer"
import WlFooter from "./wlFooter"
import { getUser } from "@/app/lib/auth"

export default async function Page({
  locale,
  whitelabel,
}: {
  locale: string
  whitelabel: any
}) {
  const loginUser = await getUser()

  return whitelabel?.site?.whitelabel ? (
    <WlFooter locale={locale} loginUser={loginUser} whitelabel={whitelabel} />
  ) : (
    <Footer locale={locale} loginUser={loginUser} />
  )
}
