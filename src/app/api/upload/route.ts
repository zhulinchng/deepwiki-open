import { NextRequest, NextResponse } from 'next/server';
import fetch from 'node-fetch';
import FormData from 'form-data';

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file') as File;

  if (!file) {
    return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
  }

  const backendUrl = process.env.PYTHON_BACKEND_URL || 'http://localhost:8001';

  const body = new FormData();
  body.append('file', Buffer.from(await file.arrayBuffer()), {
    filename: file.name,
    contentType: file.type,
  });

  try {
    const response = await fetch(`${backendUrl}/upload`, {
      method: 'POST',
      body: body,
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: `Failed to upload file to backend: ${errorText}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error('Error forwarding file to backend:', error);
    return NextResponse.json({ error: 'Failed to forward file to backend.' }, { status: 500 });
  }
}
