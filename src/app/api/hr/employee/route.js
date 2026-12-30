import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/employee").Row} Row */
/** @typedef {import("@/mysql_types/employee").Payload} Payload */

export async function GET(req) {
  // Not implemented
}

export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    const data = await req.json();

    // Insert new employee
    const insertQuery = `
      INSERT INTO hr_employees (
        first_name, last_name, phone_number, email, address, role, salary, allowance, compensation,
        annual_leave, hourly_rate, hours_worked, bonus, duration, staff_type, employee_status,
        emergency_name, emergency_number, emergency_relationship, emergency_name2,
        emergency_number2, emergency_relationship2, mailing_address, sick_leave, hkid,
        start_date, end_date, client_id
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
      RETURNING id
    `;
    const values = [
      data.firstName,
      data.lastName,
      data.phoneNumber,
      data.email,
      data.address,
      data.role,
      data.salary,
      data.allowance,
      data.compensation,
      data.annualLeave,
      data.hourlyRate,
      data.hoursWorked,
      data.bonus,
      data.duration,
      data.staffType,
      data.employeeStatus,
      data.emergencyName,
      data.emergencyNumber,
      data.emergencyRelationship,
      data.emergencyName2,
      data.emergencyNumber2,
      data.emergencyRelationship2,
      data.mailingAddress,
      data.sickLeave,
      data.hkid,
      data.startDate,
      data.endDate,
      currentUser.client
    ];
    const result = await db.query(insertQuery, values);
    const insertedId = result.insertId ?? result[0].id;

    // Fetch inserted employee
    const selectQuery = `
      SELECT
        id AS _id,
        first_name AS firstName,
        last_name AS lastName,
        phone_number AS phoneNumber,
        email,
        address,
        role,
        salary,
        allowance,
        compensation,
        annual_leave AS annualLeave,
        hourly_rate AS hourlyRate,
        hours_worked AS hoursWorked,
        bonus,
        duration,
        staff_type AS staffType,
        employee_status AS employeeStatus,
        emergency_name AS emergencyName,
        emergency_number AS emergencyNumber,
        emergency_relationship AS emergencyRelationship,
        emergency_name2 AS emergencyName2,
        emergency_number2 AS emergencyNumber2,
        emergency_relationship2 AS emergencyRelationship2,
        mailing_address AS mailingAddress,
        sick_leave AS sickLeave,
        hkid,
        start_date AS startDate,
        end_date AS endDate,
        client_id AS client
      FROM hr_employees
      WHERE id = ?
    `;
    const employeeRows = await db.query(selectQuery, [insertedId]);
    const employee = employeeRows[0];

    if (!employee) {
      return NextResponse.json(
        { message: "Failed to create employee" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Employee created successfully",
        employee,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating employee:", err);
    return NextResponse.json(
      { message: "Failed to create employee", error: err.message },
      { status: 500 }
    );
  }
}
