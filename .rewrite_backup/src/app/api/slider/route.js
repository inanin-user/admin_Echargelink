import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Slider from "../../../models/slider";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import path from "path";
import { unlink } from "fs/promises";

const finalUploadDir = path.join(process.cwd(), "public", "uploads", "sliders");

export async function DELETE(req) {
  try {
    await connectMongoDB();
    const { id } = await req.json();

    const sliderObject = await Slider.findOne({ "page._id": id });

    const specificObject = sliderObject.page.find(
      (item) => item._id.toString() === id
    );

    const finalFilePath = path.join(finalUploadDir, specificObject.image);

    try {
      await unlink(finalFilePath);
    } catch (err) {
      if (err.code !== "ENOENT") {
        throw err;
      }
    }

    const slider = await Slider.findOneAndUpdate(
      { "page._id": id },
      { $pull: { page: { _id: id } } },
      { new: true }
    );

    if (!slider) {
      return NextResponse.json({ error: "Slider not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Slider deleted successfully",
      slider: slider,
    });
  } catch (err) {
    return NextResponse.json(
      {
        message: "Failed to delete slider",
        error: err.message,
      },
      { status: 500 }
    );
  }
}
export async function GET(req) {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { message: "Unauthorized", error: "User session not found" },
        { status: 401 }
      );
    }

    const client = currentUser.client || "Alalba";
    const slider = await Slider.findOne({ client });

    return NextResponse.json(slider?.page || []);
  } catch (err) {
    return NextResponse.json(
      {
        message: "Failed to fetch slider",
        error: err.message,
      },
      { status: 500 }
    );
  }
}
// export async function PATCH(req) {
//   try {
//     await connectMongoDB();

//     const data = await req.json();

//     const sliderObject = await Slider.findOne({ "page._id": data.id });

//     const specificObject = sliderObject.page.find(
//       (item) => item._id.toString() === data.id
//     );

//     const finalFilePath = path.join(finalUploadDir, specificObject.image);

//     try {
//       await unlink(finalFilePath);
//     } catch (err) {
//       if (err.code !== "ENOENT") {
//         throw err;
//       }
//     }

//     const slider = await Slider.findOneAndUpdate(
//       { "page._id": data.id },
//       {
//         $set: {
//           "page.$.title": data.title,
//           "page.$.description": data.description,
//           "page.$.buttonUrl": data.buttonUrl,
//           "page.$.buttonText": data.buttonText,
//           "page.$.image": data.image,
//           "page.$.color": data.color,
//         },
//       },
//       { new: true }
//     );

//     if (!slider) {
//       return NextResponse.json({ error: "Slider not found" }, { status: 404 });
//     }

//     return NextResponse.json({
//       message: "Slider updated successfully",
//       slider: slider,
//     });
//   } catch (err) {
//     console.error("Error updating slider:", err);
//     return NextResponse.json({ message: err.message }, { status: 500 });
//   }
// }

export async function PATCH(req) {
  try {
    // Step 1: Connect to MongoDB first
    await connectMongoDB();

    const data = await req.json();

    // Step 2: Find and validate the slider object
    const sliderObject = await Slider.findOne({ "page._id": data.id });

    if (!sliderObject) {
      return NextResponse.json({ error: "Slider not found" }, { status: 404 });
    }

    const specificObject = sliderObject.page.find(
      (item) => item._id.toString() === data.id
    );

    if (!specificObject) {
      return NextResponse.json({ error: "Slider page not found" }, { status: 404 });
    }

    // Step 3: Delete old image file if it exists and is different from new image
    if (specificObject.image && specificObject.image !== data.image) {
      const deleteUrl = `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/slider`;
      
      try {
        const deleteResponse = await fetch(deleteUrl, {
          method: "PATCH",
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ fileName: specificObject.image }),
        });

        const deleteResult = await deleteResponse.json();
        console.log("Old image deletion result:", deleteResult.message);
      } catch (deleteError) {
        console.warn("Failed to delete old image:", deleteError.message);
        // Continue with update even if file deletion fails
      }
    }

    // Step 4: Update the slider in MongoDB
    const slider = await Slider.findOneAndUpdate(
      { "page._id": data.id },
      {
        $set: {
          "page.$.title": data.title,
          "page.$.description": data.description,
          "page.$.buttonUrl": data.buttonUrl,
          "page.$.buttonText": data.buttonText,
          "page.$.image": data.image,
          "page.$.color": data.color,
        },
      },
      { new: true }
    );

    return NextResponse.json({
      message: "Slider updated successfully",
      slider: slider,
      oldImageDeleted: specificObject.image !== data.image,
      previousImage: specificObject.image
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
        "(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*" + // port and path
        "(\\?[;&a-z\\d%_.~+=-]*)?" + // query string
        "(\\#[-a-z\\d_]*)?$",
      "i" // fragment locator
    );

    return urlPattern.test(url);
  };

  try {
    await connectMongoDB();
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

    const existingSlider = await Slider.findOne({ client });

    if (existingSlider) {
      if (!Array.isArray(existingSlider.page)) {
        existingSlider.page = [];
      }

      existingSlider.page.push(data);

      const updatedSlider = await existingSlider.save();

      return NextResponse.json(
        {
          message: "Page added successfully",
          slider: updatedSlider,
        },
        { status: 200 }
      );
    }

    const newSlider = await Slider.create({
      client,
      page: [data],
    });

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
