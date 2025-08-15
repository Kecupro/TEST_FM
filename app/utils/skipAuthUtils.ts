import { CurrentUser } from '@/app/(site)/cautrucdata';

/**
 * Kiểm tra xem có đang ở chế độ skipAuth không
 */
export const isSkipAuthMode = (): boolean => {
  return typeof window !== 'undefined' && window.location.search.includes('skipAuth=true');
};

/**
 * Tạo mock user cho chế độ skipAuth
 */
export const createMockUser = (): CurrentUser => {
  return {
    userId: 'mock-user-id',
    username: 'figma-user',
    role: 2 // Super admin role
  };
};

/**
 * Wrapper function để xử lý authentication check với skipAuth
 */
export const handleAuthCheck = async (
  authCheckFunction: () => Promise<CurrentUser | null>,
  setCurrentUser: (user: CurrentUser | null) => void,
  setLoading: (loading: boolean) => void,
  onError?: (error: string) => void
): Promise<void> => {
  // Kiểm tra xem có bỏ qua authentication không
  if (isSkipAuthMode()) {
    const mockUser = createMockUser();
    setCurrentUser(mockUser);
    setLoading(false);
    return;
  }

  try {
    const user = await authCheckFunction();
    setCurrentUser(user);
  } catch (error) {
    if (onError) {
      onError(error instanceof Error ? error.message : 'Lỗi khi kiểm tra quyền truy cập');
    }
  } finally {
    setLoading(false);
  }
};
