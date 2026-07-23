import { getSiteDetail } from "@/app/lib/whitelabel"

// This function is no longer used
// a tag with href attribute is used instead
export const openPfPreview = async (pf_name: string, locale: string) => {
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    window.open(
      `/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${pf_name}`,
      "_self",
    )
  } else {
    window.open(
      `${process.env.NEXT_PUBLIC_PREVIEW_URL}/${locale}/${process.env.NEXT_PUBLIC_PREVIEW_PATH}/${pf_name}?NetiFL=1`,
      "_self",
    )
  }
}
