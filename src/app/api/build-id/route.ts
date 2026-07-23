// http://redmine.vc/issues/16871
export async function GET() {
  return Response.json(
    { buildId: process.env.BUILD_ID },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  )
}
