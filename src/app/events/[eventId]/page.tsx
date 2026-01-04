'use client';

import { use, useEffect, useState } from 'react';
import { Event, Guest } from '@/types';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

interface PageProps {
  params: Promise<{ eventId: string }> | { eventId: string };
}

export default function EventGuestlistPage({ params }: PageProps) {
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { eventId } = resolvedParams;
  const [event, setEvent] = useState<Event | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/events').then((res) => res.json()),
      fetch(`/api/events/${eventId}/guests`).then((res) => res.json()),
    ]).then(([eventsData, guestsData]) => {
      const foundEvent = eventsData.find((e: Event) => e.id === eventId);
      setEvent(foundEvent);
      setGuests(guestsData);
      setLoading(false);
    });
  }, [eventId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-rumor-gray-500">Loading guest list...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-rumor-gray-500">Event not found</div>
      </div>
    );
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'success';
      case 'INVITED':
        return 'warning';
      case 'DECLINED':
        return 'error';
      default:
        return 'default';
    }
  };

  const statusCounts = {
    INVITED: guests.filter((g) => g.status === 'INVITED').length,
    CONFIRMED: guests.filter((g) => g.status === 'CONFIRMED').length,
    DECLINED: guests.filter((g) => g.status === 'DECLINED').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.history.back()}
          className="mb-4"
        >
          ← Back to Events
        </Button>

        <h1 className="text-3xl font-bold text-rumor-gray-900 mb-2">
          {event.name}
        </h1>

        <div className="flex gap-4 text-sm text-rumor-gray-600">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>{new Date(event.date).toLocaleDateString()}</span>
          </div>

          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>{event.location}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-rumor-gray-200 p-4">
          <div className="text-2xl font-bold text-rumor-gray-900">
            {statusCounts.INVITED}
          </div>
          <div className="text-sm text-rumor-gray-600">Invited</div>
        </div>
        <div className="bg-white rounded-lg border border-rumor-gray-200 p-4">
          <div className="text-2xl font-bold text-green-600">
            {statusCounts.CONFIRMED}
          </div>
          <div className="text-sm text-rumor-gray-600">Confirmed</div>
        </div>
        <div className="bg-white rounded-lg border border-rumor-gray-200 p-4">
          <div className="text-2xl font-bold text-red-600">
            {statusCounts.DECLINED}
          </div>
          <div className="text-sm text-rumor-gray-600">Declined</div>
        </div>
      </div>

      {/* TODO: Add filters here */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <h3 className="font-semibold text-yellow-900 mb-2">
          Assessment Task 1: Add Filters
        </h3>
        <p className="text-sm text-yellow-800">
          Add filtering functionality to allow filtering guests by:
        </p>
        <ul className="list-disc list-inside text-sm text-yellow-800 mt-2">
          <li>Status (INVITED, CONFIRMED, DECLINED)</li>
          <li>Search by name</li>
          <li>Party size (e.g., 1, 2-3, 4+)</li>
        </ul>
      </div>

      {/* Guest List Table */}
      <div className="bg-white rounded-lg border border-rumor-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-rumor-gray-200">
            <thead className="bg-rumor-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-rumor-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-rumor-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-rumor-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-rumor-gray-500 uppercase tracking-wider">
                  Party Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-rumor-gray-500 uppercase tracking-wider">
                  Invited At
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-rumor-gray-200">
              {guests.map((guest) => (
                <tr
                  key={guest.id}
                  className="hover:bg-rumor-gray-50 cursor-pointer"
                  onClick={() => {
                    // TODO: Assessment Task 2 - Add click handler to show guest details
                    console.log('Clicked guest:', guest);
                    alert(
                      'Assessment Task 2: Implement guest detail view with status-based CTAs'
                    );
                  }}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-rumor-gray-900">
                      {guest.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-rumor-gray-500">
                      {guest.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={getStatusBadgeVariant(guest.status)}>
                      {guest.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-rumor-gray-900">
                      {guest.partySize}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-rumor-gray-500">
                      {new Date(guest.invitedAt).toLocaleDateString()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {guests.length === 0 && (
        <div className="text-center py-12 text-rumor-gray-500">
          No guests found for this event
        </div>
      )}

      {/* Assessment Task 2 Reminder */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
        <h3 className="font-semibold text-yellow-900 mb-2">
          Assessment Task 2: Guest Detail View
        </h3>
        <p className="text-sm text-yellow-800">
          When clicking on a guest, show a modal or side panel with guest details
          and different action buttons based on their status:
        </p>
        <ul className="list-disc list-inside text-sm text-yellow-800 mt-2">
          <li>INVITED: Show "Send Reminder" and "Cancel Invite" buttons</li>
          <li>CONFIRMED: Show "Check In" and "View QR Code" buttons</li>
          <li>DECLINED: Show "Re-invite" and "Remove from List" buttons</li>
        </ul>
      </div>
    </div>
  );
}
