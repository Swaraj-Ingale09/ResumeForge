import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 relative overflow-hidden',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-5 py-2.5 text-sm shadow-sm',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl px-5 py-2.5 text-sm shadow-sm',
        outline: 'border border-border/50 bg-background hover:bg-muted/50 hover:text-foreground rounded-xl px-5 py-2.5 text-sm',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-xl px-5 py-2.5 text-sm',
        ghost: 'hover:bg-muted/50 hover:text-foreground rounded-xl px-5 py-2.5 text-sm',
        link: 'text-primary underline-offset-4 hover:underline p-0 h-auto',
        magenta: 'bg-accent-magenta text-white hover:bg-accent-magenta/90 rounded-xl px-5 py-2.5 text-sm shadow-sm shadow-accent-magenta/20',
      },
      size: {
        default: 'h-10 px-5 py-2.5',
        sm: 'h-8 px-3.5 text-xs rounded-lg',
        lg: 'h-12 px-8 text-base rounded-xl',
        icon: 'h-10 w-10 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 pointer-events-none" />
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
