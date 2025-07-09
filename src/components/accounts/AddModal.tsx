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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Client } from "../../../types/client";
import { BackendUser } from "../../../types/accounts";

export function AddModal({
  fetchData,
  clientData,
  currentUser,
}: {
  fetchData: () => Promise<void>;
  clientData: Client[];
  currentUser: BackendUser;
}) {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [level, setLevel] = useState(3);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const { toast } = useToast();

  const isValidUsername = (username: string) => {
    const regex = /^[a-z0-9]+$/;
    return regex.test(username);
  };

  const handleAddusername = async () => {
    if (!username) {
      toast({
        title: "Error",
        description: "Username cannot be empty",
        variant: "destructive",
      });
      return;
    }

    if (!isValidUsername(username)) {
      toast({
        title: "Error",
        description:
          "Username must be lowercase, without spaces or special characters",
        variant: "destructive",
      });
      return;
    }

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
        description: "Password and confirm password do not match",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/admin/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          confirmPassword,
          level,
          client: currentUser.level === 1 ? selectedClient : currentUser.client,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Success",
          description: "User added successfully",
        });
        setUsername(""); // Clear input after successful addition
        setOpen(false);
        setPassword("");
        setConfirmPassword("");
        fetchData(); // Fetch updated data
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to add user",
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
        <Button className="bg-opacity-0" variant="outline">
          Add User
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add User</DialogTitle>
          <DialogDescription>
            Click add when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-left">
              Username
            </Label>
            <Input
              id="username"
              className="col-span-3"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
        </div>
        {currentUser.level === 1 && (
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="client" className="text-left">
              Client
            </Label>
            <Select
              onValueChange={(value) => setSelectedClient(value)}
              value={selectedClient}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Client" />
              </SelectTrigger>
              <SelectContent>
                {clientData.map((client) => (
                  <SelectItem value={client.name}>{client.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="level" className="text-left">
            Level
          </Label>
          <Select
            onValueChange={(value) => setLevel(Number(value))}
            value={`${level}`}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem key={3} value={"3"}>
                3&nbsp;&nbsp;&nbsp;(User)
              </SelectItem>
              <SelectItem key={2} value={"2"}>
                2&nbsp;&nbsp;&nbsp;(Admin)
              </SelectItem>
              {currentUser.level === 1 && <SelectItem key={1} value={"1"}>
                1&nbsp;&nbsp;&nbsp;(Super Admin)
              </SelectItem>}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-left">
              Password
            </Label>
            <Input
              id="password"
              className="col-span-3"
              value={password}
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-left">
              Confirm Password
            </Label>
            <Input
              id="confirm_password"
              className="col-span-3"
              value={confirmPassword}
              type="password"
              placeholder="Confirm Password"
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            className="bg-opacity-0"
            type="button"
            onClick={handleAddusername}
          >
            Add User
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
