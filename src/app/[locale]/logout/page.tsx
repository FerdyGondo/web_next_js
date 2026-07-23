import Logout from "@/app/components/logout/logout"
import { revalidatePath } from "next/cache"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  const revalidateHome = async () => {
    "use server"

    revalidatePath(`/${locale}/home`)
  }

  return <Logout locale={locale} revalidateHome={revalidateHome} />
}
