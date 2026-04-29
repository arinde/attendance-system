import { cn } from '@/lib/utils';

interface AvatarInitialsProps {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-11 h-11 text-base',
};

export function AvatarInitials({ initials, size = 'md', className }: AvatarInitialsProps) {
  return (
    <div
      className={cn(
        'rounded-full bg-indigo-100 text-indigo-700 font-semibold flex items-center justify-center flex-shrink-0',
        sizeMap[size],
        className,
      )}
    >
      {initials}
    </div>
  );
}
