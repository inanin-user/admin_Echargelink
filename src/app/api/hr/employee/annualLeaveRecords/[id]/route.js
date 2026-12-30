import db from "@/lib/db";

/**
 * @typedef {import("@/mysql_types/annualLeaveRecord").AnnualLeaveRecordRow} AnnualLeaveRecordRow
 * @typedef {import("@/mysql_types/annualLeaveRecord").AnnualLeaveRecordPayload} AnnualLeaveRecordPayload
 */

export const GET = async (request, { params }) => {
  const { id } = params;
  try {
    const currentYear = new Date().getFullYear();
    const sql = `SELECT id AS _id, employee_id, year, total_leave, leave_used, leave_balance, created_at, updated_at FROM hr_annualleaverecords WHERE employee_id = ? AND year = ?`;
    const [rows] = await db.query(sql, [id, currentYear]);
    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    console.error("Error fetching annual leave record:", error);
    return new Response("Failed to fetch employee", { status: 500 });
  }
};

export const PATCH = async (request, { params }) => {
  try {
    const { year, employeeId, leaveUsed, leaveBalance } = await request.json();
    const selectSql = `SELECT id FROM hr_annualleaverecords WHERE employee_id = ? AND year = ?`;
    const [selectRows] = await db.query(selectSql, [employeeId, year]);
    if (selectRows.length === 0) {
      return new Response("Annual leave record not found", { status: 404 });
    }
    const updateSql = `UPDATE hr_annualleaverecords SET leave_used = ?, leave_balance = ? WHERE employee_id = ? AND year = ?`;
    await db.query(updateSql, [leaveUsed, leaveBalance, employeeId, year]);
    return new Response("Successfully updated the annual leave record", { status: 200 });
  } catch (error) {
    console.error("Error updating annual leave record:", error);
    return new Response(`Error updating annual leave record: ${error.message}`, { status: 500 });
  }
};
