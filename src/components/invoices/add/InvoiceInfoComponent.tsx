import { FaUserCircle } from "react-icons/fa";
import CustomerCombobox from "@/components/CustomerCombobox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { MdOutlineModeEdit } from "react-icons/md";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { LuTrash } from "react-icons/lu";
import { useState } from "react";
import { Stakeholder } from "../../../../types/stakeholders";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import QuotationCombobox from "./QuotationCombobox";
import AdditionalContactComponent from "@/components/AdditionalContactComponent";
import Image from "next/image";
import StakeholderCombobox from "@/components/StakeholderCombobox";

export const InputField = ({
  label,
  value,
  type,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  type: string;
  disabled: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) => {
  return (
    <div className="mt-3">
      <label className="text-sm">{label}</label>
      <Input
        value={value}
        disabled={disabled}
        type={type}
        onChange={onChange}
      />
    </div>
  );
};

export const InvoiceInfoComponent = ({
  title,
  setTitle,
  stakeholderInfo,
  setStakeholderInfo,
  setPaymentType,
  quotationNumber,
  setQuotationNumber,
  paymentType,
}: {
  stakeholderInfo: Stakeholder;
  setStakeholderInfo: React.Dispatch<React.SetStateAction<Stakeholder>>;
  title: string;
  setTitle: React.Dispatch<React.SetStateAction<string>>;
  setPaymentType: React.Dispatch<
    React.SetStateAction<"" | "balance" | "deposit" | "installment">
  >;
  quotationNumber: string;
  setQuotationNumber: React.Dispatch<React.SetStateAction<string>>;
  paymentType: "" | "balance" | "deposit" | "installment";
}) => {
  const { toast } = useToast();
  const [isStakeholderInfoDialogOpen, setIsStakeholderInfoDialogOpen] =
    useState(false);
  const [editableStakeholderInfo, setEditableStakeholderInfo] = useState<Stakeholder>({
    email: "",
    name: {
      english: "",
      chinese: "",
    },
    phoneNumber: "",
    address: {
      english: "",
      chinese: "",
    },
    additionalContact: [],
    type: "customer",
  });

  const handleEditStakeholder = () => {
    setEditableStakeholderInfo(stakeholderInfo);
  };

  const handleSaveStakeholder = async () => {
    if (
      editableStakeholderInfo.name.english === "" &&
      editableStakeholderInfo.name.chinese === ""
    ) {
      toast({ title: "Name is required" });
    }
    try {
      const response = await fetch("/api/orders/stakeholders/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: stakeholderInfo?.email,
          name: editableStakeholderInfo?.name,
          phoneNumber: editableStakeholderInfo?.phoneNumber,
          address: editableStakeholderInfo?.address,
          additionalContact: editableStakeholderInfo?.additionalContact,
        }),
      });

      if (response.ok) {
        const updatedStakeholder = await response.json();
        setStakeholderInfo(updatedStakeholder);
        setEditableStakeholderInfo({
          email: "",
          name: {
            english: "",
            chinese: "",
          },
          phoneNumber: "",
          address: {
            english: "",
            chinese: "",
          },
          additionalContact: [],
          type: "customer",
        });
        setIsStakeholderInfoDialogOpen(false);
      } else {
        const errorResult = await response.json();
        toast({
          title: "Failed to update stakeholder",
          description: errorResult.message || "An unknown error occurred.",
          variant: "destructive",
        });
        console.error("Failed to update stakeholder:", await response.json());
      }
    } catch (error) {
      console.error("Error saving stakeholder:", error);
    }
  };

  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-6 px-8 font-medium text-lg">Invoice info</h3>
      <hr />
      <div className="px-8 py-6">
        <p className="text-sm">Title *</p>
        <Input
          className="mt-1 mb-4"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {stakeholderInfo.email === "" ? (
          <>
            <p className="text-sm">Add a stakeholder to the invoice *</p>
            <StakeholderCombobox setStakeholderInfo={setStakeholderInfo} selectedType="customer" />
          </>
        ) : (
          <div className="flex justify-between my-6">
            <div className="flex gap-3">
              <div className="flex items-center">
                {stakeholderInfo.image ? (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/stakeholders/${stakeholderInfo.image}`}
                    height="50"
                    width="50"
                    alt="stakeholder image"
                    className="rounded-full"
                  />
                ) : (
                  <FaUserCircle className="text-4xl" />
                )}
              </div>
              <div>
                <p className="font-semibold">
                  {stakeholderInfo.name.english && stakeholderInfo.name.chinese
                    ? `${stakeholderInfo.name.english} (${stakeholderInfo.name.chinese})`
                    : stakeholderInfo.name.english || stakeholderInfo.name.chinese}
                </p>
                <p className="text-xs text-gray-500">
                  {stakeholderInfo.email}
                  {stakeholderInfo.phoneNumber && `, ${stakeholderInfo.phoneNumber}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-5">
              <Dialog
                open={isStakeholderInfoDialogOpen}
                onOpenChange={setIsStakeholderInfoDialogOpen}
              >
                <DialogTrigger>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <button
                          className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                          onClick={handleEditStakeholder}
                        >
                          <MdOutlineModeEdit />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Edit stakeholder</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </DialogTrigger>
                <DialogContent className="px-2">
                  <DialogTitle className="px-2">
                    {stakeholderInfo.name.english || stakeholderInfo.name.chinese}
                  </DialogTitle>
                  <div className="max-h-[70vh] overflow-y-auto px-2">
                    <InputField
                      label="Name (English) *"
                      value={
                        editableStakeholderInfo
                          ? editableStakeholderInfo.name.english
                          : stakeholderInfo.name.english
                      }
                      disabled={false}
                      type="text"
                      onChange={(e) =>
                        setEditableStakeholderInfo((prev) => ({
                          ...prev,
                          name: {
                            ...prev.name,
                            english: e.target.value,
                          },
                        }))
                      }
                    />
                    <InputField
                      label="Name (Chinese)"
                      value={
                        editableStakeholderInfo
                          ? editableStakeholderInfo.name.chinese
                          : stakeholderInfo.name.chinese
                      }
                      disabled={false}
                      type="text"
                      onChange={(e) =>
                        setEditableStakeholderInfo((prev) => ({
                          ...prev,
                          name: {
                            ...prev.name,
                            chinese: e.target.value,
                          },
                        }))
                      }
                    />
                    <InputField
                      label="Email"
                      value={stakeholderInfo.email}
                      type="text"
                      disabled={true}
                      onChange={() => {}}
                    />
                    <InputField
                      label="Phone"
                      value={
                        editableStakeholderInfo
                          ? editableStakeholderInfo.phoneNumber
                          : stakeholderInfo.phoneNumber
                      }
                      type="tel"
                      disabled={false}
                      onChange={(e) =>
                        setEditableStakeholderInfo({
                          ...editableStakeholderInfo,
                          phoneNumber: e.target.value,
                        })
                      }
                    />
                    <InputField
                      label="Address (English)"
                      value={
                        editableStakeholderInfo
                          ? editableStakeholderInfo.address.english
                          : stakeholderInfo.address.english
                      }
                      type="text"
                      disabled={false}
                      onChange={(e) =>
                        setEditableStakeholderInfo((prev) => ({
                          ...prev,
                          address: {
                            ...prev.address,
                            english: e.target.value,
                          },
                        }))
                      }
                    />
                    <InputField
                      label="Address (Chinese)"
                      value={
                        editableStakeholderInfo
                          ? editableStakeholderInfo.address.chinese
                          : stakeholderInfo.address.chinese
                      }
                      type="text"
                      disabled={false}
                      onChange={(e) =>
                        setEditableStakeholderInfo((prev) => ({
                          ...prev,
                          address: {
                            ...prev.address,
                            chinese: e.target.value,
                          },
                        }))
                      }
                    />
                    {/* <AdditionalContactComponent
                      info={editableStakeholderInfo}
                      setInfo={setEditableStakeholderInfo}
                    /> */}
                  </div>
                  <div className="flex justify-end mt-5">
                    <Button onClick={handleSaveStakeholder}>Save</Button>
                  </div>
                </DialogContent>
              </Dialog>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <div
                      className="border border-red-500 text-red-500 rounded-full p-1 hover:bg-red-500 hover:text-white cursor-pointer"
                      onClick={() =>
                        setStakeholderInfo({
                          email: "",
                          phoneNumber: "",
                          address: {
                            english: "",
                            chinese: "",
                          },
                          name: {
                            english: "",
                            chinese: "",
                          },
                          additionalContact: [],
                          type: "customer",
                        })
                      }
                    >
                      <LuTrash />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Remove stakeholder</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )}
        {/* <p className="text-sm mt-5 mb-2">Valid Date</p> */}
        {/* <Popover>
          <PopoverTrigger asChild>
            <Button
              id="date"
              variant={"outline"}
              className={cn(
                "w-[300px] justify-start text-left font-normal",
                !validDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {validDate ? (
                format(validDate, "LLL dd, y")
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <Calendar
              initialFocus
              mode="single"
              selected={validDate}
              onSelect={setValidDate}
            />
          </PopoverContent>
        </Popover> */}
        {/* <p className="text-sm mt-5 mb-2">Quotation Number (Reference)</p>
        <QuotationCombobox
          quotationNumber={quotationNumber}
          setQuotationNumber={setQuotationNumber}
        /> */}
        <p className="text-sm mt-5 mb-2">Payment Type *</p>
        <Select
          value={paymentType}
          onValueChange={(value: "balance" | "deposit" | "installment") =>
            setPaymentType(value)
          }
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select a payment type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="balance">Full Payment (Balance)</SelectItem>
            <SelectItem value="deposit">Deposit + Balance</SelectItem>
            <SelectItem value="installment">Installments</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
