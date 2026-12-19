import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import {
  Check,
  Loader2,
  LogOut,
  Palette,
  Plus,
  ServerCog,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { logout as logoutApi } from '@/api/authApi';
import { Button } from '@/components/ui/button';
import { useNetworkStore } from '@/lib/networkStore';
import { queryClient } from '@/lib/queryClient';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/useAuthStore';

export default function Layout() {
  const navigate = useNavigate();
  const email = useAuthStore((state) => state.email);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const isSlow = useNetworkStore((state) => state.isSlow);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await logoutApi();
      toast.success('로그아웃되었습니다.');
    } catch {
      toast.info('서버 로그아웃 요청에 실패했지만 로그아웃되었습니다.');
    } finally {
      clearAuth();
      queryClient.clear();
      navigate('/login', { replace: true });
      setIsLoggingOut(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors',
      isActive
        ? 'bg-secondary text-secondary-foreground'
        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
    );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <Link
            to="/"
            className="mr-2 inline-flex items-center gap-2 rounded-md text-lg font-bold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Palette className="size-4.5" />
            </span>
            <span>Hobby List</span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="주요 메뉴">
            <NavLink to="/" end className={navLinkClass}>
              <Check className="size-4" />
              취미 목록
            </NavLink>
            <NavLink to="/hobbies/new" className={navLinkClass}>
              <Plus className="size-4" />
              취미 등록
            </NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {email && (
              <span
                className="hidden max-w-48 items-center gap-1.5 truncate text-sm text-muted-foreground sm:inline-flex"
                title={email}
              >
                <User className="size-4 shrink-0" />
                <span className="truncate">{email}</span>
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <Loader2 className="animate-spin" />
              ) : (
                <LogOut />
              )}
              로그아웃
            </Button>
          </div>
        </div>
      </header>

      {isSlow && (
        <div
          role="status"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center gap-2">
            <ServerCog className="size-4 shrink-0 animate-pulse" />
            <span>
              백엔드 서버 응답을 기다리고 있습니다. 서버가 시작 중일 수 있으니 잠시만 기다려 주세요.
            </span>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-7 sm:py-9">
        <Outlet />
      </main>

      <footer className="border-t py-4 text-center text-xs text-muted-foreground">
        Hobby List — 나만의 취미를 기록하고 관리하세요.
      </footer>
    </div>
  );
}
