import { NextResponse } from 'next/server';
import dataStore from '@/lib/dataStore';
import { Guest } from '@/types';

interface RouteParams {
  params: Promise<{ eventId: string; guestId: string }> | { eventId: string; guestId: string };
}

export async function GET(request: Request, { params }: RouteParams) {
  const resolvedParams = params instanceof Promise ? await params : params;
  const guest = dataStore.getGuestById(
    resolvedParams.eventId,
    resolvedParams.guestId
  );

  if (!guest) {
    return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
  }

  return NextResponse.json(guest);
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const updates: Partial<Guest> = await request.json();

    const updatedGuest = dataStore.updateGuest(
      resolvedParams.eventId,
      resolvedParams.guestId,
      updates
    );

    if (!updatedGuest) {
      return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
    }

    return NextResponse.json(updatedGuest);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update guest' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const resolvedParams = params instanceof Promise ? await params : params;
  const deleted = dataStore.deleteGuest(
    resolvedParams.eventId,
    resolvedParams.guestId
  );

  if (!deleted) {
    return NextResponse.json({ error: 'Guest not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
