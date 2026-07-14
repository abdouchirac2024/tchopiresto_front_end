import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-sand-700 mb-1.5">
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          className={cn(
            'input',
            error && 'border-fire-500 focus:ring-fire-500/30 focus:border-fire-500',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-fire-600">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
