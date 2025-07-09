import EditEmployeeComponent from "@/components/hr/editEmployee/EditEmployeeComponent";
import { Params } from "next/dist/shared/lib/router/utils/route-matcher";
import React from "react";

const page = async ({ params }: { params: Params }) => {
  const { id } = params;
  return <EditEmployeeComponent id={id} />;
};

export default page;
