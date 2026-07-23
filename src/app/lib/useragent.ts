import UAParser from "ua-parser-js"

const parser = new UAParser()
const ua = parser.getResult()

export const Useragent = {
  ua: ua.ua as string,
  browser: {
    name: ua.browser.name as string,
    version: ua.browser.version as string,
    major: ua.browser.major as string,
  },
  cpu: { architecture: ua.cpu.architecture as string | any },
  device: {
    vendor: ua.device.vendor as string,
    model: ua.device.model as string,
    type: ua.device.type as string,
  },
  engine: {
    name: ua.engine.name as string,
    version: ua.engine.version as string,
  },
  os: { name: ua.os.name as string, version: ua.os.version as string },
  isMobile: ua?.device.type === "mobile" ? true : false,
}
