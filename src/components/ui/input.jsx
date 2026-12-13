import { cn } from "@/lib/utils"

function Input({ className, type, ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "flex min-h-12 w-full rounded-xl border-2 border-[#313131] bg-[#F6FBDE] px-3 py-2 text-base text-[#313131] placeholder:text-[#5C5C5C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#313131] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
