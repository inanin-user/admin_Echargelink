"use client";

import React, { useState } from "react";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import SearchCustomerSupplierProspect from "./SearchCustomerSupplierProspect";
import jsPDF from "jspdf";
import { MdLabelOutline } from "react-icons/md";
import { useBarcode } from "next-barcode";

const MailingLabelComponent = () => {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [barcodeValue, setBarcodeValue] = useState("Enter barcode"); // Combined state
  const [typingBarcodeValue, setTypingBarcodeValue] = useState("Enter barcode");
  const { inputRef } = useBarcode({
    value: barcodeValue || "Enter barcode", // Provide fallback value
    options: {
      background: "#ffffff",
    },
  });

  const generatePDF = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    // Set font
    doc.setFont("helvetica");

    // Get page dimensions
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Set font sizes
    doc.setFontSize(48);

    // Calculate text widths for centering
    const nameWidth =
      (doc.getStringUnitWidth(name) * doc.getFontSize()) /
      doc.internal.scaleFactor;
    const nameX = (pageWidth - nameWidth) / 2;

    // Add name centered
    doc.text(name, nameX, pageHeight / 2 - 10);

    // Set smaller font size for address
    doc.setFontSize(32);

    // Split address into lines and center each line
    const addressLines = doc.splitTextToSize(address, pageWidth - 40);
    addressLines.forEach((line: string, index: number) => {
      const lineWidth =
        (doc.getStringUnitWidth(line) * doc.getFontSize()) /
        doc.internal.scaleFactor;
      const lineX = (pageWidth - lineWidth) / 2;
      doc.text(line, lineX, pageHeight / 2 + 10 + index * 15);
    });

    // Save the PDF
    doc.save("mailing-label.pdf");
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Mailing Label
        </h1>
        <Button onClick={generatePDF} className="gap-2">
          <MdLabelOutline className="text-xl" />
          Generate Mailing Label
        </Button>
      </div>
      <SearchCustomerSupplierProspect
        setName={setName}
        setAddress={setAddress}
      />
      <div className="mt-6 flex flex-col gap-3">
        <label className="text-sm">Name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="mt-3 flex flex-col gap-3">
        <label className="text-sm">Address</label>
        <Textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>
      <div className="mt-10">
        <h1>Generate Barcode</h1>
        <div className="flex gap-2 my-3">
          <Input
            value={typingBarcodeValue}
            onChange={(e) => setTypingBarcodeValue(e.target.value)}
            placeholder="Enter barcode value"
          />
          <Button onClick={() => setBarcodeValue(typingBarcodeValue)}>
            Generate Barcode
          </Button>
        </div>
        <img ref={inputRef} />
      </div>
    </div>
  );
};

export default MailingLabelComponent;
