import { connectMongoDB } from "../../../../lib/mongodb";
import Quotations from '../../../../models/quotations'
import { NextResponse } from "next/server";

export async function DELETE(req, {params}) {
  const { id } = params
  console.log(id);
  
  try {
    await connectMongoDB();
    const quotation = await Quotations.findByIdAndDelete(id);
    if (!quotation) {
      return NextResponse.json(
        { message: "Quotation not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: "Quotation deleted" });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to delete quotation", error },
      { status: 500 }
    );
  }
}
