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
import { MdModeEdit } from "react-icons/md";
import { Slider } from "../../../../types/slider";
import { ensureHttpsUrl, getUploadApiUrl } from "@/lib/uploadUrl";

const EditPageDialog = ({
  fetchSlider,
  page,
}: {
  fetchSlider: () => Promise<void>;
  page: Slider;
}) => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [title, setTitle] = useState(page.title);
  const [description, setDescription] = useState(page.description);
  const [buttonText, setButtonText] = useState(page.buttonText);
  const [buttonUrl, setButtonUrl] = useState(page.buttonUrl);

  const [buttonUrlSelect, setButtonUrlSelect] = useState(
    page.buttonUrl === "/list" ? "list" : "other"
  );
  const [customUrl, setCustomUrl] = useState(
    page.buttonUrl === "/list" ? "" : page.buttonUrl
  );

  const [bg, setBg] = useState("from-yellow-50 to-pink-50");

  const { toast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pageImage, setPageImage] = useState<{
    Url: string;
    fileName: string;
  } | null>({
    Url: getUploadApiUrl(`/api/uploads/sliders/${page.image}`),
    fileName: page.image,
  });

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      setIsLoading(true);
      const file = event.target.files[0];

      const formData = new FormData();
      formData.append("file", file);
      try {
        const response = await fetch("/api/slider/image", {
          method: "POST",
          body: formData,
        });
        if (response.ok) {
          const data = await response.json();
          setPageImage({
            Url: ensureHttpsUrl(data.imageUrl),
            fileName: data.fileName,
          });
        } else {
          console.error("Error uploading image");
        }
      } catch (err) {
        console.error("Error uploading image:", err);
      }
      setIsLoading(false);
    }
  };

  const handleEditPageButton = async () => {
    try {
      const response = await fetch("/api/slider", {
        method: "PATCH",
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
          id: page._id,
        }),
      });
      if (response.ok) {
        if (pageImage) {
          await fetch("/api/slider/image", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileName: pageImage.fileName,
            }),
          });
        }
        toast({
          title: "Page edited successfully",
        });
        setOpen(false);
        fetchSlider();
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to edit page",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Failed to edit page",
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
        <Button variant="outline">
          <MdModeEdit className="text-lg" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit Page</DialogTitle>
        <div className="h-[80vh] overflow-y-scroll px-1">
          <div className="p-2 flex justify-center">
            {isLoading ? (
              <div className="w-[300px] h-[300px] border-gray-400 py-4 rounded-sm border border-dashed flex items-center justify-center cursor-pointer">
                <div className="loader"></div>
              </div>
            ) : (
              pageImage && (
                <div className="w-[305px] h-[305px] relative border-gray-400 py-2 rounded-sm border border-dashed">
                  <Image
                    src={pageImage.Url}
                    alt="page image"
                    width="300"
                    height="300"
                    className="rounded-lg object-cover w-[300px] h-[300px] mt-[-6px] ml-[1px]"
                    unoptimized
                  />
                  <button
                    className="absolute top-2 right-2 bg-white text-black p-2 rounded-full"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <MdModeEdit className="h-5 w-5" />
                  </button>
                </div>
              )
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
                placeholder="Custom URL"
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
            onClick={() => handleEditPageButton()}
            disabled={
              !title || !description || !buttonText || !buttonUrl || !bg
            }
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditPageDialog;
