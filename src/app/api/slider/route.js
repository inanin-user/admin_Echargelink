import { NextResponse } from "next/server";
import path from "path";
import { unlink } from "fs/promises";
import db from "@/lib/db";
import type { Slider } from "@/mysql_types/slider";

const finalUploadDir = path.join(process.cwd(), "public", "uploads", "sliders");
  try {
    // Update the slider record in MySQL
    const updateSql = `UPDATE sliders SET page_title = ?, page_description = ?, page_buttonText = ?, page_buttonUrl = ?, page_image = ?, page_color = ? WHERE id = ?`;
    const [result] = await db.execute(updateSql, [data.title, data.description, data.buttonText, data.buttonUrl, data.image, data.color, data.id]);

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Slider not found" }, { status: 404 });
    }

    // Retrieve the updated slider
    const [rows] = await db.execute(`SELECT * FROM sliders WHERE id = ?`, [data.id]);
    const slider = rows[0];

    return NextResponse.json({
      message: "Slider updated successfully",
      slider: slider,
    });
  } catch (err) {
    console.error("Error updating slider:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
export async function PATCH(req) {
  try {
    const data = await req.json();

    // Retrieve the current slider
    const [rows] = await db.execute(`SELECT * FROM sliders WHERE id = ?`, [data.id]);
    const sliderObject = rows[0];

    if (!sliderObject) {
      return NextResponse.json({ error: "Slider not found" }, { status: 404 });
    }

    // Delete old image file if it exists and is different from new image
    if (sliderObject.page_image && sliderObject.page_image !== data.image) {
      const deleteUrl = `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/slider`;
      try {
        const deleteResponse = await fetch(deleteUrl, {
          method: "PATCH",
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ fileName: sliderObject.page_image }),
        });
        const deleteResult = await deleteResponse.json();
        console.log("Old image deletion result:", deleteResult.message);
      } catch (deleteError) {
        console.warn("Failed to delete old image:", deleteError.message);
        // Continue with update even if file deletion fails
      }
    }

    // Update the slider in MySQL
    const updateSql = `UPDATE sliders SET page_title = ?, page_description = ?, page_buttonText = ?, page_buttonUrl = ?, page_image = ?, page_color = ? WHERE id = ?`;
    await db.execute(updateSql, [data.title, data.description, data.buttonText, data.buttonUrl, data.image, data.color, data.id]);

    return NextResponse.json({
      message: "Slider updated successfully",
      slider: {
        id: data.id,
        page_title: data.title,
        page_description: data.description,
        page_buttonText: data.buttonText,
        page_buttonUrl: data.buttonUrl,
        page_image: data.image,
        page_color: data.color,
      },
      oldImageDeleted: sliderObject.page_image !== data.image,
      previousImage: sliderObject.page_image
    });

  } catch (err) {
    console.error("Error updating slider:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
export async function POST(req) {
  const validateUrl = (url) => {
    if (url.startsWith("/")) {
      return true;
    }
    // Regular expression for URL validation
    const urlPattern = new RegExp(
      "^(https?:\\/\\/)?" + // protocol
        "((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|" + // domain name
        "((\\d{1,3}\\.){3}\\d{1,3}))" + // OR ip (v4) address
        "(\\:\\d+)?(\\/[-a-z\\d%_.~+\$]*)*" + // port and path
        "(\\?[;&a-z\\d%_.~+=-]*)?" + // query string
        "(\\#[-a-z\\d_]*)?$",
      "i"
    );

    return urlPattern.test(url);
  };

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { message: "Unauthorized", error: "User session not found" },
        { status: 401 }
      );
    }

    const data = await req.json();
    const client = currentUser.client || "Alalba";

    if (!validateUrl(data.buttonUrl)) {
      return NextResponse.json(
        { error: "Invalid button URL" },
        { status: 400 }
      );
    }

    // Check if slider exists for the client
    const [existingRows] = await db.execute(`SELECT * FROM sliders WHERE client = ?`, [client]);
    if (existingRows.length > 0) {
      const existingSlider = existingRows[0];
      const currentPages = existingSlider.page ? JSON.parse(existingSlider.page) : [];
      currentPages.push({
        title: data.title,
        description: data.description,
        buttonText: data.buttonText,
        buttonUrl: data.buttonUrl,
        image: data.image,
        color: data.color,
      });
      const updatedPageJson = JSON.stringify(currentPages);
      await db.execute(`UPDATE sliders SET page = ? WHERE client = ?`, [updatedPageJson, client]);

      const [updatedRows] = await db.execute(`SELECT * FROM sliders WHERE client = ?`, [client]);
      const updatedSlider = updatedRows[0];

      return NextResponse.json(
        {
          message: "Page added successfully",
          slider: updatedSlider,
        },
        { status: 200 }
      );
    }

    // Create new slider with the first page
    const newPageObject = {
      title: data.title,
      description: data.description,
      buttonText: data.buttonText,
      buttonUrl: data.buttonUrl,
      image: data.image,
      color: data.color,
    };
    const pageArrayJson = JSON.stringify([newPageObject]);
    await db.execute(`INSERT INTO sliders (client, page) VALUES (?, ?)`, [client, pageArrayJson]);

    const [createdRows] = await db.execute(`SELECT * FROM sliders WHERE client = ?`, [client]);
    const newSlider = createdRows[0];

    return NextResponse.json(
      {
        message: "Slider created with first page",
        slider: newSlider,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error adding page to slider:", err);
    return NextResponse.json(
      {
        message: "Failed to add page",
        error: err.message,
      },
      { status: 500 }
    );
  }
}
