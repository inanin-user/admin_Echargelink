"use client";
import React, { useEffect, useState } from "react";
import { CompanyAddress } from "../../../types/companyAddress";
import { useToast } from "@/hooks/use-toast";
import OtherAddress from "./OtherAddress";
import { BsPlusLg } from "react-icons/bs";
import AddAddressModal from "./AddAddressModal";

const CompanyAddressComponent = ({ username }: { username: string }) => {
  const [companyAddresses, setCompanyAddresses] = useState<CompanyAddress[]>(
    []
  );

  const [selectedAddress, setSelectedAddress] = useState("");
  const [addCompanyIsOpen, setAddCompanyIsOpen] = useState(false);

  const { toast } = useToast();

  console.log(companyAddresses)

  useEffect(()=> {
    fetchCompanyAddress()
  }, [])

  const fetchCompanyAddress = async () => {
    if (username) {
      try {
        const response = await fetch(`/api/hr/company-address/${username}`);
        const data = await response.json();
        if (response.ok) {
          setCompanyAddresses(data);
        } else {
          console.error("Failed to fetch company addresses:", data.error);
          toast({
            title: "Error",
            description: "Failed to fetch company addresses",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error fetching company addresses:", error);
        toast({
          title: "Error",
          description: "Failed to fetch company addresses",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div>
      <div>
        {companyAddresses.length > 0 && (
          <OtherAddress
            companyAddresses={companyAddresses}
            selectedAddress={selectedAddress}
            setSelectedAddress={setSelectedAddress}
            fetchCompanyAddress={fetchCompanyAddress}
            username={username}
          />
        )}
        <button
          onClick={() => setAddCompanyIsOpen(true)}
          className="flex gap-2  py-2 font-semibold rounded-lg px-3 mt-2 hover:text-pink-600"
        >
          <BsPlusLg className="mt-1" />
          Add Company Address
        </button>
      </div>
      <AddAddressModal
        isOpen={addCompanyIsOpen}
        setIsOpen={setAddCompanyIsOpen}
        username={username}
        fetchCompanyAddress={fetchCompanyAddress}
      />
    </div>
  );
};

export default CompanyAddressComponent;
