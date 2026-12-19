type NavigateFn = (to: string, options?: { replace?: boolean }) => void;

let navigateRef: NavigateFn | null = null;

export function registerNavigate(navigate: NavigateFn) {
  navigateRef = navigate;
}

export function clearRegisteredNavigate(navigate: NavigateFn) {
  if (navigateRef === navigate) {
    navigateRef = null;
  }
}

export function navigateToLogin() {
  if (navigateRef) {
    navigateRef('/login', { replace: true });
    return;
  }
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.replace('/login');
  }
}
