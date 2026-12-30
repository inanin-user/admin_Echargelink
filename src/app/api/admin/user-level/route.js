import db from '@/lib/db';

/** @typedef {import('@/mysql_types/accounts').BackendUser} BackendUser */

export async function PATCH(req) {
  try {
    const { id, action } = await req.json();

    // Fetch account
    const [accountRows] = await db.query('SELECT id AS _id, username, password, email, first_name AS firstName, last_name AS lastName, level, restriction, client, created_at, updated_at FROM backend_users WHERE id = ?', [id]);
    const account = accountRows[0];

    if (!account) {
      return new Response(JSON.stringify({ message: 'Account not found' }), { status: 404 });
    }

    let newLevel = account.level;
    let newRestriction = account.restriction;

    if (action === 'promote' && account.level === 3) {
      newLevel = 2;
      newRestriction = JSON.stringify([]);
    } else if (action === 'promote' && account.level === 2) {
      newLevel = 1;
    }

    if (action === 'demote' && account.level === 2) {
      newLevel = 3;
    } else if (action === 'demote' && account.level === 1) {
      newLevel = 2;
    }

    await db.query('UPDATE backend_users SET level = ?, restriction = ? WHERE id = ?', [newLevel, JSON.stringify(newRestriction), id]);

    const [updatedRows] = await db.query('SELECT id AS _id, username, password, email, first_name AS firstName, last_name AS lastName, level, restriction, client, created_at, updated_at FROM backend_users WHERE id = ?', [id]);
    const updatedAccount = updatedRows[0];

    return new Response(JSON.stringify({ message: 'Account updated successfully', account: updatedAccount }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: 'Error updating account', error }), { status: 400 });
  }
}
