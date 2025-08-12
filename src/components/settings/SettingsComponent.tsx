import React from "react";
import { BackendUser } from "../../../types/accounts";
import { ChangePassword } from "./ChangePasswordModal";
import { MembershipPointToggle } from "./MembershipPointToggle";
import CompanyAddressComponent from "./CompanyAddressComponent";
import CompanyInfoComponent from "../customize/company/CompanyInfoComponent";

const SettingsComponent = ({ currentUser }: { currentUser: BackendUser }) => {
  return (
    <div>
      <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
        Settings
      </h1>
      <div className="flex flex-col gap-5 mt-5">
        <div>
          <h1 className="text-lg">Password</h1>
          <ChangePassword id={currentUser._id} />
        </div>
        <div>
          <h1 className="text-lg">Membership Point</h1>
          <div className="border rounded-xl p-5 mt-3 flex gap-3 items-center bg-white">
            <div className="flex items-center space-x-3">
              <span className="text-sm">Enable membership point system:</span>
              <MembershipPointToggle />
            </div>
          </div>
        </div>
        {/* <div>
          <h1 className="text-lg">Company Address</h1>
          <CompanyAddressComponent username={currentUser.username} />
        </div> */}
      </div>
    </div>
  );
};

export default SettingsComponent;
