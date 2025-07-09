import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'public', 'uploads');

export async function GET(request, { params }) {
  console.log('Received request for file:', params?.id);
  console.log('Upload directory:', uploadDir);

  const id = params?.id;

  const { searchParams } = new URL(request.url);
  const filename = searchParams.get('filename');
  
  if (!id) {
    console.error('No file ID provided');
    return NextResponse.json({ error: 'No file ID provided' }, { status: 400 });
  }

  try {
    const filePath = path.join(uploadDir, id);
    console.log('Attempting to access file:', filePath);

    try {
      await fs.access(filePath);
      console.log('File exists:', filePath);
    } catch (error) {
      console.error(`File not found: ${filePath}`, error);
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const fileBuffer = await fs.readFile(filePath);
    console.log('File read successfully:', filePath);

    const headers = new Headers();
    headers.set('Content-Disposition', `attachment; filename=${decodeURIComponent(filename)}`);
    headers.set('Content-Type', 'application/octet-stream');

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: headers,
    });
  } catch (error) {
    console.error('Error serving file:', error);
    return NextResponse.json({ error: 'Error serving file' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';