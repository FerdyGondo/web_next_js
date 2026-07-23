import ActiveSessionModel from "@/app/model/activeSessionModel"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const searchText = searchParams.get("searchText") as string
  if (!searchText) return new Response(JSON.stringify({}))

  return new Response(
    JSON.stringify(await new ActiveSessionModel().searchByName(searchText)),
  )
}
