import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { HobbyForm } from '@/components/HobbyForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCreateHobbyMutation } from '@/hooks/useHobbies';
import { getApiErrorMessage } from '@/lib/apiError';
import type { HobbyFormValues } from '@/types/api';

export default function HobbyCreatePage() {
  const navigate = useNavigate();
  const createMutation = useCreateHobbyMutation();

  const handleSubmit = async (values: HobbyFormValues) => {
    try {
      await createMutation.mutateAsync(values);
      toast.success('취미가 등록되었습니다.');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, '취미 등록에 실패했습니다.'));
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ml-2 mb-2 text-muted-foreground"
          onClick={() => navigate('/')}
        >
          <ArrowLeft />
          목록으로
        </Button>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">새 취미 등록</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          나의 새로운 취미를 자세히 기록해 보세요.
        </p>
      </div>

      <Card>
        <CardContent>
          <HobbyForm
            submitLabel="등록하기"
            submittingLabel="등록 중..."
            isSubmitting={createMutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/')}
          />
        </CardContent>
      </Card>
    </div>
  );
}
