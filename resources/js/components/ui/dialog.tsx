import { Dialog as RadixDialog } from 'radix-ui';
import { X } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

export function DialogContent({
    className,
    children,
    title,
    description,
    ...props
}: React.ComponentPropsWithoutRef<typeof RadixDialog.Content> & {
    title: string;
    description?: string;
}) {
    return (
        <RadixDialog.Portal>
            <RadixDialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px]" />
            <RadixDialog.Content
                className={cn(
                    'fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-xl focus:outline-none',
                    className,
                )}
                {...props}
            >
                <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                        <RadixDialog.Title className="text-lg font-semibold text-foreground">
                            {title}
                        </RadixDialog.Title>
                        {description && (
                            <RadixDialog.Description className="mt-1 text-sm text-muted-foreground">
                                {description}
                            </RadixDialog.Description>
                        )}
                    </div>
                    <RadixDialog.Close
                        aria-label="Tutup dialog"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <X className="h-4 w-4" />
                    </RadixDialog.Close>
                </div>
                {children}
            </RadixDialog.Content>
        </RadixDialog.Portal>
    );
}
