import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IoAddOutline } from "react-icons/io5";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { HiOutlineTrash } from "react-icons/hi";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AddPageDialog = ({
  fetchSlider,
}: {
  fetchSlider: () => Promise<void>;
}) => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [buttonText, setButtonText] = useState("SHOP NOW");
  const [buttonUrl, setButtonUrl] = useState("/list");

  const [buttonUrlSelect, setButtonUrlSelect] = useState("list");
  const [customUrl, setCustomUrl] = useState("");

  const [bg, setBg] = useState("from-yellow-50 to-pink-50");

  const { toast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pageImage, setPageImage] = useState<{
    Url: string;
    fileName: string;
  } | null>(null);

  const validateUrl = (url: string) => {
    // Accept relative paths starting with /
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

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      setIsLoading(true);
      const file = event.target.files[0];

      const formData = new FormData();
      formData.append("file", file);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/slider/image`,
          {
            method: "POST",
            body: formData,
          }
        );
        if (response.ok) {
          const data = await response.json();
          setPageImage({ Url: data.imageUrl, fileName: data.fileName });
        } else {
          console.error("Error uploading image");
        }
      } catch (err) {
        console.error("Error uploading image:", err);
      }
      setIsLoading(false);
    }
  };

  const handleDeleteImage = async () => {
    if (pageImage && confirm("Are you sure you want to delete this image?")) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/slider/image?fileName=${encodeURIComponent(
            pageImage.fileName
          )}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          setPageImage(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        } else {
          console.error("Error deleting image");
        }
      } catch (error) {
        console.error("Error deleting image:", error);
      }
      setIsLoading(false);
    }
  };

  const handleAddPageButton = async () => {
    if (!validateUrl(buttonUrl)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL for the button",
        variant: "destructive",
      });
      return;
    }
    try {
      const response = await fetch("/api/slider", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          buttonText,
          buttonUrl,
          image: pageImage?.fileName,
          color: bg,
        }),
      });
      if (response.ok) {
        if (pageImage) {
          await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/slider/image`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileName: pageImage.fileName,
            }),
          });
        }
        toast({
          title: "Page added successfully",
        });
        setOpen(false);
        setPageImage(null);
        setTitle("");
        setDescription("");
        setButtonText("SHOP NOW");
        setButtonUrl("/list");
        setBg("from-yellow-50 to-pink-50");
        fetchSlider();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to add page",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Failed to add page",
        description: `Please try again later. ${err}`,
      });
      console.error(err);
    }
  };

  const handleButtonUrlSelectChange = (value: string) => {
    setButtonUrlSelect(value);

    if (value === "list") {
      setButtonUrl("/list");
      setCustomUrl("");
    } else {
      setButtonUrl(customUrl);
    }
  };

  const handleCustomUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setCustomUrl(url);
    if (buttonUrlSelect === "other") {
      setButtonUrl(url);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Add Page</DialogTitle>
        <div className="h-[80vh] overflow-y-scroll px-1">
          <div className="p-2 flex justify-center">
            {pageImage ? (
              <div className="w-[305px] h-[305px] relative border-gray-400 py-2 rounded-sm border border-dashed">
                <Image
                  src={pageImage.Url}
                  alt="page image"
                  width="300"
                  height="300"
                  className="rounded-lg object-cover w-[300px] h-[300px] mt-[-6px] ml-[1px]"
                />
                <button
                  onClick={handleDeleteImage}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full"
                >
                  <HiOutlineTrash className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div
                className="w-[300px] h-[300px] border-gray-400 py-4 rounded-sm border border-dashed flex items-center justify-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                {isLoading ? (
                  <div className="loader"></div>
                ) : (
                  <IoAddOutline className="text-gray-400 text-4xl" />
                )}
              </div>
            )}
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            className="hidden"
            accept="image/*"
          />
          <div className="flex flex-col gap-3">
            <p>Title *</p>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            <p>Description *</p>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <p>Button text*</p>
            <Input
              placeholder="SHOP NOW"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
            />
            <p>Button Url *</p>
            <Select
              value={buttonUrlSelect}
              onValueChange={handleButtonUrlSelectChange}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Page" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="list">List Product Page</SelectItem>
                <SelectItem value="other">Custom URL</SelectItem>
              </SelectContent>
            </Select>
            {buttonUrlSelect === "other" && (
              <Input
                value={buttonUrl}
                placeholder="http://example.com"
                onChange={handleCustomUrlChange}
              />
            )}
            <p>Background Color</p>
            <Select value={bg} onValueChange={setBg}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Color" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="from-yellow-50 to-pink-50">
                  <div className="flex gap-3 items-center">
                    <div className="border rounded-full w-5 h-5 bg-gradient-to-r from-yellow-50 to-pink-50" />
                    Yellow
                  </div>
                </SelectItem>
                <SelectItem value="from-pink-50 to-blue-50">
                  {" "}
                  <div className="flex gap-3 items-center">
                    <div className="border rounded-full w-5 h-5 bg-gradient-to-r from-pink-50 to-blue-50" />
                    Purple
                  </div>
                </SelectItem>
                <SelectItem value="from-blue-50 to-yellow-50">
                  {" "}
                  <div className="flex gap-3 items-center">
                    <div className="border rounded-full w-5 h-5 bg-gradient-to-r from-blue-50 to-yellow-50" />
                    Blue
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => handleAddPageButton()}
            disabled={
              !title ||
              !description ||
              !buttonText ||
              !buttonUrl ||
              !bg ||
              !pageImage
            }
          >
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddPageDialog;
