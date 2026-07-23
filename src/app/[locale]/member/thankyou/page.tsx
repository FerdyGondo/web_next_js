import { redirect } from "@/app/lib/navigation"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  redirect({ href: `/home`, locale })
}
