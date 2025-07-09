import { Dispatch, SetStateAction, useState } from "react";
import { BsFillTrash3Fill, BsFillPencilFill, BsCheckLg } from "react-icons/bs";
import { CompanyAddress } from "../../../types/companyAddress";
import EditAddressModal from "./EditAddressModal";
import { Button } from "../ui/button";
import { useToast } from "@/hooks/use-toast";

const OtherAddress = ({
  companyAddresses,
  selectedAddress,
  setSelectedAddress,
  fetchCompanyAddress,
  username,
}: {
  companyAddresses: CompanyAddress[];
  selectedAddress: string;
  setSelectedAddress: Dispatch<SetStateAction<string>>;
  fetchCompanyAddress: () => void;
  username: string;
}) => {
  const [editingAddress, setEditingAddress] = useState<CompanyAddress | null>(
    null
  );

  const { toast } = useToast();

  return (
    <>
      {companyAddresses.map((address, index) => {
        const handleSetAsDefault = async () => {
          try {
            const response = await fetch(
              `/api/hr/company-address/${username}/default`,
              {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, id: address._id }),
              }
            );
            if (response.ok) {
              fetchCompanyAddress();
            }
          } catch (error) {}
        };

        const handleDeleteAddress = async () => {
          if (confirm(`Are you sure you want to delete ${address.title}?`)) {
            try {
              const response = await fetch(
                `/api/hr/company-address/${username}`,
                {
                  method: "DELETE",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({ id: address._id }),
                }
              );
              if (response.ok) {
                toast({
                  title: "Address deleted",
                  description: "The address has been deleted successfully.",
                });
                fetchCompanyAddress();
              } else {
                const errorData = await response.json();

                toast({
                  title: "Error deleting address",
                  description: `An error occurred while deleting the address: ${errorData.message}`,
                  variant: "destructive",
                });
              }
            } catch (error) {
              console.log(error);
            }
          }
        };

        return (
          <div
            key={address._id || index}
            className={`${
              selectedAddress === address._id
                ? "border-2 border-pink-700"
                : "border border-gray-300"
            } rounded-md p-4 mt-4 cursor-pointer bg-white`}
            onClick={() => {
              if (selectedAddress === address._id) {
                setSelectedAddress("");
              } else {
                setSelectedAddress(address._id);
              }
            }}
          >
            <div className="flex justify-between">
              <div className="flex items-start">
                <div className="w-6 mr-3">
                  {address.default && (
                    <BsCheckLg className="text-2xl text-pink-700" />
                  )}
                </div>
                <div className="flex-grow">
                  <div className="flex items-center gap-3">
                    <h2 className="font-semibold text-lg">
                      {address.title || `Address ${index + 2}`}
                    </h2>
                    {address.default && (
                      <p className="bg-black px-2 rounded-lg bg-opacity-25 text-white text-sm font-semibold leading-relaxed">
                        Default
                      </p>
                    )}
                  </div>
                  <p className="mt-3 text-gray-700 whitespace-pre-wrap">
                    {address.address}
                  </p>
                  {!address.default && address._id === selectedAddress && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSetAsDefault();
                      }}
                      className="mt-4"
                    >
                      Set As Default
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex flex-col justify-center ml-4">
                <div
                  className="p-1 rounded-full cursor-pointer hover:text-white-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingAddress(address);
                  }}
                >
                  <BsFillPencilFill className="text-xl text-gray-400 hover:text-pink-700" />
                </div>
                <div
                  className="text-gray-400 hover:text-pink-700 p-1 mt-2 rounded-full cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteAddress();
                  }}
                >
                  <BsFillTrash3Fill className="text-xl" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {editingAddress && (
        <EditAddressModal
          isOpen={!!editingAddress}
          setIsOpen={() => setEditingAddress(null)}
          title={editingAddress.title}
          address={editingAddress.address}
          id={editingAddress._id}
          username={editingAddress.username}
          fetchCompanyAddress={fetchCompanyAddress}
        />
      )}
    </>
  );
};

export default OtherAddress;
