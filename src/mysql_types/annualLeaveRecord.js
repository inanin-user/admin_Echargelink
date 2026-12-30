/**
 * @typedef {import("@/types/employee").EmployeeRow} EmployeeRow
 * @typedef {{
 *   id?: number;
 *   employee_id: number;
 *   year: number;
 *   total_leave: string;
 *   leave_used: number;
 *   leave_balance: string;
 *   created_at?: Date;
 *   updated_at?: Date;
 * }} AnnualLeaveRecordRow
 *
 * @typedef {{
 *   employee_id: number;
 *   year: number;
 *   leave_used: number;
 *   leave_balance: string;
 * }} AnnualLeaveRecordPayload
 */
export {};
