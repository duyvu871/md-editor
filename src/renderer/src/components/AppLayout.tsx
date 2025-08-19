import { ComponentProps, forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

export const RootLayout = ({ children, className, ...props }: ComponentProps<'main'>) => {
  return (
    <main className={twMerge('rounded-2xl overflow-hidden flex flex-row h-screen bg-background/60 backdrop-blur-2xl', className)} {...props}>
      {children}
    </main>
  )
}

export const Sidebar = ({ className, children, ...props }: ComponentProps<'aside'>) => {
  return (
    <aside
      className={twMerge('w-[250px] mt-8 h-[100vh + 10px] overflow-auto bg-background/70 blur-2xl', className)}
      {...props}
    >
      {children}
    </aside>
  )
}

export const Content = forwardRef<HTMLDivElement, ComponentProps<'div'>>(
  ({ children, className, ...props }, ref) => (
    <div
      ref={ref}
      className={twMerge('flex-1 overflow-hidden bg-default-50/70 text-foreground pt-8', className)}
      {...props}
    >
      {children}
    </div>
  )
)

Content.displayName = 'Content'
