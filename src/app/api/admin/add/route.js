import db from '@/lib/db';
import bcrypt from 'bcryptjs';
/** @typedef {import('@/mysql_types/backendUsers').BackendUserRow} BackendUserRow */

const isValidUsername = (username) => {
  const regex = /^[a-z0-9]+$/;
  return regex.test(username);
};

export async function POST(req) {
  try {
    const { username, password, confirmPassword, level, client } = await req.json();

    if (!isValidUsername(username)) {
      return new Response(JSON.stringify({
        message: 'Username must be lowercase, without spaces or special characters',
      }), { status: 401 });
    }

    if (password !== confirmPassword) {
      return new Response(JSON.stringify({ message: 'Passwords do not match' }), { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = 'INSERT INTO backend_users (username, password, level, restriction, client, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())';
    const restriction = JSON.stringify([]);
    await db.execute(sql, [username, hashedPassword, level, restriction, client]);

    return new Response(JSON.stringify({ message: 'Account created successfully' }), { status: 201 });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), { status: 500 });
  }
}
