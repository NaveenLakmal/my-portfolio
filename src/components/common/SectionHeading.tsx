import type { ReactNode } from 'react';

interface SectionHeadingProps {
  kicker: string;
  headlinePrefix: string;
  headlineHighlight: string;
  headlineSuffix?: string;
  description?: string;
  align?: 'left' | 'center' | 'split';
  action?: ReactNode;
}

export default function SectionHeading({
  kicker,
  headlinePrefix,
  headlineHighlight,
  headlineSuffix = '',
  description,
  align = 'left',
  action,
}: SectionHeadingProps) {
  if (align === 'split') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 lg:mb-14">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2.5 text-sm text-[#D4D7D0] mb-4">
            <span
              className="w-1.5 h-1.5 bg-[#C8FF24] shrink-0"
              aria-hidden="true"
            />
            <span>{kicker}</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-semibold tracking-[-0.03em] leading-[1.08] text-white">
            {headlinePrefix}{' '}
            <span className="text-[#C8FF24]">{headlineHighlight}</span>
            {headlineSuffix ? ` ${headlineSuffix}` : ''}
          </h2>
        </div>
        {(description || action) && (
          <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-end gap-5">
            {description && (
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#9BA096] lg:text-right max-w-md">
                {description}
              </p>
            )}
            {action}
          </div>
        )}
      </div>
    );
  }

  const isCentered = align === 'center';

  return (
    <div
      className={`mb-12 lg:mb-14 ${isCentered ? 'text-center mx-auto max-w-3xl' : 'max-w-2xl'}`}
    >
      <div
        className={`inline-flex items-center gap-2.5 text-sm text-[#D4D7D0] mb-4 ${isCentered ? 'justify-center' : ''}`}
      >
        <span
          className="w-1.5 h-1.5 bg-[#C8FF24] shrink-0"
          aria-hidden="true"
        />
        <span>{kicker}</span>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-semibold tracking-[-0.03em] leading-[1.08] text-white">
        {headlinePrefix}{' '}
        <span className="text-[#C8FF24]">{headlineHighlight}</span>
        {headlineSuffix ? ` ${headlineSuffix}` : ''}
      </h2>
      {description && (
        <p
          className={`mt-4 text-sm sm:text-[15px] leading-relaxed text-[#9BA096] ${isCentered ? 'mx-auto max-w-xl' : 'max-w-xl'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
