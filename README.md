This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

# Before you begin, Install Node.js and Clone vchat_web_nextjs

## Install Node.js

if your local machine doesn't have it  
https://nodejs.org/en/download

node: 20.0.0  
npm: 9.6.4

## Clone vchat_web_nextjs

```
$ cd {your project directory}
$ git clone git@git001.vc:development/vchat_web_nextjs.git
```

## Clone this repository and create .env.local file under {your cloned repo}

```
$ cd {your project directory}/vchat_web_nextjs/
$ vi .env.local
```

.env.local

```
DB_MASTER=dev-mysql130.vm.vc
DB_SLAVE=dev-mysql130.vm.vc
DB_USER={user}
DB_PASS={password}

DB_POINT_MASTER=dev-mysql130.vm.vc
DB_POINT_SLAVE=dev-mysql130.vm.vc
DB_POINT_USER={user}
DB_POINT_PASS={password}

DB_SERVER_MASTER=dev-mysql130.vm.vc
DB_SERVER_SLAVE=dev-mysql130.vm.vc
DB_SERVER_USER={user}
DB_SERVER_PASS={password}

DB_FBB_SLAVE=dbstg001.fbb
DB_FBB_USER={user}
DB_FBB_PASS={password}
FBB_URL=https://stg.fanblebee.fbb
NEXT_PUBLIC_FBB_URL=$FBB_URL

REDIS_URL=redis://redis.sys-dev.vc:6379
RTC_REDIS_URL=redis://redisstg-vip.vc:6379
NEXT_PUBLIC_NODE_URL=https://node.stg.dxlive.vc
NEXT_PUBLIC_FREE_NODE_URL=https://node-free.stg.dxlive.vc

DX_API=http://iapi.dxlive.01.stg.vc
BANNER_URL=$DX_API/include/js/schedule
CLEAR_FAVORITE=$DX_API/cache/clearFavorite
SEND_DXMAIL=$DX_API/sendDxmail

LOCAL_HOST=http://localhost:3000
NODE_TLS_REJECT_UNAUTHORIZED=0

NEXT_PUBLIC_AUTH_API=http://auth.d2p.stg.d2p
NEXT_PUBLIC_BILLING_API=http://flash.billing.d2p.hmsstg/addition

NEXT_PUBLIC_PC_SITE_URL=https://www.dxlive.01.stg.vc
NEXT_PUBLIC_OLD_MOBILE_SITE_URL=https://m.dxlive.01.stg.vc
NEXT_PUBLIC_EN_PC_SITE_URL=https://en.dxlive.01.stg.vc
NEXT_PUBLIC_MOBILE_SITE_URL=http://local.dxlive.01.stg.vc:3000
NEXT_PUBLIC_CALLBACK_PATH=home
NEXT_PUBLIC_LOGIN_URL=https://m.dxlive.01.stg.vc/redirectToMobile?redirectURL=
NEXT_PUBLIC_EN_LOGIN_URL=https://en.dxlive.01.stg.vc/redirectToMobile?redirectURL=
NEXT_PUBLIC_LOGIN_URL_WITH_SNPICK=https://auth.d2pass.com.stg.d2p/auth/login?sn_pick=1&callbackUrl=$NEXT_PUBLIC_MOBILE_SITE_URL
NEXT_PUBLIC_EN_LOGIN_URL_WITH_SNPICK=https://auth.d2pass.com.stg.d2p/en/auth/login?sn_pick=1&callbackUrl=$NEXT_PUBLIC_MOBILE_SITE_URL
NEXT_PUBLIC_LOGOUT_URL=https://m.dxlive.01.stg.vc/logoutFromMobile?redirectURL=$NEXT_PUBLIC_MOBILE_SITE_URL
NEXT_PUBLIC_EN_LOGOUT_URL=https://en.dxlive.01.stg.vc/logoutFromMobile?redirectURL=$NEXT_PUBLIC_MOBILE_SITE_URL

NEXT_PUBLIC_D2P_URL=https://secure.d2pass.com.dev.d2p
NEXT_PUBLIC_D2P_API_URL=http://api.d2p.stg.d2p
NEXT_PUBLIC_D2P_CARD_URL=https://www.d2pass.com.stg.d2p/account/card?NetiFL=1
NEXT_PUBLIC_D2P_SERVICE_URL=https://service.d2pass.com/
NEXT_PUBLIC_D2P_SUPPORT=https://service.d2pass.com/dxvw_m/inquiry/
NEXT_PUBLIC_D2P_SUPPORT_EN=https://service.d2pass.com/dxenmember/inquiry/
NEXT_PUBLIC_D2P_JOIN_PURCHASE=http://join.ent.joinstg.d2p/cgi-bin/addition.fcgi
NEXT_PUBLIC_CONTACT_US_URL=https://service.d2pass.com/dxvw_m/inquiry/
NEXT_PUBLIC_CONTACT_US_URL_EN=https://service.d2pass.com/dxenmember/inquiry/
NEXT_PUBLIC_SETTLEMENT_URL=https://service.allbrightinformation.com/d2pass_m/inquiry/
NEXT_PUBLIC_ALLBRIGHT_CONTACT=https://service.allbrightinformation.com/contact/inquiry

NEXT_PUBLIC_D2P_PROMO_CODE=http://promo.d2p.hmsstg
NEXT_PUBLIC_D2P_CHECK_PROMO_CODE=$NEXT_PUBLIC_D2P_PROMO_CODE/checkPromoCode
NEXT_PUBLIC_D2P_GET_PROMO_CODE_LIST=$NEXT_PUBLIC_D2P_PROMO_CODE/getPromoCodeList
NEXT_PUBLIC_D2P_GET_PROMO_CODE_DETAIL=$NEXT_PUBLIC_D2P_PROMO_CODE/getPromoCodeDetail

NEXT_PUBLIC_MEMBER_INQUIRY_URL=https://service.d2pass.com.stg.d2p/dxmember/inquiry/
NEXT_PUBLIC_VCTP_INQUIRY_URL=https://service.d2pass.com/VCTP/inquiry/

NEXT_PUBLIC_PREVIEW_URL=https://mbrtcstatic.dxlive.01.stg.vc
NEXT_PUBLIC_PREVIEW_PATH=mobilePreview

IMAGE_URL=https://imageup.dxlive.01.stg.vc
NEXT_PUBLIC_IMAGE_URL=$IMAGE_URL

NEXT_PUBLIC_IMAGE_API=http://iapi.dxlive.01.stg.vc/imageApi

NEXT_PUBLIC_CSBOT_JA=https://csbot-dxlive-ja-1029199878106.us-central1.run.app/
NEXT_PUBLIC_CSBOT_EN=https://csbot-dxlive-en-1029199878106.us-central1.run.app/

COOKIE_DOMAIN=.dxlive.01.stg.vc
NEXT_PUBLIC_COOKIE_DOMAIN=$COOKIE_DOMAIN

PROMO_CODE_PC_BASE=2HZPESDX

PWA_SETTING_URL=https://pwa.dxlive.01.stg.vc
PWA_SECRET_KEY=11d9ThY25

NEXTAUTH_SECRET=5VgXOU2Vpn3sUxfK2ii5dTabv2ihU97DhJDT7tuXgMw=

WHITELABEL_OWNER_CONF_URL=https://dxwl-stg.supabase.co/functions/v1/site-details?version=2&site_hostname=

GATAG=GTM-MJW3TJ7L

ENV=dev
```

