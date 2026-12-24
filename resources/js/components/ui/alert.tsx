import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Alert({
    variant = 'success',
    message,
    className,
}: {
    variant?: 'success' | 'error';
    message?: string | null;
    className?: string;
}) {
    if (!message) return null;

    const isError = variant === 'error';
    return (
        <div
            role="status"
            className={cn(
                'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
                isError
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900',
                className,
            )}
        >
            {isError ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span>{message}</span>
        </div>
    );
}
