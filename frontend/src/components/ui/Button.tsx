import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-spruce text-[#FAF8F5] hover:bg-spruce-hover dark:bg-spruce-mint dark:text-[#0B1F17] dark:hover:bg-[#35B593] border border-transparent shadow-soft',
  secondary:
    'bg-terracotta text-[#FAF8F5] hover:bg-terracotta-hover dark:bg-terracotta-coral dark:text-[#1C120E] dark:hover:bg-[#EB7A57] border border-transparent shadow-soft',
  outline:
    'bg-surface-light text-[#1C1917] border border-stoneborder-light hover:bg-sand-light dark:bg-surface-dark dark:text-[#F5F2EC] dark:border-stoneborder-dark dark:hover:bg-sand-dark',
  ghost:
    'bg-transparent text-[#57534E] hover:bg-sand-light hover:text-[#1C1917] dark:text-[#B5AEA5] dark:hover:bg-sand-dark dark:hover:text-[#F5F2EC] border border-transparent',
  danger:
    'bg-[#B91C1C] text-[#FAF8F5] hover:bg-[#991B1B] dark:bg-[#DC2626] dark:hover:bg-[#B91C1C] border border-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-4.5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-sm rounded-2xl gap-2.5',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-semibold transition-colors duration-150 disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <span
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};
