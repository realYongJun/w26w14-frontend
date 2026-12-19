import { useState, type FormEvent } from 'react';
import { Loader2, Save, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { HobbyFormValues } from '@/types/api';

type FieldName = 'name' | 'category' | 'rating' | 'description';
type FieldErrors = Partial<Record<FieldName, string>>;

interface HobbyFormProps {
  initialValues?: HobbyFormValues;
  submitLabel: string;
  submittingLabel?: string;
  isSubmitting?: boolean;
  onSubmit: (values: HobbyFormValues) => void | Promise<void>;
  onCancel?: () => void;
}

export function HobbyForm({
  initialValues,
  submitLabel,
  submittingLabel = '저장 중...',
  isSubmitting = false,
  onSubmit,
  onCancel,
}: HobbyFormProps) {
  const [name, setName] = useState(initialValues?.name ?? '');
  const [category, setCategory] = useState(initialValues?.category ?? '');
  const [rating, setRating] = useState<number | null>(initialValues?.rating ?? null);
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [errors, setErrors] = useState<FieldErrors>({});

  const clearError = (field: FieldName) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = '취미 이름을 입력해 주세요.';
    }
    if (!category.trim()) {
      nextErrors.category = '분류를 입력해 주세요.';
    }
    if (rating === null || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      nextErrors.rating = '평점을 1~5 사이에서 선택해 주세요.';
    }
    if (!description.trim()) {
      nextErrors.description = '설명을 입력해 주세요.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || rating === null) {
      return;
    }

    await onSubmit({
      name: name.trim(),
      category: category.trim(),
      rating,
      description: description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="hobby-name">취미 이름</Label>
        <Input
          id="hobby-name"
          name="name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearError('name');
          }}
          placeholder="예: 통기타"
          autoComplete="off"
          maxLength={100}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'hobby-name-error' : undefined}
        />
        {errors.name && (
          <p id="hobby-name-error" className="text-sm text-destructive" role="alert">
            {errors.name}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="hobby-category">분류</Label>
        <Input
          id="hobby-category"
          name="category"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            clearError('category');
          }}
          placeholder="예: 음악"
          autoComplete="off"
          maxLength={100}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={errors.category ? 'hobby-category-error' : undefined}
        />
        {errors.category && (
          <p id="hobby-category-error" className="text-sm text-destructive" role="alert">
            {errors.category}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label id="hobby-rating-label">평점 (1~5)</Label>
        <div
          role="radiogroup"
          aria-labelledby="hobby-rating-label"
          aria-invalid={Boolean(errors.rating)}
          aria-describedby={errors.rating ? 'hobby-rating-error' : undefined}
          className="flex flex-wrap items-center gap-1"
        >
          {[1, 2, 3, 4, 5].map((value) => {
            const active = rating !== null && value <= rating;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value}점`}
                disabled={isSubmitting}
                onClick={() => {
                  setRating(value);
                  clearError('rating');
                }}
                className={cn(
                  'rounded-md p-1 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                  active ? 'text-amber-500' : 'text-muted-foreground/45 hover:text-amber-400',
                )}
              >
                <Star className={cn('size-8', active && 'fill-current')} />
              </button>
            );
          })}
          <span className="ml-2 text-sm text-muted-foreground">
            {rating !== null ? `${rating} / 5` : '별을 눌러 선택해 주세요'}
          </span>
        </div>
        {errors.rating && (
          <p id="hobby-rating-error" className="text-sm text-destructive" role="alert">
            {errors.rating}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="hobby-description">설명</Label>
        <Textarea
          id="hobby-description"
          name="description"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            clearError('description');
          }}
          placeholder="취미에 대해 자유롭게 설명해 주세요."
          rows={5}
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'hobby-description-error' : undefined}
          className="min-h-32 resize-y"
        />
        {errors.description && (
          <p id="hobby-description-error" className="text-sm text-destructive" role="alert">
            {errors.description}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            취소
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Save />
          )}
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
