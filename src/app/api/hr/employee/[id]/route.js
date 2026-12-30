import db from "@/lib/db";

/** @typedef {import("@/mysql_types/employee").EmployeeRow} EmployeeRow */
/** @typedef {import("@/mysql_types/annualLeaveRecord").AnnualLeaveRecordRow} AnnualLeaveRecordRow */

export const GET = async (request, { params }) => {
  const { id } = params;
  try {
    const [rows] = await db.execute(
      `SELECT *, id AS _id FROM hr_employees WHERE id = ?`,
      [id]
    );
    const employee = rows[0] || null;
    return new Response(JSON.stringify(employee), { status: 200 });
  } catch (error) {
    return new Response("Failed to fetch employee", { status: 500 });
  }
};

export const PATCH = async (request, { params }) => {
  try {
    const employeeData = await request.json();
    const conn = await db.getConnection();
    try {
      const [rows] = await conn.execute(`SELECT * FROM hr_employees WHERE id = ?`, [params.id]);
      if (rows.length === 0) {
        return new Response("Employee not found", { status: 404 });
      }
      const existing = rows[0];
      const updates = {};
      for (const key in employeeData) {
        if (employeeData[key] !== undefined) {
          updates[key] = employeeData[key];
        }
      }
      const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
      const values = Object.values(updates);
      if (fields) {
        await conn.execute(`UPDATE hr_employees SET ${fields} WHERE id = ?`, [...values, params.id]);
      }
      const [annualRows] = await conn.execute(
        `SELECT * FROM hr_annualleaverecords WHERE employee_id = ? AND year = ?`,
        [params.id, new Date().getFullYear()]
      );
      if (employeeData.staffType === "Full time" && annualRows.length === 0) {
        const currentYear = new Date().getFullYear();
        await conn.execute(
          `INSERT INTO hr_annualleaverecords (employee_id, year, total_leave, leave_used, leave_balance) VALUES (?, ?, ?, ?, ?)`,
          [params.id, currentYear, employeeData.annualLeave, 0, employeeData.annualLeave]
        );
      }
      await conn.commit();
      return new Response("Successfully updated the employee", { status: 200 });
    } finally {
      await conn.release();
    }
  } catch (error) {
    console.error("Error updating employee:", error);
    return new Response(`Error updating employee: ${error.message}`, { status: 500 });
  }
};

export const DELETE = async (request, { params }) => {
  try {
    await db.execute(`DELETE FROM hr_employees WHERE id = ?`, [params.id]);
    return new Response("Employee deleted successfully", { status: 200 });
  } catch (error) {
    return new Response("Error deleting employee", { status: 500 });
  }
}