## Create logs directory under {your cloned repo} for winston logger

```
$ cd {your project directory}/vchat_web_nextjs/
$ mkdir logs
```

## Getting Started

First, install Node modules and run nextjs server:

```bash
$ cd {your repo}

$ npm i <- this is the first time only

$ npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `src/app/[local]/page.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deployment

We use Capistrano(https://capistranorb.com/) by Ruby for deployment.  
Before use it, make sure you install Ruby and Capistrano,  
and passwordless login to appstg1301.vc for staging deployment

```
make sure ruby is installed
$ ruby -v

if ruby is installed, install Capistrano
$ gem install capistrano -v 3.17.2

if not, install Ruby
https://www.ruby-lang.org/en/

passwordless login for staging server
$ ssh webrtc@appstg1301.vc

update .env file on stg server go to /data/app/mobile/shared
```

Staging Deployment https://mobile.dxlive.01.stg.vc

```
$ cd {your vchat_web_nextjs directory}
$ cap stg_mobile deploy
Capistrano asks which branch to be released.
type in branch, that's it!
```

Staging Deployment https://mb-test.dxlive.01.stg.vc

```
$ cd {your vchat_web_nextjs directory}
$ cap stg_mb_test deploy
Capistrano asks which branch to be released.
type in branch, that's it!
```

Staging Deployment https://mb-design.dxlive.01.stg.vc

```
$ cd {your vchat_web_nextjs directory}
$ cap stg_mb_design deploy
Capistrano asks which branch to be released.
type in branch, that's it!
```

Production Deployment

```
$ cd {your vchat_web_nextjs directory}
$ cap production deploy
Capistrano asks which branch to be released.
type in branch, that's it!
```

## Commit-zen

https://github.com/commitizen/cz-cli

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## Lib vs Util

1. /lib (Library)

   - Purpose:  
     Holds core libraries or modules, generally shared across the application. These libraries usually contain code that encapsulates specific functionality or abstractions and may be used widely throughout the application.
   - Common Uses:  
     Custom reusable classes, data models, or modules.  
     External libraries if not managed by a package manager.  
     Core services or functions that may be considered as separate, high-level libraries or abstractions.

2. /util (Utility)
   - Purpose:  
     Contains smaller, simpler utility functions or helpers, often procedural code that supports other parts of the application. Utility functions are typically more general-purpose, performing simple tasks that don’t fall under a larger domain or structure.
   - Common Uses:  
     Helper functions, such as formatting dates, manipulating strings, or handling basic calculations.  
     Often includes smaller, standalone functions that provide support but don’t belong to a larger functional group or library.

Summary of Difference

- Scope:  
  /lib generally holds more complex, higher-level code with encapsulated functionality, while /util is for simpler, low-level helper functions.
- Structure vs. Support:  
  /lib provides structured libraries and modules, while /util offers supportive helper functions without as much structure or grouping.
