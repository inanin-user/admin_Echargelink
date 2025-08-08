"use client";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import ImageComponent from "@/components/settings/ImageComponent";
import { Settings } from "../../../../types/settings";

const ContactComponent = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [addressCn, setAddressCn] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [settings, setSettings] = useState<Settings | null>(null);
  const [contactUsImage, setContactUsImage] = useState<{
    Url: string;
    fileName: string;
  } | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [whatsappCountryCode, setWhatsappCountryCode] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch("/api/settings");
        if (response.ok) {
          const data = await response.json();
          setSettings(data);
          setEmail(data.email || "");
          setPhoneNumber(data.phoneNumber || "");
          setAddress(data.address || "");
          setAddressCn(data.addressCn || "");
          setFacebookUrl(data.facebookUrl || "");
          setInstagramUrl(data.instagramUrl || "");
          setWhatsappNumber(data.whatsappNumber || "");
          setWhatsappCountryCode(data.whatsappCountryCode || "");

          if (data.contactUsImage) {
            setContactUsImage({
              Url: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/contact/${data.contactUsImage}`,
              fileName: data.contactUsImage,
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
          email,
          phoneNumber,
          address,
          addressCn,
          facebookUrl,
          instagramUrl,
          whatsappNumber,
          whatsappCountryCode
        }),
      });

      if (response.ok) {
        toast({
          title: "Contact information updated successfully",
        });
      } else {
        const result = await response.json();
        toast({
          title: "Error updating contact information",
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
      <div className="bg-white p-8 rounded-lg shadow-sm">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-medium">Image</h2>
            <p className="text-gray-500 text-sm mb-2">
              Upload an image to display on the Contact page
            </p>
            <ImageComponent
              image={contactUsImage}
              setImage={setContactUsImage}
              name="contact-image"
            />
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-lg font-medium">Contact Details</h2>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Email Address</label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Phone Number</label>
              <Input
                placeholder="+123 456 7890"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Address (English)</label>
              <Textarea
                placeholder="123 Business Street, City, Country"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Address (Chinese / 中文地址)</label>
              <Textarea
                placeholder=""
                value={addressCn}
                onChange={(e) => setAddressCn(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">
                Whatsapp (For Whatsapp link)
              </label>
              <div className="flex gap-2 relative">
                <div>
                  <p className="absolute ml-2 mt-1 text-lg font-bold">+</p>
                  <Input
                    className="w-16 pl-6"
                    placeholder="000"
                    value={whatsappCountryCode}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Only update if the value is numeric (including empty string for backspace)
                      if (/^\d*$/.test(value)) {
                        setWhatsappCountryCode(value);
                      }
                    }}
                  />
                </div>
                <Input
                  placeholder="12345678"
                  value={whatsappNumber}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only update if the value is numeric (including empty string for backspace)
                    if (/^\d*$/.test(value)) {
                      setWhatsappNumber(value);
                    }
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Facebook URL</label>
              <Input
                placeholder="https://facebook.com/yourbusiness"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Instagram URL</label>
              <Input
                placeholder="https://instagram.com/yourbusiness"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
              />
            </div>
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

export default ContactComponent;
