"use server"

const C2C_TIMEOUT = 20000

const call2chatApiUrl = `${process.env.NEXT_PUBLIC_CALL2CHAT_API_URL}/ctcAuth`

type Call2ChatResponse = {
  success: boolean
  data?: string
  error?: string
  errorCode?: number
}

type ApiResult = {
  data: string | null
  error: string | null
  errorCode: number
  status: number | null
}

const buildQuery = (params: Record<string, string | number>) =>
  new URLSearchParams(
    Object.entries(params).reduce<Record<string, string>>(
      (acc, [key, value]) => {
        acc[key] = String(value)
        return acc
      },
      {},
    ),
  ).toString()

const HEADERS = {
  "Content-Type": "application/x-www-form-urlencoded",
  Origin: process.env.NEXT_PUBLIC_MOBILE_SITE_URL,
}

const sendApiRequest = async (
  url: string,
  options: RequestInit,
): Promise<ApiResult> => {
  let returnObj: ApiResult = {
    data: null,
    error: null,
    errorCode: 0,
    status: null,
  }
  console.log("== sendApiRequest ===")
  console.log(url)
  console.log(options)
  try {
    const response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(C2C_TIMEOUT),
    })
    console.log("== response ===")
    console.log(response)
    const data = (await response.text()) as string
    console.log(data)
    if (!response.ok) {
      returnObj = {
        data: null,
        error: (data as any)?.message || response.statusText,
        errorCode: response.status,
        status: response.status,
      }
    } else {
      returnObj = {
        data,
        error: null,
        errorCode: 0,
        status: response.status,
      }
    }
  } catch (error) {
    const err = error as Error & { name?: string }
    if (err?.name === "TimeoutError") {
      returnObj = {
        data: null,
        error: "Request timed out",
        errorCode: 408,
        status: 408,
      }
    } else {
      returnObj = {
        data: null,
        error: err?.message || "Request failed",
        errorCode: 1,
        status: 500,
      }
    }
  }

  return returnObj
}

const handleCallResponse = async (
  url: string,
  options: RequestInit,
): Promise<Call2ChatResponse> => {
  try {
    const response = await sendApiRequest(url, options)
    if (response.errorCode === 0) {
      return { success: true, data: response.data ?? undefined }
    }
    return {
      success: false,
      error: response.error ?? "Request failed",
      errorCode: response.errorCode,
    }
  } catch (error) {
    const err = error as Error
    return {
      success: false,
      error: err?.message || "Request failed",
      errorCode: 1,
    }
  }
}

export const placeCall = async (
  performer_name: string,
  viewer_name: string,
): Promise<Call2ChatResponse> => {
  const url = `${call2chatApiUrl}/placeCall/${performer_name}/${viewer_name}`
  const body = buildQuery({
    performer_name,
    viewer_name,
    timestamp: Date.now(),
  })
  return handleCallResponse(url, {
    method: "POST",
    headers: HEADERS as Record<string, string>,
    body,
  })
}

export const queryCall = async (
  performer_name: string,
  viewer_name: string,
): Promise<Call2ChatResponse> => {
  const params = buildQuery({
    performer_name,
    viewer_name,
    timestamp: Date.now(),
  })
  const url = `${call2chatApiUrl}/queryCall/${performer_name}/${viewer_name}?rtc=1&${params}`
  return handleCallResponse(url, {
    method: "GET",
    headers: HEADERS as Record<string, string>,
  })
}

export const cancelCall = async (
  performer_name: string,
  viewer_name: string,
): Promise<Call2ChatResponse> => {
  const url = `${call2chatApiUrl}/endCall/${performer_name}/${viewer_name}`
  const body = buildQuery({
    performer_name,
    viewer_name,
    timestamp: Date.now(),
  })
  return handleCallResponse(url, {
    method: "POST",
    headers: HEADERS as Record<string, string>,
    body,
  })
}

export const timeoutCall = async (
  performer_name: string,
  viewer_name: string,
): Promise<Call2ChatResponse> => {
  const url = `${call2chatApiUrl}/timeoutCall/${performer_name}/${viewer_name}`
  const body = buildQuery({
    performer_name,
    viewer_name,
    timestamp: Date.now(),
  })
  return handleCallResponse(url, {
    method: "POST",
    headers: HEADERS as Record<string, string>,
    body,
  })
}

export const vwrAnswerCall = async (
  performer_name: string,
  viewer_name: string,
): Promise<Call2ChatResponse> => {
  const url = `${call2chatApiUrl}/vwrAnswerCall/${performer_name}/${viewer_name}`
  const body = buildQuery({
    performer_name,
    viewer_name,
    timestamp: Date.now(),
  })
  return handleCallResponse(url, {
    method: "POST",
    headers: HEADERS as Record<string, string>,
    body,
  })
}
