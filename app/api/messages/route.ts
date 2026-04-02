import { NextResponse } from 'next/server';

export async function GET() {
  const gasUrl = process.env.NEXT_PUBLIC_GAS_URL;
  if (!gasUrl) return NextResponse.json({ error: 'GAS URL not configured' }, { status: 500 });

  try {
    const response = await fetch(gasUrl);
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const gasUrl = process.env.NEXT_PUBLIC_GAS_URL;
  if (!gasUrl) return NextResponse.json({ error: 'GAS URL not configured' }, { status: 500 });

  try {
    const body = await request.json();
    const response = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    
    // GAS often returns a redirect (302) for POST. Next.js fetch follows it automatically.
    // If it's a redirect, we might need to handle it differently, but usually it works.
    const result = await response.json();
    return NextResponse.json(result);
  } catch (error) {
    console.error('API POST error:', error);
    return NextResponse.json({ error: 'Failed to save message' }, { status: 500 });
  }
}
