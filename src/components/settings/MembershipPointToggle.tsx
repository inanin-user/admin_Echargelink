'use client'
import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export function MembershipPointToggle() {
  const { toast } = useToast();
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/settings");
      if (response.ok) {
        const settings = await response.json();
        setIsEnabled(settings.membershipPoint || false);
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = async (checked: boolean) => {
    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          membershipPoint: checked,
        }),
      });

      if (response.ok) {
        setIsEnabled(checked);
        toast({
          title: "Success",
          description: `Membership Point ${checked ? "enabled" : "disabled"} successfully`,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to update membership point setting",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div className="animate-pulse h-6 bg-gray-200 rounded w-24"></div>;
  }

  return (
    <div className="flex items-center space-x-2">
      <Switch
        id="membership-point"
        checked={isEnabled}
        onCheckedChange={handleToggle}
      />
      {/* <Label htmlFor="membership-point">
        {isEnabled ? "Enabled" : "Disabled"}
      </Label> */}
    </div>
  );
} 