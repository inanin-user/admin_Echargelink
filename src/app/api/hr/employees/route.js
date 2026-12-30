import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/employee").EmployeeRow} EmployeeRow */

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();

    const rows = await db.query(
      `SELECT id AS _id,
        firstName,
        lastName,
        phoneNumber,
        email,
        address,
        role,
        salary,
        allowance,
        compensation,
        annualLeave,
        hourlyRate,
        hoursWorked,
        bonus,
        duration,
        staffType,
        employeeStatus,
        emergencyName,
        emergencyNumber,
        emergencyRelationship,
        emergencyName2,
        emergencyNumber2,
        emergencyRelationship2,
        mailingAddress,
        sickLeave,
        hkid,
        startDate,
        endDate,
        client,
        created_at,
        updated_at
      FROM hr_employees
      WHERE employeeStatus <> ? AND client = ?` ,
      ["Former", currentUser.client]
    );

    /** @type {EmployeeRow[]} */
    const employees = rows;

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
