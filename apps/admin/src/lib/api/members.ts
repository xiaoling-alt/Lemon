import { apiRequest } from '@/lib/api/client';

export type MemberListItem = {
  id: number;
  nickname: string;
  phone: string;
  role: string;
  member_level: number;
  points: number;
  status: number;
  created_at: string;
  orders: number;
};

export type MemberDetailPayload = {
  user: {
    id: number;
    nickname: string;
    phone: string;
    role: string;
    member_level: number;
    points: number;
    status: number;
    created_at: string;
  };
  addresses: {
    id: number;
    receiver: string;
    phone: string;
    province: string;
    city: string;
    district: string;
    detail: string;
    is_default: boolean;
  }[];
  orders: {
    id: number;
    order_no: string;
    status: number;
    pay_amount: number | string;
    created_at: string;
  }[];
};

export function fetchMembers() {
  return apiRequest<MemberListItem[]>('/users');
}

export function fetchMemberDetail(id: number) {
  return apiRequest<MemberDetailPayload>(`/users/${id}`);
}
