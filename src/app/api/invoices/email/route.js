import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { render } from "@react-email/components";
import { format } from "date-fns";
import Image from "next/image";
import path from "path";
import fs from "fs";

export async function POST(req) {
  const invoice = await req.json();

  const {
    quotationNumber,
    invoiceNumber,
    title,
    customerInfo,
    products,
    subtotal,
    total,
    paymentType,
    status,
    appendix,
    dueDate,
    depositDetails,
    installmentDetails,
    createdAt,
    discount,
  } = invoice;

  const { name, email, address, phoneNumber } = customerInfo;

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

    // Add this function
    function getBase64Image() {
      const imagePath = path.join(
        process.cwd(),
        "public",
        "images",
        "alalba-logo.png"
      );
      const imageBuffer = fs.readFileSync(imagePath);
      return `data:image/png;base64,${imageBuffer.toString("base64")}`;
    }

    const emailHtml = await render(
      <>
        <div style={{ fontFamily: "Arial, sans-serif" }}>
          <p>Hello {name.english},</p>
          <p>This is your invoice:</p>
          <div
            style={{
              marginTop: "1.5rem",
              borderRadius: "0.375rem",
            }}
          >
            <div className="px-8 mb-4">
              <p style={{ fontSize: "14px", textAlign: "right" }}>
                Shop 221, 荷里活廣場, 鑽石山, <br />
                Kowloon Shop B77A Windsor House, <br />
                CWB Hong Kong
              </p>
            </div>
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
            {/* Invoice Details */}
            <div>
              <p
                style={{
                  fontSize: "14px",
                  margin: "0 0 0.25rem 0",
                  textAlign: "right",
                }}
              >
                Invoice: #{invoiceNumber}
              </p>
              <p
                style={{
                  fontSize: "14px",
                  margin: "0 0 0.25rem 0",
                  textAlign: "right",
                }}
              >
                Issued on: {formatDate(createdAt)}
              </p>
              {paymentType === "balance" && (
                <p style={{ fontSize: "14px", margin: 0, textAlign: "right" }}>
                  Due date: {formatDate(dueDate)}
                </p>
              )}
              <p style={{ fontSize: "14px", margin: 0, textAlign: "right" }}>
                Payment type: {paymentType}
              </p>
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
                      fontSize: "14px",
                      color: "#4B5563",
                    }}
                  >
                    SKU
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontSize: "14px",
                      color: "#4B5563",
                    }}
                  >
                    Product or Service
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontSize: "14px",
                      color: "#4B5563",
                    }}
                  >
                    Price
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontSize: "14px",
                      color: "#4B5563",
                    }}
                  >
                    Quantity
                  </th>
                  <th
                    style={{
                      padding: "0.75rem",
                      fontSize: "14px",
                      color: "#4B5563",
                    }}
                  >
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => {
                  const { price, title, quantity, sku } = product;
                  const total = price * quantity;
                  return (
                    <tr key={index} style={{ textAlign: "center" }}>
                      <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                        {sku}
                      </td>
                      <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                        {title}
                      </td>
                      <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                        ${price.toFixed(2)}
                      </td>
                      <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                        {quantity}
                      </td>
                      <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                        ${total.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {/* Deposit Invoice */}
            {paymentType === "deposit" && (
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
                        fontSize: "14px",
                        color: "#4B5563",
                      }}
                    ></th>
                    <th
                      style={{
                        padding: "0.75rem",
                        fontSize: "14px",
                        color: "#4B5563",
                      }}
                    >
                      Due Date
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        fontSize: "14px",
                        color: "#4B5563",
                      }}
                    >
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ textAlign: "center" }}>
                    <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                      Deposit
                    </td>
                    <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                      {formatDate(depositDetails.depositDueDate)}
                    </td>
                    <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                      ${depositDetails.depositAmount.toFixed(2)} (
                      {depositDetails.depositPercentage}%)
                    </td>
                  </tr>
                  <tr style={{ textAlign: "center" }}>
                    <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                      Balance
                    </td>
                    <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                      {formatDate(depositDetails.balanceDueDate)}
                    </td>
                    <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                      ${depositDetails.balanceAmount.toFixed(2)} (
                      {100 - depositDetails.depositPercentage}%)
                    </td>
                  </tr>
                </tbody>
              </table>
            )}
            {/* Installment Invoice */}
            {paymentType === "installment" && (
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
                        fontSize: "14px",
                        color: "#4B5563",
                      }}
                    >
                      Installment Number
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        fontSize: "14px",
                        color: "#4B5563",
                      }}
                    >
                      Due Date
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        fontSize: "14px",
                        color: "#4B5563",
                      }}
                    >
                      Amount
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        fontSize: "14px",
                        color: "#4B5563",
                      }}
                    >
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {installmentDetails.installments.map((installment, index) => {
                    const { installmentNumber, dueDate, amount, status } =
                      installment;
                    return (
                      <tr key={index} style={{ textAlign: "center" }}>
                        <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                          {installmentNumber}
                        </td>
                        <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                          {formatDate(dueDate)}
                        </td>
                        <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                          ${amount.toFixed(2)}
                        </td>
                        <td style={{ padding: "0.5rem", fontSize: "14px" }}>
                          {status}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {/* Subtotal and Discount */}
            {discount && (
              <div style={{ padding: "0 2rem", marginTop: "2rem" }}>
                <table style={{ width: "33.333%", marginLeft: "auto" }}>
                  <tbody>
                    <tr>
                      <td
                        style={{
                          textAlign: "left",
                          fontSize: "14px",
                          padding: "0.25rem 0",
                        }}
                      >
                        Subtotal
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          fontSize: "14px",
                          padding: "0.25rem 0",
                        }}
                      >
                        ${subtotal.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          textAlign: "left",
                          fontSize: "14px",
                          padding: "0.25rem 0",
                        }}
                      >
                        Discount
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          fontSize: "14px",
                          padding: "0.25rem 0",
                        }}
                      >
                        -${discount.value.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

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

            {/* Appendix */}
            {appendix !== "" && (
              <div style={{ padding: "0 2rem", marginTop: "1.25rem" }}>
                <hr
                  style={{ border: "none", borderTop: "1px solid #E5E7EB" }}
                />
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
      subject: `Invoice #${invoiceNumber}- Alalba`,
      html: emailHtml,
    };

    await transporter.sendMail(mailOption);

    // If user found, send success response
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
