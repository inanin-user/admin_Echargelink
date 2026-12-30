import { NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * @typedef {import('@/mysql_types/attachment').AttachmentRow} AttachmentRow
 */

export async function GET(request, { params }) {
  const { employeeId } = params;

  try {
    console.log('Fetching attachments for employeeId:', employeeId);
    const query = `SELECT id AS _id, employee_id AS employeeId, file_name AS fileName, created_at AS createdAt, updated_at AS updatedAt
                  FROM hr_attachments
                  WHERE employee_id = ?`; //__KEEP_0__
    const attachments = await db.execute(query, [employeeId]); //__KEEP_1__

    return NextResponse.json(attachments);
  } catch (error) {
    console.error('Error fetching attachments:', error);
    return NextResponse.json({ error: 'Error fetching attachments', details: error.message }, { status: 500 });
  }
}
