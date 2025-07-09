import React from "react";

const SectionComponent = ({ children }: { children: React.ReactNode }) => {
  return (
    <section className="bg-gray-25 p-4 md:p-8 xl:py-12">{children}</section>
  );
};

export default SectionComponent;
