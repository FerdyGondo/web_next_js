"use server"

import ActiveSessionModel from "../model/activeSessionModel"

export const appendOnlineStatus = async (mainArray: any) => {
  // get 10sec cached online performers
  const [onlinePerformers, activeOnlinePerformersCount, onlinePerformersCount] =
    await new ActiveSessionModel().getOnlinePerformers()

  let newArray: any = []
  mainArray.forEach((mainObject: any) => {
    let online = false
    // append online status data
    onlinePerformers.forEach((onlinePerformer: any) => {
      if (mainObject.user_id === onlinePerformer.user_id) {
        mainObject = { ...mainObject, ...onlinePerformer }
        newArray.push(mainObject)
        online = true
      }
    })

    // append offline status data
    if (!online) {
      mainObject = {
        ...mainObject,
        session_type: 0,
        component_bit: 0,
        lovense_status: 0,
        lovense_in_use: 0,
        freechat_mode: 0,
        free_viewer_count: 0,
        free_session_time: 0,
        two_shot_minutes: 0,
        num_viewers: 0,
      }
      newArray.push(mainObject)
    }
  })

  return newArray
}
