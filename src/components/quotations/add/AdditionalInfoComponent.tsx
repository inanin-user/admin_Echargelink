import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import React from "react";

const AdditionalInfoComponent = ({
  notes,
  setNotes,
  terms,
  setTerms,
  appendix,
  setAppendix,
}: {
  notes: string;
  setNotes: React.Dispatch<React.SetStateAction<string>>;
  terms: string;
  setTerms: React.Dispatch<React.SetStateAction<string>>;
  appendix: string;
  setAppendix: React.Dispatch<React.SetStateAction<string>>;
}) => {
  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-6 px-8 font-medium text-lg">Additional Info</h3>
      <hr />
      <div className="px-8 py-6">
        <p className="text-sm">Notes</p>
        <Input
          className="mt-2"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder='Write a personalized note to display to customers, e.g. "Thank you for considering our products."'
        />
        <p className="text-sm mt-4">Terms</p>
        <Input
          className="mt-2"
          value={terms}
          onChange={(e) => setTerms(e.target.value)}
          placeholder='Specify your payment deadline requirements, e.g. "21-day payment window."'
        />
        <p className="text-sm mt-4">Appendix</p>
        <Textarea
          className="mt-2"
          value={appendix}
          onChange={(e) => setAppendix(e.target.value)}
          placeholder="Add standard appendix items (e.g., warranty terms, delivery conditions)"
        />
      </div>
    </div>
  );
};

export default AdditionalInfoComponent;
