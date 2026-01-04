import { NextResponse } from 'next/server';
import dataStore from '@/lib/dataStore';
import { Guest } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> | { eventId: string } }
) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const resolvedParams = params instanceof Promise ? await params : params;
  const guests = dataStore.getGuests(resolvedParams.eventId);

  return NextResponse.json(guests);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> | { eventId: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params;
    const body: Guest = await request.json();

    // Validate required fields
    if (!body.name || !body.email || !body.status) {
      return NextResponse.json(
        { error: 'Missing required fields: name, email, status' },
        { status: 400 }
      );
    }

    // Generate ID if not provided
    const guest: Guest = {
      ...body,
      id: body.id || `g${Date.now()}`,
      invitedAt: body.invitedAt || new Date().toISOString(),
      partySize: body.partySize || 1,
    };

    const createdGuest = dataStore.addGuest(resolvedParams.eventId, guest);

    return NextResponse.json(createdGuest, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create guest' },
      { status: 500 }
    );
  }
}
