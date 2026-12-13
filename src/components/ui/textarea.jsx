import { cn } from "@/lib/utils"

function Textarea({ className, style, ...props }) {
  return (
    <textarea
      // inline-стиль сильнее любых правил в styles.css, поэтому ручка растягивания точно отключена
      style={{ resize: "none", ...style }}
      className={cn(
        "flex min-h-24 w-full resize-none rounded-xl border-2 border-[#313131] bg-[#F6FBDE] px-3 py-2 text-base text-[#313131] placeholder:text-[#5C5C5C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#313131] disabled:cursor-not-allowed disabled:opacity-50",
        // Тонкая полоса прокрутки в стиле приложения (без стрелок), с отступами от углов
        "[&::-webkit-scrollbar]:w-3",
        "[&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-button]:h-0 [&::-webkit-scrollbar-button]:w-0",
        "[&::-webkit-scrollbar-track]:my-2 [&::-webkit-scrollbar-track]:bg-transparent",
        "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[#313131] [&::-webkit-scrollbar-thumb]:bg-clip-content",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }