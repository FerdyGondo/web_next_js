export type UseragentType = {
  ua?: string
  browser: { name?: string; version?: string; major?: string }
  cpu: { architecture?: any }
  device: { vendor?: string; model?: string; type?: string }
  engine: { name?: string; version?: string }
  os: { name?: string; version?: string }
}

export type UseragentContextType = {
  useragent: UseragentType
  isMobile: boolean
  isSet: boolean
  setUA: (arg: any) => void
  setUseragent: () => void
}
