export type RealtimeEventType =
  | 'cart.updated'
  | 'orders.updated'
  | 'addresses.updated'
  | 'profile.updated'
  | 'comments.updated';

export type RealtimeEvent = {
  type: RealtimeEventType;
  ts: number;
  payload?: Record<string, unknown>;
};

