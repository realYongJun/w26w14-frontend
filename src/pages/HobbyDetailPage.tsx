import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Loader2,
  Pencil,
  RefreshCw,
  SearchX,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { HobbyForm } from '@/components/HobbyForm';
import { RatingStars } from '@/components/RatingStars';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useDeleteHobbyMutation,
  useHobbyQuery,
  useUpdateHobbyMutation,
} from '@/hooks/useHobbies';
import { getApiErrorMessage, getApiErrorStatus } from '@/lib/apiError';
import { formatDateTime } from '@/lib/format';
import type { HobbyFormValues } from '@/types/api';

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-6" aria-busy="true" aria-label="취미 상세 정보를 불러오는 중">
      <Skeleton className="h-8 w-24" />
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-40" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </CardContent>
      </Card>
    </div>
  );
}

export default function HobbyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: hobby, isLoading, isError, error, refetch, isFetching } = useHobbyQuery(id);

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const updateMutation = useUpdateHobbyMutation(id ?? '');
  const deleteMutation = useDeleteHobbyMutation(id ?? '');

  if (!id) {
    return <Navigate to="/" replace />;
  }

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!hobby) {
    const status = getApiErrorStatus(error);

    if (status === 404) {
      return (
        <Card className="mx-auto max-w-2xl" role="alert">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <SearchX className="size-7" />
            </span>
            <div className="space-y-1">
              <h1 className="text-xl font-semibold">취미를 찾을 수 없습니다</h1>
              <p className="max-w-md text-sm text-muted-foreground">
                삭제되었거나 존재하지 않는 취미입니다. 목록에서 다른 취미를 확인해 주세요.
              </p>
            </div>
            <Button type="button" onClick={() => navigate('/', { replace: true })}>
              <ArrowLeft />
              목록으로 돌아가기
            </Button>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card className="mx-auto max-w-2xl" role="alert">
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="size-7" />
          </span>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold">취미 정보를 불러오지 못했습니다</h1>
            <p className="max-w-md text-sm text-muted-foreground">
              {isError
                ? getApiErrorMessage(error, '잠시 후 다시 시도해 주세요.')
                : '잠시 후 다시 시도해 주세요.'}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={isFetching ? 'animate-spin' : undefined} />
              다시 시도
            </Button>
            <Button type="button" onClick={() => navigate('/', { replace: true })}>
              <ArrowLeft />
              목록으로 돌아가기
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${hobby.name} ${hobby.category}`,
  )}`;

  const handleUpdate = async (values: HobbyFormValues) => {
    try {
      await updateMutation.mutateAsync(values);
      toast.success('취미가 수정되었습니다.');
      setIsEditing(false);
    } catch (updateError) {
      toast.error(getApiErrorMessage(updateError, '취미 수정에 실패했습니다.'));
    }
  };

  const handleDelete = async () => {
    if (deleteMutation.isPending) return;
    try {
      await deleteMutation.mutateAsync();
      setIsDeleteDialogOpen(false);
      toast.success('취미가 삭제되었습니다.');
      navigate('/', { replace: true });
    } catch (deleteError) {
      setIsDeleteDialogOpen(false);
      toast.error(getApiErrorMessage(deleteError, '취미 삭제에 실패했습니다.'));
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ml-2 text-muted-foreground"
          onClick={() => navigate('/')}
        >
          <ArrowLeft />
          목록으로
        </Button>
      </div>

      {isEditing ? (
        <>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">취미 수정</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              취미 정보를 수정한 뒤 저장해 주세요.
            </p>
          </div>
          <Card>
            <CardContent>
              <HobbyForm
                initialValues={{
                  name: hobby.name,
                  category: hobby.category,
                  rating: hobby.rating,
                  description: hobby.description,
                }}
                submitLabel="수정 완료"
                submittingLabel="수정 중..."
                isSubmitting={updateMutation.isPending}
                onSubmit={handleUpdate}
                onCancel={() => setIsEditing(false)}
              />
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          <Card>
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="rounded-full">
                  {hobby.category}
                </Badge>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="size-3.5" />
                  {formatDateTime(hobby.createdAt)}
                </span>
              </div>
              <CardTitle className="text-2xl tracking-tight break-words sm:text-3xl">
                {hobby.name}
              </CardTitle>
              <div>
                <RatingStars rating={hobby.rating} size="md" />
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="rounded-lg border bg-muted/40 p-4">
                <h2 className="mb-2 text-sm font-semibold text-foreground">설명</h2>
                <p className="text-sm leading-relaxed break-words whitespace-pre-line text-muted-foreground">
                  {hobby.description}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Button asChild className="w-full sm:w-auto">
                  <a
                    href={youtubeSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink />
                    관련 영상 검색
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => setIsEditing(true)}
                >
                  <Pencil />
                  수정
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <Trash2 />
                  삭제
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          if (!deleteMutation.isPending) {
            setIsDeleteDialogOpen(open);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>정말 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              ‘{hobby.name}’ 취미가 영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              취소
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDelete()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Trash2 />
              )}
              {deleteMutation.isPending ? '삭제 중...' : '삭제하기'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
