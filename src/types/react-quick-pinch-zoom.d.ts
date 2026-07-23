declare module "react-quick-pinch-zoom" {
  import type { ComponentType, ReactNode } from "react"

  type UpdatePayload = {
    x: number
    y: number
    scale: number
  }

  type QuickPinchZoomProps = {
    onUpdate?: (payload: UpdatePayload) => void
    draggableUnZoomed?: boolean
    children?: ReactNode
  }

  const QuickPinchZoom: ComponentType<QuickPinchZoomProps>

  export const make3dTransformValue: (payload: UpdatePayload) => string

  export default QuickPinchZoom
}
