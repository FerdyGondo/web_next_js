import { getUser } from "@/app/lib/auth"
import ContactModel from "@/app/model/contactModel"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const noCache = searchParams.get("noCache") as string
  const noCacheFlag = noCache === "true" ? true : false
  const loginUser = await getUser()

  return new Response(
    JSON.stringify(
      await new ContactModel().getFavorite(loginUser, noCacheFlag),
    ),
  )
}
