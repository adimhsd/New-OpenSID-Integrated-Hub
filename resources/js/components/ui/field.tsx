import * as React from 'react';
import { cn } from '@/lib/utils';

export function Field({
    className,
    children,
    ...props
}: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn('space-y-1.5', className)} {...props}>
            {children}
        </div>
    );
}

export function FieldLabel({
    className,
    required,
    children,
    ...props
}: React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }) {
    return (
        <label
            className={cn('block text-sm font-medium text-foreground', className)}
            {...props}
        >
            {children}
            {required && <span className="ml-1 text-destructive" aria-hidden="true">*</span>}
        </label>
    );
}

export function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <p role="alert" className="text-xs font-medium text-destructive">
            {message}
        </p>
    );
}

export function FieldHint({ children }: { children: React.ReactNode }) {
    return <p className="text-xs text-muted-foreground">{children}</p>;
}
