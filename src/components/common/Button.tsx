import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

type ButtonVariant = 'primary' | 'outline' | 'subtle';
type ButtonSize = 'sm' | 'md' | 'lg';

interface SharedButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  showArrow?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

type AnchorButtonProps = SharedButtonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type NativeButtonProps = SharedButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type ButtonProps = AnchorButtonProps | NativeButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#C8FF24] text-[#050505] font-semibold border border-[#C8FF24] hover:bg-[#d8ff5e] hover:border-[#d8ff5e] shadow-[0_8px_28px_rgba(200,255,36,0.16)]',
  outline:
    'bg-transparent text-white font-medium border border-[#C8FF24]/45 hover:border-[#C8FF24] hover:text-[#C8FF24] hover:bg-[#C8FF24]/5',
  subtle:
    'bg-[#141712] text-white font-medium border border-white/12 hover:border-[#C8FF24]/50 hover:text-[#C8FF24]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs gap-1.5 min-h-[38px]',
  md: 'px-5 py-2.5 text-sm gap-2 min-h-[44px]',
  lg: 'px-6 py-3 text-sm gap-2.5 min-h-[48px]',
};

export default function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    showArrow = false,
    icon,
    children,
    className = '',
  } = props;

  const baseClasses = [
    'group inline-flex items-center justify-center rounded-md whitespace-nowrap shrink-0',
    'transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out',
    'active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ].join(' ');

  const content = (
    <>
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {showArrow && (
        <ArrowUpRight
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      )}
    </>
  );

  if (typeof props.href === 'string') {
    const {
      variant: _v,
      size: _s,
      showArrow: _a,
      icon: _i,
      children: _c,
      className: _cl,
      ...anchorRest
    } = props;
    return (
      <a className={baseClasses} {...anchorRest}>
        {content}
      </a>
    );
  }

  const {
    variant: _v,
    size: _s,
    showArrow: _a,
    icon: _i,
    children: _c,
    className: _cl,
    type = 'button',
    ...buttonRest
  } = props;

  return (
    <button type={type} className={baseClasses} {...buttonRest}>
      {content}
    </button>
  );
}
