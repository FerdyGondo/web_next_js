"use client"

// this auth needed when we start to use auth.d2pass.com
// https://centralwiki.hypermediasystems.com/A/D2Pass/Auth
// import AuthModel from "@/app/model/components/auth"
import { FilterSearchProvider } from "./filterSearch"
import { NotificationProvider } from "./notificationProvider"
import { LoginProvider } from "./loginForm"
import { CampaignProvider } from "./campaign"
import { PreviewReferralProvider } from "./previewReferral"
import { WebSocketProvider } from "./webSocket/webSocketProvider"

export function Providers({
  children,
  locale,
  whitelabel,
}: {
  children: React.ReactNode
  locale: string
  whitelabel: any
}) {
  return (
    <LoginProvider locale={locale} whitelabel={whitelabel}>
      <WebSocketProvider locale={locale}>
        <PreviewReferralProvider>
          <CampaignProvider locale={locale} whitelabel={whitelabel}>
            <FilterSearchProvider>
              <NotificationProvider>{children}</NotificationProvider>
            </FilterSearchProvider>
          </CampaignProvider>
        </PreviewReferralProvider>
      </WebSocketProvider>
    </LoginProvider>
  )
}
