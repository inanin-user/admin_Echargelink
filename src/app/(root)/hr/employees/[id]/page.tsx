import EmployeeDetail from "@/components/hr/employee/EmployeeDetail";
import { Params } from "next/dist/shared/lib/router/utils/route-matcher";
import React from "react";

const page = ({ params }: { params: Params }) => {
  const { id } = params;

  return <EmployeeDetail id={id} />;
};

export default page;
