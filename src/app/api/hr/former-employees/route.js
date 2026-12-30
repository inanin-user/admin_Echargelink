import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";
/** @typedef {import("@/mysql_types/employee").Employee} Employee */

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();

    const rows = await db.query(
      "SELECT * FROM hr_employees WHERE employee_status = ? AND client = ?",
      ["Former", currentUser.client]
    );
    /** @type {Employee[]} */
    const employees = rows.map(row => ({
      _id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      phoneNumber: row.phone_number,
      email: row.email,
      address: row.address,
      role: row.role,
      salary: row.salary,
      allowance: row.allowance,
      compensation: row.compensation,
      annualLeave: row.annual_leave,
      hourlyRate: row.hourly_rate,
      hoursWorked: row.hours_worked,
      bonus: row.bonus,
      duration: row.duration,
      staffType: row.staff_type,
      employeeStatus: row.employee_status,
      emergencyName: row.emergency_name,
      emergencyNumber: row.emergency_number,
      emergencyRelationship: row.emergency_relationship,
      emergencyName2: row.emergency_name2,
      emergencyNumber2: row.emergency_number2,
      emergencyRelationship2: row.emergency_relationship2,
      mailingAddress: row.mailing_address,
      sickLeave: row.sick_leave,
      hkid: row.hkid,
      startDate: row.start_date,
      endDate: row.end_date,
      client: row.client,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));

    return NextResponse.json(
      { message: "Fetched employees", employees },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Failed to fetch employees", error: err.message },
      { status: 500 }
    );
  }
}
