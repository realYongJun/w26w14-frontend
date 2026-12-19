import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingStarsProps {
  rating: number;
  size?: 'sm' | 'md';
  showValue?: boolean;
  className?: string;
}

export function RatingStars({
  rating,
  size = 'sm',
  showValue = true,
  className,
}: RatingStarsProps) {
  const safeRating = Math.max(0, Math.min(5, Math.round(rating)));
  const starClass = size === 'sm' ? 'size-4' : 'size-5';

  return (
    <div
      className={cn('inline-flex items-center gap-1', className)}
      role="img"
      aria-label={`평점 ${safeRating}점 (5점 만점)`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((value) => (
          <Star
            key={value}
            className={cn(
              starClass,
              value <= safeRating
                ? 'fill-amber-400 text-amber-400'
                : 'text-muted-foreground/35',
            )}
          />
        ))}
      </span>
      {showValue && (
        <span className="ml-1 text-sm font-medium text-muted-foreground" aria-hidden="true">
          {safeRating}/5
        </span>
      )}
    </div>
  );
}
