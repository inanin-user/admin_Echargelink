"use client";
import React, { useEffect, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import ImageComponent from "@/components/settings/ImageComponent";
import { Settings } from "../../../../types/settings";

const AboutComponent = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [aboutUs, setAboutUs] = useState("");
  const [aboutUsCn, setAboutUsCn] = useState("");
  const [settings, setSettings] = useState<Settings | null>(null);
  const [aboutUsImage, setAboutUsImage] = useState<{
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
          setAboutUs(data.aboutUs || "");
          setAboutUsCn(data.aboutUsCn || "");

          if (data.aboutUsImage) {
            setAboutUsImage({
              Url: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/about/${data.aboutUsImage}`,
              fileName: data.aboutUsImage,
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
          aboutUs,
          aboutUsCn,
        }),
      });

      if (response.ok) {
        toast({
          title: "About Us updated successfully",
        });
      } else {
        const result = await response.json();
        toast({
          title: "Error updating About Us",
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
        About Us
      </h1>
      <div className="bg-white p-8 rounded-lg shadow-sm">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-medium">Image</h2>
            <p className="text-gray-500 text-sm mb-2">
              Upload an image to display on the About Us page. Recommended
              resoultion: 1920 x 1080
            </p>
            <ImageComponent
              image={aboutUsImage}
              setImage={setAboutUsImage}
              name="about-image"
            />
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-medium">English Content</h2>
            <p className="text-gray-500 text-sm mb-2">
              Write the English content for your About Us page
            </p>
            <Textarea
              rows={10}
              value={aboutUs}
              onChange={(e) => setAboutUs(e.target.value)}
              placeholder="Tell your customers about your business, mission, values, team, etc."
              className="min-h-[200px]"
            />
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-medium">Chinese Content (中文内容)</h2>
            <p className="text-gray-500 text-sm mb-2">
              Write the Chinese content for your About Us page
            </p>
            <Textarea
              rows={10}
              value={aboutUsCn}
              onChange={(e) => setAboutUsCn(e.target.value)}
              placeholder="用中文告訴您的客戶有關您的業務、使命、價值觀、團隊等"
              className="min-h-[200px]"
            />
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

export default AboutComponent;
