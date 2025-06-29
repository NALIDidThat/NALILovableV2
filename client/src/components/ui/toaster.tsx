import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props} className="bg-[#f20789] border-[#f20789] text-white shadow-lg rounded-lg p-4 max-w-sm">
            <div className="grid gap-1">
              {title && <ToastTitle className="text-white font-semibold text-sm flex items-center gap-2">{title}</ToastTitle>}
              {description && (
                <ToastDescription className="text-white/90 text-sm leading-relaxed">{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose className="text-white hover:text-white/80 absolute top-2 right-2" />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
