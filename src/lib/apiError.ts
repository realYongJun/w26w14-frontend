import axios from 'axios';

function extractServerMessage(data: unknown): string | null {
  if (!data) return null;
  if (typeof data === 'string') {
    const message = data.trim();
    return message.length > 0 && message.length <= 300 ? message : null;
  }
  if (typeof data === 'object') {
    const record = data as Record<string, unknown>;
    for (const key of ['message', 'error_description', 'detail', 'error', 'msg']) {
      const value = record[key];
      if (typeof value === 'string' && value.trim()) {
        return value.trim();
      }
    }
  }
  return null;
}

export function getApiErrorStatus(error: unknown): number | null {
  if (axios.isAxiosError(error)) {
    return error.response?.status ?? null;
  }
  return null;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = '요청을 처리하는 중 문제가 발생했습니다.',
): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        return '요청 시간이 초과되었습니다. 서버 상태를 확인한 뒤 다시 시도해 주세요.';
      }
      return '서버에 연결할 수 없습니다. 백엔드 서버가 실행 중인지 확인해 주세요.';
    }

    const { status, data } = error.response;
    const serverMessage = extractServerMessage(data);

    if (status === 400) return serverMessage ?? '입력값을 확인해 주세요.';
    if (status === 401) return serverMessage ?? '인증에 실패했습니다. 이메일과 비밀번호를 확인해 주세요.';
    if (status === 403) return serverMessage ?? '이 작업을 수행할 권한이 없습니다.';
    if (status === 404) return serverMessage ?? '요청한 정보를 찾을 수 없습니다.';
    if (status === 409) return serverMessage ?? '이미 존재하는 데이터입니다.';
    if (status >= 500) return serverMessage ?? '서버에서 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
    return serverMessage ?? `요청이 실패했습니다. (오류 코드: ${status})`;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
