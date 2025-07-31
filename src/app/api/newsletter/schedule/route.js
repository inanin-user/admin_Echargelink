import { NewsletterScheduler } from "@/lib/schedulerService";
import { NextResponse } from "next/server";
const newsletterScheduler = new NewsletterScheduler();
export async function POST(request) {
  try {
    const { emails, subject, content, windowStart, windowEnd } =
      await request.json();

    console.log(emails);
    
    if (!emails?.length || !subject || !content) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }
    newsletterScheduler.scheduleEmails(
      emails,
      new Date(windowStart),
      new Date(windowEnd),
      { subject, content }
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Newsletter scheduling error:", error);
    return NextResponse.json(
      { error: "Failed to schedule newsletters" },
      { status: 500 }
    );
  }
}
