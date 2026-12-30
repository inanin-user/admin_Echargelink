import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { render } from "@react-email/components";
import { format } from "date-fns";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/client").Client} Client */
/** @typedef {import("@/mysql_types/quotations").Quotation} Quotation */

export async function POST(req) {
  const quotation = /** @type {Quotation} */ (await req.json());
  const currentUser = /** @type {{client:string}} */ (await (await db.query('SELECT client FROM users WHERE id = ?', [/** @type {number} */(req.headers.get('x-user-id'))])).rows[0]);
  const { rows } = await db.query('SELECT * FROM clients WHERE name = ?', [currentUser.client]);
  const client = /** @type {Client} */ (rows[0]);
  const useWarehouseInventory = client.useWarehouseInventory;

  const {
    quotationNumber,
    total,
    name,
    email,
    products,
    // tax,
    // title,
    createdAt,
    status,
    discount,
    notes,
    terms,
    _id,
    appendix,
    validDate,
    address,
    phoneNumber,
    subtotal,
  } = quotation;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      console.error("Invalid date:", dateString);
      return "Invalid date";
    }
    return format(date, "MMM dd, yyyy");
  };

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: process.env.EMAIL_HOST,
      port: 587,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const emailHtml = await render(
<>
        <div style={{ fontFamily: "Arial, sans-serif" }}>
          <p>Hello {name.english},</p>
          <p>This is your quotation:</p>
          <div
            style={{
              marginTop: "1.5rem",
              borderRadius: "0.375rem",
            }}
          >
            {/* Header */}
            <h3 style={{ fontWeight: 600, fontSize: "0.875rem", margin: 0 }}>
              Alalba
            </h3>

            {/* Customer Details */}
            <div style={{ marginTop: "1rem" }}>
              <p
                style={{
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  margin: "0 0 0.25rem 0",
                }}
              >
                {name.english && name.chinese
                  ? `${name.english} (${name.chinese})`
                  : name.english || name.chinese}
              </p>
              <p style={{ fontSize: "0.75rem", margin: "0 0 0.25rem 0" }}>
                {email}
              </p>
              <p style={{ fontSize: "0.75rem", margin: "0 0 0.25rem 0" }}>
                {address.english && address.chinese
                  ? `${address.english} (${address.chinese})`
                  : address.english || address.chinese}
              </p>
              <p style={{ fontSize: "0.75rem", margin: 0 }}>{phoneNumber}</p>
            </div>
            {/* Quotation Details */}
            <div>
              <p
                style={{
                  fontSize: "0.75rem",
                  margin: "0 0 0.25rem 0",
                  textAlign: "right",
                }}
              >
                Quotation: #{quotationNumber}
              </p>
              <p
                style={{
                  fontSize: "0.75rem",
                  margin: "0 0 0.25rem 0",
                  textAlign: "right",
                }}
              >
                Issued on: {formatDate(createdAt)}
              </p>
              {validDate && (
                <p
                  style={{ fontSize: "0.75rem", margin: 0, textAlign: "right" }}
                >
                  Valid date: {formatDate(validDate)}
                </p>
              )}
            </div>

            {/* Products Table */}
            <table
              style={{
                width: "100%",
                marginTop: "2rem",
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#BFDBFE" }}>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontSize: "0.75rem",
                      color: "#4B5563",
                    }}
                  >
                    Product or Service
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontSize: "0.75rem",
                      color: "#4B5563",
                    }}
                  >
                    Price
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontSize: "0.75rem",
                      color: "#4B5563",
                    }}
                  >
                    Quantity
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontSize: "0.75rem",
                      color: "#4B5563",
                    }}
                  >
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => {
                  const { price, title } = product;
                  let quantity = 0;
                  if (useWarehouseInventory) {
                    quantity = product.warehouseQuantity
                      ? product.warehouseQuantity.reduce((acc, warehouse) => {
                          return acc + warehouse.quantity;
                        }, 0)
                      : 0;
                  } else {
                    quantity = product.quantity;
                  }
                  return (
                    <tr key={index} style={{ textAlign: "center" }}>
                      <td style={{ padding: "0.5rem", fontSize: "0.75rem" }}>
                        {title}
                      </td>
                      <td style={{ padding: "0.5rem", fontSize: "0.75rem" }}>
                        ${price.toFixed(2)}
                      </td>
                      <td style={{ padding: "0.5rem", fontSize: "0.75rem" }}>
                        {quantity}
                      </td>
                      <td style={{ padding: "0.5rem", fontSize: "0.75rem" }}>
                        {(price * quantity).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Subtotal and Discount */}
            <div style={{ padding: "0 2rem", marginTop: "2rem" }}>
              <table style={{ width: "33.333%", marginLeft: "auto" }}>
                <tbody>
                  <tr>
                    <td
                      style={{
                        textAlign: "left",
                        fontSize: "0.75rem",
                        padding: "0.25rem 0",
                      }}
                    >
                      Subtotal
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        fontSize: "0.75rem",
                        padding: "0.25rem 0",
                      }}
                    >
                      ${subtotal.toFixed(2)}
                    </td>
                  </tr>
                  {discount.value > 0 && (
                    <tr>
                      <td
                        style={{
                          textAlign: "left",
                          fontSize: "0.75rem",
                          padding: "0.25rem 0",
                        }}
                      >
                        Discount
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          fontSize: "0.75rem",
                          padding: "0.25rem 0",
                        }}
                      >
                        ${discount.value.toFixed(2)}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Total */}
            <div style={{ padding: "0 2rem", marginTop: "2rem" }}>
              <table style={{ width: "33.333%", marginLeft: "auto" }}>
                <tbody>
                  <tr>
                    <td
                      style={{
                        textAlign: "left",
                        fontSize: "1.125rem",
                        fontWeight: 600,
                        padding: "0.25rem 0",
                      }}
                    >
                      Total Price:
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        fontSize: "1.125rem",
                        fontWeight: 600,
                        padding: "0.25rem 0",
                      }}
                    >
                      ${total.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Notes, Terms, and Appendix */}
            {(notes !== "" || terms !== "" || appendix !== "") && (
              <div style={{ padding: "0 2rem", marginTop: "1.25rem" }}>
                <hr
                  style={{ border: "none", borderTop: "1px solid #E5E7EB" }}
                />

                {notes !== "" && (
                  <div style={{ marginTop: "1.5rem" }}>
                    <p style={{ fontSize: "0.75rem", margin: "0 0 0.25rem 0" }}>
                      Notes
                    </p>
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "#4B5563",
                        margin: 0,
                      }}
                    >
                      {notes}
                    </p>
                  </div>
                )}

                {terms !== "" && (
                  <div style={{ marginTop: "1.5rem" }}>
                    <p style={{ fontSize: "0.75rem", margin: "0 0 0.25rem 0" }}>
                      Legal Terms
                    </p>
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "#4B5563",
                        margin: 0,
                      }}
                    >
                      {terms}
                    </p>
                  </div>
                )}

                {appendix !== "" && (
                  <div style={{ marginTop: "1.5rem" }}>
                    <p style={{ fontSize: "0.75rem", margin: "0 0 0.25rem 0" }}>
                      Appendix
                    </p>
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "#4B5563",
                        margin: 0,
                      }}
                    >
                      {appendix}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
          <br />
          <p style={{ margin: "0.5rem 0" }}>Best Regards,</p>
          <p style={{ margin: 0 }}>Alalba</p>
        </div>
      </>
    
    );

    const mailOption = {
      from: `Alalba <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Quotation #${quotationNumber}- Alalba`,
      html: emailHtml,
    };

    await transporter.sendMail(mailOption);

    return NextResponse.json(
      { message: "email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { message: "Error sending email" },
      { status: 500 }
    );
  }
}
