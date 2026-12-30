import db from "@/lib/db";

/**
 * @typedef {import("@/mysql_types/hr_salary_slip").HrSalarySlip} HrSalarySlip
 */

export const DELETE = async (request) => {
  try {
    const { slipId } = await request.json();
    console.log(slipId);
    const result = await db.execute(
      `DELETE FROM hr_salary_slip WHERE id = ?`,
      [slipId]
    );
    if (result.affectedRows === 0) {
      return new Response("Salary slip not found", { status: 404 });
    }
    return new Response("Salary slip deleted successfully", { status: 200 });
  } catch (error) {
    return new Response("Failed to delete salary slip", { status: 500 });
  }
};