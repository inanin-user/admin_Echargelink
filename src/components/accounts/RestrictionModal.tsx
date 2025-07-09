import { useState, useEffect } from "react";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { AiOutlineStop } from "react-icons/ai";
import { DropdownMenuItem } from "../ui/dropdown-menu";
import { sidebarLinks } from "@/constant";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function RestrictionModal({
  fetchData,
  id,
  restriction,
  username,
  userLevel,
}: {
  fetchData: () => Promise<void>;
  restriction: string[];
  id: string;
  username: string;
  userLevel: number;
}) {
  const [open, setOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [selectedPages, setSelectedPages] = useState<string[]>([]);
  const { toast } = useToast();

  const pages = sidebarLinks
    .filter((link) => link.label !== "Manage Accounts" && link.label !== "Home")
    .flatMap((link) =>
      link.isGroup
        ? link.children.map((child) => ({
            route: child.route,
            label: child.label,
          }))
        : [{ route: link.route, label: link.label }]
    );

  // Initialize selectedPages with current restrictions
  useEffect(() => {
    if (restriction && Array.isArray(restriction)) {
      setSelectedPages(restriction);
    }
  }, [restriction]);

  const handleAddRestriction = async () => {
    try {
      const response = await fetch("/api/admin/restriction", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          pages: selectedPages,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Success",
          description: "Restrictions updated successfully",
        });
        setOpen(false);
        fetchData(); // Fetch updated data
      } else {
        toast({
          title: "Error",
          description: data.message || "Failed to update restrictions",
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
        {userLevel > 2 && (
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <AiOutlineStop className="text-xl" />
            <p className="ml-1">Edit Restrictions</p>
          </DropdownMenuItem>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Restrictions for {username}</DialogTitle>
          <DialogDescription>
            Select pages to restrict access and click save when you&apos;re
            done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="page" className="text-right">
              Pages
            </Label>
            <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={popoverOpen}
                  className="w-[200px] justify-between bg-opacity-0"
                >
                  {selectedPages.length > 0
                    ? `${selectedPages.length} selected`
                    : "Select pages..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[200px] p-0">
                <Command>
                  <CommandList>
                    <CommandInput placeholder="Search pages..." />
                    <CommandEmpty>No page found.</CommandEmpty>
                    <CommandGroup>
                      {pages.map((page) => (
                        <CommandItem
                          key={page.route}
                          value={page.route}
                          onSelect={() => {
                            setSelectedPages((prev) => {
                              const pageRoute = page.route; // Assume page.route is always defined and valid

                              if (pageRoute && prev.includes(pageRoute)) {
                                // Only filter if pageRoute is defined
                                return prev.filter(
                                  (route) => route !== pageRoute
                                );
                              } else if (pageRoute) {
                                // Only add if pageRoute is defined
                                return [...prev, pageRoute];
                              }

                              // If pageRoute is undefined, return the previous state
                              return prev;
                            });
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              selectedPages.includes(page.route || "")
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                          {page.label}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            className="bg-opacity-0"
            type="button"
            onClick={handleAddRestriction}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
