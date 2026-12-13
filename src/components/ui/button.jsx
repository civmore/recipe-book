import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#313131] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[#313131] text-[#F6FBDE] hover:bg-[#1f1f1f]",
        accent: "bg-[#D4E95A] text-[#313131] hover:brightness-95",
        destructive: "bg-[#D91F1F] text-[#F6FBDE] hover:brightness-95",
        outline:
          "bg-[#F6FBDE] text-[#313131] hover:bg-[#D4E95A] aria-pressed:bg-[#D4E95A]",
        secondary:
          "bg-[#F6FBDE] text-[#313131] hover:bg-[#D4E95A] aria-pressed:bg-[#D4E95A]",
        ghost: "text-[#313131] hover:bg-black/10",
        link: "text-[#313131] underline underline-offset-4 hover:no-underline",
      },
      size: {
        default: "min-h-12 px-5 py-2",
        sm: "min-h-10 px-4 text-sm",
        lg: "min-h-14 px-8",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({ className, variant, size, asChild = false, ...props }) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
