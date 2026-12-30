import SettingsComponent from "@/components/settings/SettingsComponent";
import { getSession } from "@/lib/session";
import { IronSession } from "iron-session";
import React from "react";
import { SessionData } from "../../../../types/session";
import BackendUser from "@/models/BackendUser";

const page = async () => {
  const session = (await getSession()) as IronSession<SessionData>;
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );
  
  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <SettingsComponent currentUser={currentUser} />
    </div>
  );
};

export default page;
