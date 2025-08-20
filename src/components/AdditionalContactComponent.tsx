import React from "react";
import { Customer } from "../../types/customers";
import { Supplier } from "../../types/suppliers";
import { Button } from "./ui/button";
import { IoTrashOutline } from "react-icons/io5";
import { InputField } from "./customers/AddCustomerDialog";
import { IoMdAdd } from "react-icons/io";
import { Stakeholder } from "../../types/stakeholders";
import { User } from "../../types/frontendUsers";

const AdditionalContactComponent = ({
  info,
  setInfo,
}: {
  info: Stakeholder;
  setInfo: React.Dispatch<React.SetStateAction<Stakeholder>>;
}) => {
  return (
    <>
      {info.additionalContact?.map((contact, index) => {
        return (
          <div className="mt-5">
            <div className="flex justify-between items-center">
              <p className="font-medium">Additional Contact {index + 1}</p>
              <Button
                variant="ghost"
                className="text-red-500 hover:text-red-500 hover:bg-red-100"
                onClick={() =>
                  setInfo((prev) => ({
                    ...prev,
                    additionalContact: prev.additionalContact.filter(
                      (_, i) => i !== index
                    ),
                  }))
                }
              >
                <IoTrashOutline />
              </Button>
            </div>
            <InputField
              label="Name"
              value={contact.name}
              disabled={false}
              type="text"
              onChange={(e) =>
                setInfo((prev) => ({
                  ...prev,
                  additionalContact: prev.additionalContact.map((c, i) =>
                    i === index ? { ...c, name: e.target.value } : c
                  ),
                }))
              }
            />
            <InputField
              label="Phone Number"
              value={contact.phoneNumber}
              disabled={false}
              type="text"
              onChange={(e) =>
                setInfo((prev) => ({
                  ...prev,
                  additionalContact: prev.additionalContact.map((c, i) =>
                    i === index ? { ...c, phoneNumber: e.target.value } : c
                  ),
                }))
              }
            />
          </div>
        );
      })}
      {(!info.additionalContact || info.additionalContact.length < 2) && (
        <Button
          variant="ghost"
          className="px-2 mt-2 gap-1"
          onClick={() =>
            setInfo((prev) => ({
              ...prev,
              additionalContact: [
                ...(prev.additionalContact || []),
                { name: "", phoneNumber: "" },
              ],
            }))
          }
        >
          <IoMdAdd />
          Add additional contact
        </Button>
      )}
    </>
  );
};

export default AdditionalContactComponent;
