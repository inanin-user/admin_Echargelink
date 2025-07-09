"use client";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import ImageComponent from "@/components/settings/ImageComponent";
import { Settings } from "../../../../types/settings";

const CompanyInfoComponent = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [settings, setSettings] = useState<Settings | null>(null);
  const [companyImage, setCompanyImage] = useState<{
    Url: string;
    fileName: string;
  } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch("/api/settings");
        if (response.ok) {
          const data = await response.json();
          setSettings(data);
          setCompanyName(data.companyName || "");

          if (data.companyImage) {
            setCompanyImage({
              Url: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/company/${data.companyImage}`,
              fileName: data.companyImage,
            });
          }
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyName,
        }),
      });

      if (response.ok) {
        toast({
          title: "Company information updated successfully",
        });
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        const result = await response.json();
        toast({
          title: "Error updating company information",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "An error occurred while saving",
        variant: "destructive",
      });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold mb-6">
        Contact Information
      </h1>
      <div className="bg-white p-5 rounded-lg shadow-sm">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-medium">Company Logo</h2>
            <p className="text-gray-500 text-sm mb-2">
              Upload your company logo (recommended size: 200x200px)
            </p>
            <ImageComponent
              image={companyImage}
              setImage={setCompanyImage}
              name="company-logo"
            />
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-medium">Company Name</h2>
            <p className="text-gray-500 text-sm mb-2">
              Enter your company name (max 28 characters)
            </p>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Your Company Name"
              maxLength={28}
            />
            <p className="text-xs text-gray-400">
              {companyName.length}/28 characters
            </p>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="bg-primary hover:bg-primary/90"
            >
              {isLoading ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyInfoComponent;
