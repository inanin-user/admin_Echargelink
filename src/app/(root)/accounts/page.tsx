import AccountsComponent from "@/components/accounts/AccountsComponent";
import React from "react";
import { getSession } from "@/lib/session";
import BackendUser from "../../../models/BackendUser";
import { IronSession } from "iron-session";
import { SessionData } from "../../../../types/session";
import { redirect } from "next/navigation";

const page = async () => {
  const session = await getSession() as IronSession<SessionData>;;
  const currentUser = await BackendUser.findById(session.user ? session.user.id : "");

  if (currentUser.level > 2 || !currentUser) {
    redirect('/')
  }
  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <AccountsComponent currentUser={currentUser} />
    </div>
  );
};

export default page;
