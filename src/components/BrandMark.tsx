interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const dims =
    size === 'lg'
      ? 'w-7 h-7 border-[3.5px]'
      : size === 'sm'
        ? 'w-5 h-5 border-[2.5px]'
        : 'w-6 h-6 border-[3px]';

  const dotDims =
    size === 'lg'
      ? 'w-2.5 h-2.5 -top-1.5 -right-1.5'
      : size === 'sm'
        ? 'w-1.5 h-1.5 -top-1 -right-1'
        : 'w-2 h-2 -top-1 -right-1';

  return (
    <span
      aria-hidden="true"
      className={`relative inline-block rounded-full border-zinc-900 dark:border-zinc-100 shrink-0 ${dims}`}
    >
      <span
        className={`absolute rounded-full bg-[#ff8fa8] ${dotDims}`}
      />
    </span>
  );
}
