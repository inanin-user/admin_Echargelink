import db from "@/lib/db";

/** @typedef {import("@/mysql_types/event").EventRow} EventRow */
/** @typedef {import("@/mysql_types/event").EventPayload} EventPayload */

export const POST = async (request) => {
  try {
    /** @type {EventPayload} */
    const event = await request.json();

    const [day, month, year] = event.date.split("-");
    const eventDate = `${day}-${month}-${year}`;

    const [existingEvents] = await db.query(
      `SELECT id FROM hr_events WHERE employee_id IN (?) AND date = ?`,
      [event.employeeIds, eventDate]
    );

    if (existingEvents.length > 0) {
      return new Response(
        JSON.stringify({
          message: `An event already exists for one or more employees on the specified date`,
        }),
        { status: 400 }
      );
    }

    for (const employeeId of event.employeeIds) {
      await db.execute(
        `INSERT INTO hr_events (employee_id, date, start_time, end_time, description, color) VALUES (?, ?, ?, ?, ?, ?)`,
        [employeeId, event.date, event.startTime, event.endTime, event.description, event.color]
      );
    }

    return new Response(JSON.stringify({ message: "Events added" }), { status: 201 });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), { status: 500 });
  }
};

export const GET = async () => {
  try {
    const [events] = await db.query(`SELECT id AS _id, employee_id, date, start_time AS startTime, end_time AS endTime, description, color FROM hr_events`);
    return new Response(JSON.stringify(events), { status: 200 });
  } catch (error) {
    return new Response("Failed to fetch all events", { status: 500 });
  }
};

export const PATCH = async (request) => {
  try {
    /** @type {EventPayload & { _id: number }} */
    const eventData = await request.json();
    const { _id, employeeId, date, startTime, endTime, description, color } = eventData;

    const [rows] = await db.query(`SELECT id FROM hr_events WHERE id = ?`, [_id]);
    if (rows.length === 0) {
      return new Response("Event not found", { status: 404 });
    }

    await db.execute(
      `UPDATE hr_events SET employee_id = ?, date = ?, start_time = ?, end_time = ?, description = ?, color = ? WHERE id = ?`,
      [employeeId, date, startTime, endTime, description, color, _id]
    );

    return new Response("Successfully updated the event", { status: 200 });
  } catch (error) {
    return new Response(`Error updating event: `, { status: 500 });
  }
};

export const DELETE = async (request) => {
  try {
    const { _id } = await request.json();
    await db.execute(`DELETE FROM hr_events WHERE id = ?`, [_id]);
    return new Response("Event deleted successfully", { status: 200 });
  } catch (error) {
    return new Response("Failed to delete event", { status: 500 });
  }
};