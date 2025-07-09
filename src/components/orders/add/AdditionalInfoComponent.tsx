import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import React from "react";

const AdditionalInfoComponent = ({
  appendix,
  setAppendix,
}: {
  appendix: string;
  setAppendix: React.Dispatch<React.SetStateAction<string>>;
}) => {
  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-6 px-8 font-medium text-lg">Additional Info</h3>
      <hr />
      <div className="px-8 py-6">
        <p className="text-sm">Appendix</p>
        <Textarea
          className="mt-3"
          value={appendix}
          onChange={(e) => setAppendix(e.target.value)}
          placeholder="Add standard appendix items (e.g., warranty terms, delivery conditions)"
        />
      </div>
    </div>
  );
};

export default AdditionalInfoComponent;
