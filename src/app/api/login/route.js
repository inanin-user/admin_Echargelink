import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import db from '@/lib/db';
import bcrypt from 'bcryptjs';
/** @typedef {import('@/mysql_types/backendUser').BackendUserRow} BackendUserRow */
/** @typedef {import('@/mysql_types/backendUser').BackendUserPayload} BackendUserPayload */

export async function POST(req) {
  try {
    const session = await getSession();
    /** @type {BackendUserPayload} */
    const { username, password } = await req.json();

    const [users] = await db.execute('SELECT * FROM backend_users WHERE username = ?', [username]);
    const user = users[0];

    if (user && (await bcrypt.compare(password, user.password))) {
      session.user = { id: user.id.toString(), username: user.username };
      await session.save();
      return NextResponse.json({ loggedIn: true, username: user.username });
    } else {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Error logging in' }, { status: 500 });
  }
}