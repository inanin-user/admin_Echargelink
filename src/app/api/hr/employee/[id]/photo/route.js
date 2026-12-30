import { NextResponse } from 'next/server';
import { writeFile, unlink, readFile } from 'fs/promises';
import path from 'path';
import db from '@/lib/db';

/**
 * @typedef {import('@/mysql_types/employeePhoto').EmployeePhotoRow} EmployeePhotoRow
 */

const uploadDir = path.join(process.cwd(), '/public/uploads/');

export async function GET(request, { params }) {
  const { id } = params;
  try {
    const [rows] = await db.execute('SELECT file_name FROM employee_photos WHERE employee_id = ?', [id]);
    if (rows.length) {
      const fileName = rows[0].file_name;
      const fileExtension = path.extname(fileName).toLowerCase();
      let contentType;
      switch (fileExtension) {
        case '.jpg':
        case '.jpeg':
          contentType = 'image/jpeg';
          break;
        case '.png':
          contentType = 'image/png';
          break;
        case '.gif':
          contentType = 'image/gif';
          break;
        default:
          contentType = 'application/octet-stream';
      }
      const filePath = path.join(uploadDir, fileName);
      try {
        const fileBuffer = await readFile(filePath);
        return new NextResponse(fileBuffer, {
          headers: {
            'Content-Type': contentType,
          },
        });
      } catch (fileError) {
        console.error('Error reading file:', fileError);
        return NextResponse.json({ error: 'Error reading file' }, { status: 500 });
      }
    } else {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('Error fetching photo:', error);
    return NextResponse.json({ error: 'Error fetching photo' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const { id } = params;
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }
    const [existingRows] = await db.execute('SELECT file_name FROM employee_photos WHERE employee_id = ?', [id]);
    if (existingRows.length) {
      const existingFilePath = path.join(uploadDir, existingRows[0].file_name);
      try {
        await unlink(existingFilePath);
      } catch (err) {
        console.error('Error deleting existing file:', err);
      }
      await db.execute('DELETE FROM employee_photos WHERE employee_id = ?', [id]);
    }
    const fileExtension = path.extname(file.name);
    const fileName = `${id}${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);
    await db.execute('INSERT INTO employee_photos (employee_id, file_name) VALUES (?, ?)', [id, fileName]);
    return NextResponse.json({
      message: 'Photo uploaded successfully',
      fileName,
      imageUrl: `/uploads/${fileName}`
    });
  } catch (error) {
    console.error('Error uploading photo:', error);
    return NextResponse.json({ error: 'Error uploading photo', details: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = params;
  try {
    const [rows] = await db.execute('SELECT file_name FROM employee_photos WHERE employee_id = ?', [id]);
    if (rows.length) {
      const filePath = path.join(uploadDir, rows[0].file_name);
      try {
        await unlink(filePath);
      } catch (fileError) {
        console.error('Error deleting file:', fileError);
      }
      await db.execute('DELETE FROM employee_photos WHERE employee_id = ?', [id]);
      return NextResponse.json({ message: 'Photo deleted successfully' });
    } else {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('Error deleting photo:', error);
    return NextResponse.json({ error: 'Error deleting photo', details: error.message }, { status: 500 });
  }
}
