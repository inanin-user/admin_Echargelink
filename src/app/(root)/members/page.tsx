import CustomersComponent from "@/components/customers/CustomersComponent";
import { getSession } from "@/lib/session";
import { IronSession } from "iron-session";
import React from "react";
import { SessionData } from "../../../../types/session";
import BackendUser from "@/models/BackendUser";
import MembersComponent from "@/components/members/MembersComponent";

const page = async () => {
  const session = (await getSession()) as IronSession<SessionData>;
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );
  return <MembersComponent currentUser={currentUser}/>;
};

export default page;
