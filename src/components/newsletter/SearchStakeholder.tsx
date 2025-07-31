"use client";
import { useState } from "react";
import StakeholderCombobox from "@/components/newsletter/StakeholderCombobox";
import { Stakeholder } from "../../../types/stakeholders";

const SearchStakeholder = ({
  setRecipients,
}: {
  setRecipients: React.Dispatch<React.SetStateAction<string[]>>;
}) => {
  const [stakeholderInfo, setStakeholderInfo] = useState<Stakeholder>({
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

  const handleAddRecipient = () => {
    if (stakeholderInfo.email) {
      setRecipients((prev) => [...prev, stakeholderInfo.email]);

      // Clear selection
      setStakeholderInfo({
        email: "",
        name: { english: "", chinese: "" },
        phoneNumber: "",
        address: { english: "", chinese: "" },
        additionalContact: [],
        type: "customer",
      });
    }
  };

  return (
    <div className="flex mt-4 gap-2 items-center">
      <div className="flex-1">
        <StakeholderCombobox
          setRecipients={setRecipients}
          selectedType={null} // Allow any stakeholder type
        />
      </div>
    </div>
  );
};

export default SearchStakeholder;
