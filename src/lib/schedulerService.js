import nodemailer from "nodemailer";
import cron from "node-cron";
import fs from "fs/promises";
import path from "path";
import { format } from "date-fns";

const transporter = nodemailer.createTransport({
  service: "gmail",
  host: process.env.EMAIL_HOST,
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export class NewsletterScheduler {
  constructor() {
    this.schedules = new Map();
    this.logFilePath = path.join(process.cwd(), "newsletter_log.txt");
    fs.access(this.logFilePath).catch(async () => {
      await fs.writeFile(this.logFilePath, "");
      console.log("Created new newsletter log file");
    });

    cron.schedule("* * * * *", () => {
      this.processScheduledEmails();
    });
  }

  async logEmailDetails(email, subject, sendTime) {
    const formattedDate = format(sendTime, "yyyy-MM-dd HH:mm:ss");
    const logEntry = `${formattedDate} | ${email} | ${subject}\n`;
    try {
      await fs.appendFile(this.logFilePath, logEntry);
    } catch (error) {
      if (error.code === "ENOENT") {
        // File doesn't exist, create it with the first entry
        await fs.writeFile(this.logFilePath, logEntry);
      } else {
        console.error("Failed to log email details:", error);
      }
    }
  }

  scheduleEmails(emails, windowStart, windowEnd, emailContent) {
    const totalTime = windowEnd.getTime() - windowStart.getTime();
    const slotSize = totalTime / emails.length;
    emails.forEach((email, index) => {
      const slotStart = windowStart.getTime() + slotSize * index;
      const slotEnd = slotStart + slotSize;
      const sendTime = new Date(
        Math.floor(Math.random() * (slotEnd - slotStart) + slotStart)
      );
      this.schedules.set(email, {
        sendTime,
        content: emailContent,
      });
    });
  }

  async processScheduledEmails() {
    const now = new Date();
    for (const [email, data] of this.schedules.entries()) {
      if (data.sendTime <= now) {
        try {
          await this.sendEmail(email, data.content);
          this.schedules.delete(email);
        } catch (error) {
          console.error(`Failed to send email to ${email}:`, error);
        }
      }
    }
  }

  async sendEmail(email, emailContent) {
    const mailOptions = {
      from: `eChargeLink <${process.env.EMAIL_USER}>`,
      to: email,
      subject: emailContent.subject,
      html: emailContent.content, // Using HTML content from Jodit
    };
    await transporter.sendMail(mailOptions);
    await this.logEmailDetails(email, emailContent.subject, new Date());
  }

  async readEmailLog() {
    try {
      const logContent = await fs.readFile(this.logFilePath, "utf-8");
      return logContent;
    } catch (error) {
      if (error.code === "ENOENT") {
        return "No email log found.";
      }
      console.error("Failed to read email log:", error);
      return "Error reading email log.";
    }
  }
}
