import { NextResponse } from "next/server";
import { ensureHttpsUrl, getUploadApiUrl } from "@/lib/uploadUrl";

async function proxyToUploadServer(url, options) {
  console.log("=== proxyToUploadServer START ===", url);
  const response = await fetch(url, options);
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const data = await response.json();
    if (data.imageUrl) {
      data.imageUrl = ensureHttpsUrl(data.imageUrl);
    }

    return NextResponse.json(data, { status: response.status });
  }

  const text = await response.text();
  return new NextResponse(text, { status: response.status });
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const uploadUrl = getUploadApiUrl("/api/slider/image", { server: true });

    return proxyToUploadServer(uploadUrl, {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    console.error("Error proxying slider image upload:", error);
    return NextResponse.json(
      { error: "Error uploading file" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.text();
    const uploadUrl = getUploadApiUrl("/api/slider/image", { server: true });

    return proxyToUploadServer(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body,
    });
  } catch (error) {
    console.error("Error proxying slider image finalize:", error);
    return NextResponse.json(
      { error: "Error finalizing file" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get("fileName");

    if (!fileName) {
      return NextResponse.json(
        { message: "File name is required" },
        { status: 400 }
      );
    }

    const uploadUrl = `${getUploadApiUrl("/api/slider/image", { server: true })}?fileName=${encodeURIComponent(fileName)}`;

    return proxyToUploadServer(uploadUrl, {
      method: "DELETE",
    });
  } catch (error) {
    console.error("Error proxying slider image delete:", error);
    return NextResponse.json(
      { message: "Error deleting file" },
      { status: 500 }
    );
  }
}
