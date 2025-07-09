import { useToast } from "@/hooks/use-toast";
import React, { useEffect, useState } from "react";
import { CustomItem, Item } from "../../../../types/orders";

const BarcodeScan = ({
  itemList,
  setItemList,
}: {
  itemList: (CustomItem | Item)[];
  setItemList: React.Dispatch<React.SetStateAction<(CustomItem | Item)[]>>;
}) => {
  const { toast } = useToast();
  const [lastScanTime, setLastScanTime] = useState(0);
  const [bufferString, setBufferString] = useState("");
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const currentTime = new Date().getTime();

      // Only process printable characters and Enter key
      // This will exclude Shift, Ctrl, Alt, Meta, etc.
      const isPrintableKey = event.key.length === 1 || event.key === "Enter";

      if (!isPrintableKey) {
        return;
      }

      // If it's a rapid succession of keystrokes (likely from scanner)
      if (currentTime - lastScanTime < 50) {
        // Reduced timeout for faster scanning
        setBufferString((prev) => prev + event.key);
      } else {
        // Start new buffer
        setBufferString(event.key);
      }

      setLastScanTime(currentTime);

      // If Enter key is pressed, process the buffer
      if (event.key === "Enter") {
        if (bufferString.length > 0) {
          const scannedCode = bufferString;
          fetchProductFromBarcode(scannedCode);
          setBufferString(""); // Clear buffer

          // Optional: Trigger any additional actions here
          console.log("Scanned code:", scannedCode);
        }
      }
    };
    // Add event listener
    window.addEventListener("keydown", handleKeyDown);

    // Cleanup
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lastScanTime, bufferString]);

  const fetchProductFromBarcode = async (barcode: string) => {
    try {
      const response = await fetch("/api/invoices/barcode", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ barcode }),
      });
      if (response.ok) {
        const data = await response.json();
        if (itemList.find((product) => product.id === data.id)) {
          alert("This product is already in the invoice.");
        } else {
          setItemList((prev) => [...prev, data]);
        }
      } else {
        const result = await response.json();
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error fetching product from barcode:", err);
      toast({
        title: "Error",
        description: "Failed to fetch product from barcode",
        variant: "destructive",
      });
    }
  };
  return <></>;
};

export default BarcodeScan;
