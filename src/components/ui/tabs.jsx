import { Tabs as TabsPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"

const Tabs = TabsPrimitive.Root

const TabsList = ({ className, ...props }) => (
  <TabsPrimitive.List
    className={cn("inline-flex w-full items-center gap-2", className)}
    {...props}
  />
)

const TabsTrigger = ({ className, ...props }) => (
  <TabsPrimitive.Trigger
    className={cn(
      "inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-full bg-[#F6FBDE] px-4 text-base font-semibold text-[#5C5C5C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#313131] disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-[#D4E95A] data-[state=active]:text-[#313131]",
      className
    )}
    {...props}
  />
)

const TabsContent = ({ className, ...props }) => (
  <TabsPrimitive.Content
    className={cn("mt-2 focus-visible:outline-none", className)}
    {...props}
  />
)

export { Tabs, TabsList, TabsTrigger, TabsContent }
