import { NextResponse } from 'next/server';
import dataStore from '@/lib/dataStore';

export async function GET() {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const events = dataStore.getEvents();
  return NextResponse.json(events);
}
