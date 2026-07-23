export const SITE_THEME = ["navy", "sky", "dark", "light"]

export const SITE_DETAIL_CACHE_KEY = "site_detail"

export const STG_DX_SITE_DETAIL = {
  version: 1,
  date_updated: "2025-07-18T21:10:51.251Z",
  site: {
    whitelabel: false,
    signup_pattern: null,
    subdomain: "mobile",
    domain: "dxlive.01.stg.vc",
    fqdn: "mobile.dxlive.01.stg.vc",
    cookie_domain: ".dxlive.01.stg.vc",
    name: "DXLive (mobile)",
    analytics: null,
    status: {
      site: "ENABLED",
      approval: "APPROVED",
      design: "SUCCESS",
      dns: "SUCCESS",
      signed_off: true,
    },
  },
  seo: {
    title: null,
    description: null,
    keywords: null,
    custom_links: [
      { url: "http://sakuralive.com", text: "Sakura Live" },
      { url: "http://Caribbeancom.com", text: "Carib" },
    ],
  },
  social: { instagram: null, twitter: null },
  branding: {
    theme: "navy",
    custom_primary_color: false,
    primary_color: null,
  },
  images: {
    header_image: null,
    splash_image: null,
    app_icon: null,
    watermark: null,
  },
}

export const PROD_DX_SITE_DETAIL = {
  version: 1,
  date_updated: "2025-07-18T21:10:51.251Z",
  site: {
    whitelabel: false,
    signup_pattern: null,
    subdomain: "mobile",
    domain: "dxlive.com",
    fqdn: "mobile.dxlive.com",
    cookie_domain: ".dxlive.com",
    name: "DXLive (mobile)",
    analytics: null,
    status: {
      site: "ENABLED",
      approval: "APPROVED",
      design: "SUCCESS",
      dns: "SUCCESS",
      signed_off: true,
    },
  },
  seo: { title: null, description: null, keywords: null, custom_links: [] },
  social: { instagram: null, twitter: null },
  branding: {
    theme: "navy",
    custom_primary_color: false,
    primary_color: null,
  },
  images: {
    header_image: null,
    splash_image: null,
    app_icon: null,
    watermark: null,
  },
}

export const DX_SITE_DETAIL =
  process.env.ENV === "production" || process.env.ENV === "prod"
    ? PROD_DX_SITE_DETAIL
    : STG_DX_SITE_DETAIL
