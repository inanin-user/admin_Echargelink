import db from '@/lib/db';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
/** @typedef {import('@/mysql_types/backendUser').BackendUser} BackendUser */

export async function POST(req) {
  const { username, password } = await req.json();

  if (!username || !password) {
    return NextResponse.json(
      { message: "Username and Password are required" },
      { status: 201 }
    );
  }

  try {
    // Check if user exists
    const [rows] = await db.execute('SELECT * FROM backend_users WHERE username = ?', [username]);
    /*__KEEP_1__*/
    if (rows.length > 0) {
      return NextResponse.json(
        { message: "Username already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.execute(
      'INSERT INTO backend_users (username, password, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
      [username, hashedPassword]
    );

    return NextResponse.json(
      { message: "User signed up successfully" },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "An error occurred while signing up user", err },
      { status: 500 }
    );
  }
}
