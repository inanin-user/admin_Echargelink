import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import { BsChevronDown } from "react-icons/bs";

export const EmployeeEditListBox = ({
  options,
  selected,
  setSelected,
}: {
  options: string[];
  selected: string;
  setSelected: Dispatch<SetStateAction<string>>;
  label: string;
}) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="font-normal justify-between">
          {selected}
          <BsChevronDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <Command>
          <CommandList>
            <CommandInput placeholder="Search employees" />
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  className="flex justify-between cursor-pointer"
                  onSelect={() => setSelected(option)}
                >
                  {option}
                  <Check
                    className={
                      selected === option ? "opacity-100" : "opacity-0"
                    }
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export const EmployeeAddListBox = ({
  options,
  selected,
  setSelected,
  label,
}: {
  options: string[];
  selected: string[];
  setSelected: Dispatch<SetStateAction<string[]>>;
  label: string;
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="font-normal justify-between">
          {selected.length > 0 ? selected.join(", ") : "Select an employee"}
          <BsChevronDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <Command>
          <CommandList>
            <CommandInput placeholder="Search employees..." />
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  className="flex justify-between cursor-pointer"
                  onSelect={() =>
                    setSelected((prev) => {
                      if (prev.includes(option)) {
                        return prev.filter(
                          (prevOption) => prevOption !== option
                        );
                      } else {
                        return [...prev, option];
                      }
                    })
                  }
                >
                  {option}
                  <Check
                    className={
                      selected.includes(option) ? "opacity-100" : "opacity-0"
                    }
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export const ColorListBox = ({
  options,
  selected,
  setSelected,
}: {
  options: string[];
  selected: string;
  setSelected: Dispatch<SetStateAction<string>>;
  label: string;
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="font-normal justify-between">
          {selected}
          <BsChevronDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <Command>
          <CommandList>
            <CommandInput placeholder="Search colors..." />
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  className="flex justify-between cursor-pointer"
                  onSelect={setSelected}
                >
                  {option}
                  <Check
                    className={
                      selected.includes(option) ? "opacity-100" : "opacity-0"
                    }
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
