import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
    {
        variants: {
            variant: {
                default: 'bg-accent text-accent-foreground',
                primary: 'bg-primary text-primary-foreground',
                secondary: 'bg-muted text-muted-foreground',
                success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
                warning: 'bg-amber-50 text-amber-800 border border-amber-200',
                destructive: 'bg-red-50 text-red-800 border border-red-200',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLSpanElement>,
        VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
    return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
