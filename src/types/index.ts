export type EventStatus = 'upcoming' | 'past' | 'cancelled';

export type GuestStatus = 'INVITED' | 'CONFIRMED' | 'DECLINED';

export interface Event {
  id: string;
  name: string;
  date: string;
  location: string;
  status: EventStatus;
  guestCount: number;
  confirmedCount: number;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  status: GuestStatus;
  partySize: number;
  phoneNumber?: string;
  notes?: string;
  invitedAt: string;
}
