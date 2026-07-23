import { redirect } from "@/app/lib/navigation"

export default async function Member(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params
  const { locale } = params

  // remove locale from redirect url
  // next-intl handles the locale for us
  redirect({ href: `/login?redirect=/${locale}/home`, locale })
}
