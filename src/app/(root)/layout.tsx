import MobileNav from "@/components/MobileNav";
import Sidebar from "@/components/Sidebar";
import { Toaster } from "@/components/ui/toaster";
import { connectMongoDB } from "@/lib/mongodb";
import { getSession } from "@/lib/session";
import BackendUser from "@/models/BackendUser";
import { IronSession } from "iron-session";
import { headers, cookies } from "next/headers";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ReactNode } from "react";
import { SessionData } from "../../../types/session";
import { NotificationProvider } from "@/lib/NotificationContext";
import Settings from "../../models/settings";

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const session = (await getSession()) as IronSession<SessionData>;

  if (!session.user) {
    // Handle the case where there's no user in the session
    redirect("/login"); // or handle this case as appropriate for your app
  }

  const headersList = headers();

  const pathname = headersList.get("x-pathname") || "";

  await connectMongoDB();
  const account = await BackendUser.findById(session.user.id);

  const settings = await Settings.findOne({});

  if (account?.restriction && account.restriction.includes(pathname)) {
    redirect("/product");
  }

  console.log("Current pathname:", pathname);

  return (
    <main className="flex h-screen w-full overflow-hidden bg-gray-100">
      <NotificationProvider>
        <Sidebar id={session.user.id} />
        <div className="flex flex-col flex-grow overflow-hidden">
          <div className="flex h-16 items-center justify-between p-5 sm:p-8 md:hidden shadow-[8px_10px_16px_0_rgba(117,134,148,0.05)] bg-black text-white">
            {settings.companyImage && (
              <Image
                src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/company/${settings.companyImage}`}
                alt="menu"
                width={30}
                height={30}
              />
            )}
            <div>
              <MobileNav />
            </div>
          </div>
          <div className="flex-grow overflow-auto">{children}</div>
          <Toaster />
        </div>
      </NotificationProvider>
    </main>
  );
}
