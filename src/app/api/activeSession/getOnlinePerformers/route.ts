import ActiveSessionModel from "@/app/model/activeSessionModel"

export async function GET(request: Request) {
  const [onlinePerformers, activeOnlinePerformersCount, onlinePerformersCount] =
    await new ActiveSessionModel().getOnlinePerformers()
  return new Response(JSON.stringify(onlinePerformers))
}
