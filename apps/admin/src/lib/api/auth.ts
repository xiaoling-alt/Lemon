import { apiRequest } from '@/lib/api/client';

type LoginPayload = {
  token: string;
  user: {
    id: number;
    phone?: string | null;
    nickname?: string;
    role?: string;
  };
};

export function loginByPhone(phone: string, password: string) {
  return apiRequest<LoginPayload>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  });
}
