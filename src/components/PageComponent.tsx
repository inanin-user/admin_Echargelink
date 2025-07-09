import React from "react";

const PageComponent = ({
  children,
  title,
  button,
}: {
  children: React.ReactNode;
  title: string;
  button?: React.ReactNode;
}) => {
  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <p className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          {title}
        </p>
        {button}
      </div>
      {children}
    </div>
  );
};

export default PageComponent;
