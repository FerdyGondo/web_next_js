const webpack = require("webpack")

/** @type {import('next').NextConfig} */
const nextConfig = {
  // https://nextjs.org/docs/app/api-reference/config/next-config-js/httpAgentOptions
  // http://redmine.vc/issues/16449#note-8
  // rollback to false
  httpAgentOptions: {
    keepAlive: false,
    //keepAliveMsecs: 3000,
    //maxSockets: 256,
    //maxFreeSockets: 128,
    //timeout: 60000,
    //freeSocketTimeout: 30000,
  },
  experimental: {
    //appDir: true,
    //serverActions: true,
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
  compiler: {
    removeConsole:
      process.env.ENV === "production" ? { exclude: ["error"] } : false,
  },
  // https://nextjs.org/docs/pages/api-reference/components/image#minimumcachettl
  // https://giganik.atlassian.net/browse/VCVWMR-316
  images: {
    minimumCacheTTL: 3600, // 1 hour
  },
  // https://sass-lang.com/documentation/breaking-changes/legacy-js-api/
  sassOptions: {
    silenceDeprecations: ["legacy-js-api"],
  },
  // http://redmine.vc/issues/16871
  webpack(config, { buildId }) {
    config.plugins.push(
      new webpack.DefinePlugin({
        "process.env.BUILD_ID": JSON.stringify(buildId),
      }),
    )
    return config
  },
  // When a request hits unprefixed paths like `/home` without the next-intl
  // middleware rewrite, Next matches `[locale]=home` and the locale layout
  // calls `notFound()`. `beforeFiles` rewrites apply after middleware; they
  // only help when middleware passes the URL through unchanged. Keep
  // `destination` in sync with `defaultLocale` in `src/app/conf/routing.ts`.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/en/" },
        { source: "/home", destination: "/en/home" },
        { source: "/login", destination: "/en/login" },
        { source: "/logout", destination: "/en/logout" },
        { source: "/join", destination: "/en/join" },
        { source: "/faq", destination: "/en/faq" },
        { source: "/ranking", destination: "/en/ranking" },
        { source: "/terms", destination: "/en/terms" },
        { source: "/privacy", destination: "/en/privacy" },
        { source: "/cert", destination: "/en/cert" },
        { source: "/suspension", destination: "/en/suspension" },
        { source: "/preview", destination: "/en/preview" },
        { source: "/preview/:path*", destination: "/en/preview/:path*" },
        { source: "/parentalGuide", destination: "/en/parentalGuide" },
        { source: "/member", destination: "/en/member" },
        { source: "/member/:path*", destination: "/en/member/:path*" },
      ],
    }
  },
  async redirects() {
    return [
      /** 
       * 
       * after all api moved to php, remove the comment 
       *  
       *  {
        source: "/api/:path*",
        destination: `/`,
        permanent: false,
        basePath: false,
      },
      */
      {
        source: "/:locale*/performer",
        destination: `${process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL}/performer/home`,
        permanent: false,
        basePath: false,
      },
    ]
  },
}

const withNextIntl = require("next-intl/plugin")(
  // This is the default (also the `src` folder is supported out of the box)
  "./src/i18n.ts",
)

module.exports = withNextIntl(nextConfig)
