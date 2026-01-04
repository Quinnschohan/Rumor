'use client';

import { use, useEffect, useState } from 'react';
import { Event, Guest, GuestStatus } from '@/types';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';

interface PageProps {
  params: Promise<{ eventId: string }> | { eventId: string };
}

type StatusFilter = 'ALL' | GuestStatus;
type PartySizeFilter = 'ALL' | '1' | '2-3' | '4+';

export default function EventGuestlistPage({ params }: PageProps) {
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { eventId } = resolvedParams;
  const [event, setEvent] = useState<Event | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPartySize, setEditPartySize] = useState(1);
  const [editNotes, setEditNotes] = useState('');
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [nameSearch, setNameSearch] = useState('');
  const [partySizeFilter, setPartySizeFilter] = useState<PartySizeFilter>('ALL');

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

  const filteredGuests = guests.filter((guest) => {
    // Status filter
    if (statusFilter !== 'ALL' && guest.status !== statusFilter) {
      return false;
    }

    // Name search filter
    if (nameSearch.trim() && !guest.name.toLowerCase().includes(nameSearch.toLowerCase())) {
      return false;
    }

    // Party size filter
    if (partySizeFilter !== 'ALL') {
      if (partySizeFilter === '1' && guest.partySize !== 1) {
        return false;
      } else if (partySizeFilter === '2-3' && (guest.partySize < 2 || guest.partySize > 3)) {
        return false;
      } else if (partySizeFilter === '4+' && guest.partySize < 4) {
        return false;
      }
    }

    return true;
  });

  const handleGuestClick = (guest: Guest) => {
    setSelectedGuest(guest);
    setEditName(guest.name);
    setEditEmail(guest.email);
    setEditPhone(guest.phoneNumber || '');
    setEditPartySize(guest.partySize);
    setEditNotes(guest.notes || '');
  };

  const handleCloseModal = () => {
    setSelectedGuest(null);
  };

  const handleUpdateGuest = async (updates: Partial<Guest>) => {
    if (!selectedGuest) return;

    try {
      const response = await fetch(
        `/api/events/${eventId}/guests/${selectedGuest.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        }
      );

      if (response.ok) {
        const updatedGuest = await response.json();
        setGuests((prev) =>
          prev.map((g) => (g.id === updatedGuest.id ? updatedGuest : g))
        );
        setSelectedGuest(updatedGuest);
        setEditName(updatedGuest.name);
        setEditEmail(updatedGuest.email);
        setEditPhone(updatedGuest.phoneNumber || '');
        setEditPartySize(updatedGuest.partySize);
        setEditNotes(updatedGuest.notes || '');
      }
    } catch (error) {
      console.error('Failed to update guest:', error);
    }
  };

  const handleStatusAction = async (newStatus: GuestStatus) => {
    await handleUpdateGuest({ status: newStatus });
  };

  const handleSaveEdit = async () => {
    if (!selectedGuest) return;
    await handleUpdateGuest({
      name: editName,
      email: editEmail,
      phoneNumber: editPhone || undefined,
      partySize: editPartySize,
      notes: editNotes || undefined,
    });
    handleCloseModal();
  };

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

  const getStatusBadgeVariant = (status: GuestStatus) => {
    switch (status) {
      case 'CONFIRMED':
        return 'success';
      case 'INVITED':
        return 'warning';
      case 'DECLINED':
        return 'error';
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

      {/* Filters Side Panel */}
      <div className="flex gap-6 mb-6">
        <div className="w-64 flex-shrink-0">
          <Card>
            <h2 className="text-lg font-semibold text-rumor-gray-900 mb-4">
              Filters
            </h2>

            {/* Name Search */}
            <div className="mb-4">
              <Input
                label="Search by name"
                type="text"
                value={nameSearch}
                onChange={(e) => setNameSearch(e.target.value)}
                placeholder="Enter name..."
              />
            </div>

            {/* Status Filter */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-rumor-gray-700 mb-2">
                Status
              </label>
              <div className="space-y-2">
                {(['ALL', 'INVITED', 'CONFIRMED', 'DECLINED'] as StatusFilter[]).map((status) => (
                  <label key={status} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value={status}
                      checked={statusFilter === status}
                      onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                      className="mr-2"
                    />
                    <span className="text-sm text-rumor-gray-700">
                      {status === 'ALL' ? 'All' : status}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Party Size Filter */}
            <div>
              <label className="block text-sm font-medium text-rumor-gray-700 mb-2">
                Party Size
              </label>
              <div className="space-y-2">
                {(['ALL', '1', '2-3', '4+'] as PartySizeFilter[]).map((size) => (
                  <label key={size} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="partySize"
                      value={size}
                      checked={partySizeFilter === size}
                      onChange={(e) => setPartySizeFilter(e.target.value as PartySizeFilter)}
                      className="mr-2"
                    />
                    <span className="text-sm text-rumor-gray-700">
                      {size === 'ALL' ? 'All' : size}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Guest List Table */}
        <div className="flex-1">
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
                  {filteredGuests.map((guest) => (
                <tr
                  key={guest.id}
                  className="hover:bg-rumor-gray-50 cursor-pointer"
                      onClick={() => handleGuestClick(guest)}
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

          {filteredGuests.length === 0 && (
            <div className="text-center py-12 text-rumor-gray-500">
              No guests found matching filters
            </div>
          )}
        </div>
      </div>

      {/* Guest Detail Modal */}
      {selectedGuest && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={handleCloseModal}
        >
          <div 
            className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-rumor-gray-900">
                  {selectedGuest.name}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-rumor-gray-400 hover:text-rumor-gray-600"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-rumor-gray-700 mb-1">
                    Status
                  </label>
                  <Badge variant={getStatusBadgeVariant(selectedGuest.status)}>
                    {selectedGuest.status}
                  </Badge>
                </div>

                {/* Name */}
                <div>
                  <Input
                    label="Name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>

                {/* Email */}
                <div>
                  <Input
                    label="Email"
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                  />
                </div>

                {/* Phone */}
                <div>
                  <Input
                    label="Phone"
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="Enter phone number..."
                  />
                </div>

                {/* Party Size */}
                <div>
                  <label className="block text-sm font-medium text-rumor-gray-700 mb-1">
                    Party Size
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editPartySize}
                    onChange={(e) => setEditPartySize(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 border border-rumor-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rumor-red focus:border-transparent"
                  />
                </div>

                {/* Invited Date */}
                <div>
                  <label className="block text-sm font-medium text-rumor-gray-700 mb-1">
                    Invited Date
                  </label>
                  <div className="text-sm text-rumor-gray-900">
                    {new Date(selectedGuest.invitedAt).toLocaleDateString()}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-rumor-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-rumor-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rumor-red focus:border-transparent"
                    placeholder="Enter notes..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-rumor-gray-200">
                  <div className="flex gap-3 flex-wrap">
                    <Button
                      variant="primary"
                      onClick={handleSaveEdit}
                    >
                      Save
                    </Button>
                    {selectedGuest.status === 'INVITED' && (
                      <>
                        <Button
                          variant="primary"
                          onClick={() => handleStatusAction('CONFIRMED')}
                        >
                          Confirm
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => handleStatusAction('DECLINED')}
                        >
                          Decline
                        </Button>
                      </>
                    )}
                    {selectedGuest.status === 'CONFIRMED' && (
                      <Button
                        variant="danger"
                        onClick={() => handleStatusAction('DECLINED')}
                      >
                        Decline
                      </Button>
                    )}
                    {selectedGuest.status === 'DECLINED' && (
                      <Button
                        variant="primary"
                        onClick={() => handleStatusAction('CONFIRMED')}
                      >
                        Re-confirm
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
