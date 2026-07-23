import UserModel from "./userModel"
import { FETCH_TIMEOUT } from "@/app/conf/config"

export default class ScreenNameModel {
  public async addNewScreenName(screenName: string, user_id: number) {
    const user = await new UserModel().getUserByID(user_id)
    const email = user?.email

    const baseUrl = process.env.NEXT_PUBLIC_D2P_API_URL
    const url = `${baseUrl}/user/addSN?email=${email}&new_screen_name=${screenName}`

    try {
      console.log("Calling D2P API URL:", url)
      const result = await fetch(url, {
        signal: AbortSignal.timeout(FETCH_TIMEOUT),
      })
      const data = await result.text()
      console.log(data)
      let re: {
        error: boolean
        suggestedSN: string[]
        type: string
      } = { error: true, suggestedSN: [], type: "ScreennameUnknownError" }
      if (typeof data === "string" && data?.includes("suggestedSN")) {
        const match = data.match(/\{([^}]*)\}/)

        if (match) {
          const content = match[1].trim()
          if (content === "99000") {
            re = {
              error: true,
              suggestedSN: [],
              type: "ScreennameExists",
            }
          } else if (content === "") {
            re = {
              error: true,
              suggestedSN: [],
              type: "ScreennameInvalid",
            }
          } else {
            // Has suggested names - screen name already used
            re = {
              error: true,
              suggestedSN: content
                .split(",")
                .map((n: string) => n.trim())
                .filter((n: string) => n !== "99000"),
              type: "ScreennameExists",
            }
          }
        }
      } else if (data === "1") {
        // Screenname added successfully
        re = {
          error: false,
          suggestedSN: [],
          type: "",
        }
      } else if (data?.includes("status=0&error=TOO_MANY_SCREEN_NAMES")) {
        re = {
          error: true,
          suggestedSN: [],
          type: "ScreennameLimit",
        }
      } else if (data?.includes("status=0&error=API_NO_USER_ID")) {
        re = {
          error: true,
          suggestedSN: [],
          type: "ScreennameParamError",
        }
      }

      return re
    } catch (error: any) {
      console.error("API error:", error)
      return {
        error: true,
        suggestedSN: [],
        type: "ScreennameUnknownError",
      }
    }
  }
}
