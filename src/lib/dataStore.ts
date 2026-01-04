import { Event, Guest } from '@/types';
import { mockEvents, mockGuests } from '@/data/mockData';

class DataStore {
  private events: Event[];
  private guests: Record<string, Guest[]>;

  constructor() {
    // Initialize with mock data
    this.events = [...mockEvents];
    this.guests = JSON.parse(JSON.stringify(mockGuests));
  }

  // Events methods
  getEvents(): Event[] {
    return this.events;
  }

  getEventById(id: string): Event | undefined {
    return this.events.find((event) => event.id === id);
  }

  addEvent(event: Event): Event {
    this.events.push(event);
    this.guests[event.id] = [];
    return event;
  }

  updateEvent(id: string, updates: Partial<Event>): Event | null {
    const index = this.events.findIndex((event) => event.id === id);
    if (index === -1) return null;

    this.events[index] = { ...this.events[index], ...updates };
    return this.events[index];
  }

  deleteEvent(id: string): boolean {
    const index = this.events.findIndex((event) => event.id === id);
    if (index === -1) return false;

    this.events.splice(index, 1);
    delete this.guests[id];
    return true;
  }

  // Guests methods
  getGuests(eventId: string): Guest[] {
    return this.guests[eventId] || [];
  }

  getGuestById(eventId: string, guestId: string): Guest | undefined {
    return this.guests[eventId]?.find((guest) => guest.id === guestId);
  }

  addGuest(eventId: string, guest: Guest): Guest {
    if (!this.guests[eventId]) {
      this.guests[eventId] = [];
    }

    this.guests[eventId].push(guest);

    // Update event guest counts
    const event = this.getEventById(eventId);
    if (event) {
      event.guestCount = this.guests[eventId].length;
      event.confirmedCount = this.guests[eventId].filter(
        (g) => g.status === 'CONFIRMED'
      ).length;
    }

    return guest;
  }

  updateGuest(
    eventId: string,
    guestId: string,
    updates: Partial<Guest>
  ): Guest | null {
    const guestList = this.guests[eventId];
    if (!guestList) return null;

    const index = guestList.findIndex((guest) => guest.id === guestId);
    if (index === -1) return null;

    guestList[index] = { ...guestList[index], ...updates };

    // Update event confirmed count if status changed
    if (updates.status) {
      const event = this.getEventById(eventId);
      if (event) {
        event.confirmedCount = guestList.filter(
          (g) => g.status === 'CONFIRMED'
        ).length;
      }
    }

    return guestList[index];
  }

  deleteGuest(eventId: string, guestId: string): boolean {
    const guestList = this.guests[eventId];
    if (!guestList) return false;

    const index = guestList.findIndex((guest) => guest.id === guestId);
    if (index === -1) return false;

    guestList.splice(index, 1);

    // Update event guest counts
    const event = this.getEventById(eventId);
    if (event) {
      event.guestCount = guestList.length;
      event.confirmedCount = guestList.filter(
        (g) => g.status === 'CONFIRMED'
      ).length;
    }

    return true;
  }

  // Utility method to reset data
  reset(): void {
    this.events = [...mockEvents];
    this.guests = JSON.parse(JSON.stringify(mockGuests));
  }
}

// Create a singleton instance
const dataStore = new DataStore();

export default dataStore;
