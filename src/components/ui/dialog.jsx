import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogPortal = DialogPrimitive.Portal
const DialogClose = DialogPrimitive.Close

const DialogOverlay = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn("fixed inset-0 z-50 bg-[rgba(49,49,49,0.45)]", className)}
    {...props}
  />
))
DialogOverlay.displayName = "DialogOverlay"

// Окно = неподвижная скруглённая рамка. Прокручивается только внутренний блок,
// крестик закреплён на рамке и всегда виден.
// Полоса прокрутки тонкая, с отступами сверху и снизу (не обрезается скруглёнными
// углами), а крестик сдвинут левее неё и не накладывается.
const DialogContent = React.forwardRef(
  ({ className, children, position, onOpenChange, ...props }, ref) => (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        onEscapeKeyDown={() => onOpenChange?.(false)}
        onPointerDownOutside={() => onOpenChange?.(false)}
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden bg-[var(--background,#ffffff)] text-[var(--foreground,#111111)]",
          "max-sm:inset-0 max-sm:h-full max-sm:w-full",
          "sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-lg sm:max-h-[90dvh] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px]",
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overscroll-contain",
            "[&::-webkit-scrollbar]:w-3",
            "[&::-webkit-scrollbar-track]:my-16 [&::-webkit-scrollbar-track]:bg-transparent",
            "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[#313131] [&::-webkit-scrollbar-thumb]:bg-clip-content"
          )}
        >
          {children}
        </div>
        <DialogPrimitive.Close
          onClick={() => onOpenChange?.(false)}
          className="absolute right-6 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#F6FBDE] text-[#313131] hover:bg-[#D4E95A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#313131]"
        >
          <X className="h-5 w-5" />
          <span className="sr-only">Закрыть</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  )
)
DialogContent.displayName = "DialogContent"

const DialogHeader = ({ className, ...props }) => (
  <div className={cn("flex flex-col gap-1.5 pr-12", className)} {...props} />
)

const DialogFooter = ({ className, ...props }) => (
  <div
    className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
    {...props}
  />
)

const DialogTitle = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Title ref={ref} className={cn("text-xl font-bold", className)} {...props} />
))
DialogTitle.displayName = "DialogTitle"

const DialogDescription = React.forwardRef(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm opacity-70", className)}
    {...props}
  />
))
DialogDescription.displayName = "DialogDescription"

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
