import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DropdownMenuItem } from "../ui/dropdown-menu";
import { CiLock } from "react-icons/ci";
import { useToast } from "@/hooks/use-toast";

export function ResetPassword({
  id,
  username,
  fetchData,
}: {
  id: string;
  username: string;
  fetchData: () => Promise<void>;
}) {
  const { toast } = useToast();
  console.log(id);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [open, setOpen] = useState(false);

  const handleChangePassword = async () => {
    if (!password || !confirmPassword) {
      toast({
        title: "Error",
        description: "Password cannot be empty",
        variant: "destructive",
      });
      return;
    }
    if (password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Password and confirm does not match",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/admin/password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          password,
          confirmPassword,
        }),
      });
      const data = await response.json();

      console.log({
        id,
        password,
        confirmPassword,
      });
      if (response.ok) {
        toast({
          title: "Success",
          description: "Password updated successfully",
        });
        fetchData(); // Fetch updated data
        setOpen(false); // Close the modal
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to update password",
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(event) => {
            event.preventDefault();
            setOpen(true);
          }}
        >
          <CiLock className="text-xl" />
          <p className="ml-1">Reset Password</p>
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Reset Password</DialogTitle>
          <DialogDescription>
            Restore {username}&apos;s access with just a few clicks
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-left">
              New Password
            </Label>
            <Input
              id="password"
              className="col-span-3"
              type="password"
              placeholder="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-left">
              Confirm Password
            </Label>
            <Input
              id="confirm_password"
              className="col-span-3"
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            className="bg-opacity-0"
            variant="outline"
            onClick={handleChangePassword}
          >
            Reset Password
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
