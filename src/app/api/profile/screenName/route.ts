import { getUser } from "@/app/lib/auth"
import UserModel from "@/app/model/userModel"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  let master_user_id = Number(searchParams.get("master_user_id"))
  if (!master_user_id) {
    const loginUser = (await getUser()) as UserType
    master_user_id = loginUser.master_user_id as number
  }

  const screenNames = await new UserModel().getScreenNames(
    master_user_id as number,
  )
  logger.info("Profile screenNames", screenNames)

  return new Response(JSON.stringify(screenNames))
}
