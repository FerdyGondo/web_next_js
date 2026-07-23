import { getUser } from "@/app/lib/auth"
import ContactModel from "@/app/model/contactModel"
import { UserType } from "@/types/user"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const performer_name = searchParams.get("performer_name") as string
  const loginUser = (await getUser()) as UserType

  console.log("getChannelID -> performer_name: ")
  console.log(performer_name)
  console.log("getChannelID -> loginUser: ")
  console.log(loginUser.user_id)

  // return performer_name as user_name if the user is a guest
  if (Object.keys(loginUser).length === 0) {
    return new Response(
      JSON.stringify({
        isMember: false,
        performer: { user_name: performer_name },
      }),
    )
  }

  // get favorite list from contact model if the user is member
  const favoritePerformer = await new ContactModel().getChannelID(
    loginUser?.user_id as number,
    performer_name,
  )
  console.log("===============================================")
  console.log(loginUser?.user_id)
  console.log(performer_name)
  console.log(favoritePerformer)
  console.log("===============================================")

  if (
    favoritePerformer &&
    favoritePerformer?.login_notice_flag &&
    favoritePerformer?.channel_id
  ) {
    return new Response(
      JSON.stringify({
        isMember: true,
        performer: favoritePerformer,
      }),
    )
  }

  return new Response(
    JSON.stringify({
      isMember: true,
      performer: null,
    }),
  )
}
