import { Link, useNavigate } from 'react-router';
import {
  AlertCircle,
  ArrowRight,
  Inbox,
  Loader2,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { RatingStars } from '@/components/RatingStars';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useHobbiesQuery } from '@/hooks/useHobbies';
import { getApiErrorMessage } from '@/lib/apiError';
import { formatDate } from '@/lib/format';
import type { HobbyResponse } from '@/types/api';

function HobbyCard({ hobby }: { hobby: HobbyResponse }) {
  return (
    <Link
      to={`/hobbies/${hobby.id}`}
      className="group block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Card className="h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-md">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <CardTitle className="line-clamp-1 text-lg">{hobby.name}</CardTitle>
            <Badge variant="secondary" className="shrink-0 rounded-full">
              {hobby.category}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-1 space-y-3">
          <RatingStars rating={hobby.rating} />
          <p className="line-clamp-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {hobby.description}
          </p>
        </CardContent>
        <CardFooter className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{formatDate(hobby.createdAt)}</span>
          <span className="inline-flex items-center gap-1 font-medium text-primary transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            자세히 보기
            <ArrowRight className="size-3.5" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

function HobbyListSkeleton() {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="취미 목록을 불러오는 중"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index}>
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-3 w-24" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export default function HobbyListPage() {
  const navigate = useNavigate();
  const {
    data: hobbies,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useHobbiesQuery();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">내 취미</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            내가 등록한 취미를 한눈에 확인하고 관리해 보세요.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => navigate('/hobbies/new')}
          className="w-full sm:w-auto"
        >
          <Plus />
          취미 등록
        </Button>
      </div>

      {isLoading ? (
        <HobbyListSkeleton />
      ) : isError ? (
        <Card role="alert">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">취미 목록을 불러오지 못했습니다</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                {getApiErrorMessage(error, '잠시 후 다시 시도해 주세요.')}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={isFetching ? 'animate-spin' : undefined} />
              다시 시도
            </Button>
          </CardContent>
        </Card>
      ) : !hobbies || hobbies.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <Inbox className="size-7" />
            </span>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">아직 등록한 취미가 없습니다</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                첫 번째 취미를 등록하고 나만의 취미 컬렉션을 만들어 보세요.
              </p>
            </div>
            <Button type="button" onClick={() => navigate('/hobbies/new')}>
              <Plus />
              첫 취미 등록하기
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>총 {hobbies.length}개의 취미</span>
            {isFetching && (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="size-3.5 animate-spin" />
                새로고침 중...
              </span>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hobbies.map((hobby) => (
              <HobbyCard key={hobby.id} hobby={hobby} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
