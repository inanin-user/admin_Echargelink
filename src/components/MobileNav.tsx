"use client";
import React, { useState, useEffect } from "react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { GiHamburgerMenu } from "react-icons/gi";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { sidebarLinks } from "../constant";
import { usePathname } from "next/navigation";
import Footer from "./Footer";
import { MdKeyboardArrowDown, MdKeyboardArrowRight } from "react-icons/md";

// Define types for sidebar items
type SidebarLink = {
  imgURL: React.ReactNode;
  route: string;
  label: string;
};

type SidebarGroup = {
  imgURL: React.ReactNode;
  label: string;
  isGroup: true;
  children: SidebarLink[];
};

type SidebarItem = SidebarLink | SidebarGroup;

// Define type for expanded groups
interface ExpandedGroups {
  [key: string]: boolean;
}

const MobileNav = () => {
  const pathname = usePathname();
  const [expandedGroups, setExpandedGroups] = useState<ExpandedGroups>({});
  const [companyName, setCompanyName] = useState<string>("");
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);

  useEffect(() => {
    const fetchCompanyInfo = async () => {
      try {
        const response = await fetch("/api/settings");
        if (response.ok) {
          const data = await response.json();
          setCompanyName(data.companyName);

          if (data.companyImage) {
            setCompanyLogo(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/company/${data.companyImage}`);
          }
        }
      } catch (error) {
        console.error("Error fetching company info:", error);
      }
    };

    fetchCompanyInfo();
  }, []);

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const isGroup = (item: SidebarItem): item is SidebarGroup =>
    "isGroup" in item && item.isGroup === true;

  return (
    <section className="w-full max-w-[264px]">
      <Sheet>
        <SheetTrigger>
          <GiHamburgerMenu className="text-[30px] cursor-pointer" />
        </SheetTrigger>
        <SheetContent side="left" className="border-none flex flex-col h-full">
          <div className="flex flex-col h-full">
            {companyLogo && (
              <Link
                href="/"
                className="mb-4 cursor-pointer flex items-center gap-1 px-4"
              >
                <Image src={companyLogo} alt="logo" width={37} height={37} />
                <h1 className="text-[26px] leading-[32px] font-bold text-black">
                  {companyName}
                </h1>
              </Link>
            )}
            <div className="flex-1 overflow-y-auto">
              <nav className="flex flex-col gap-6 text-black">
                {(sidebarLinks as SidebarItem[]).map((item) => {
                  if (isGroup(item)) {
                    return (
                      <div key={item.label}>
                        <button
                          onClick={() => toggleGroup(item.label)}
                          className="flex gap-3 items-center p-4 rounded-lg max-w-60 w-full"
                        >
                          {item.imgURL}
                          <p className="text-16 font-medium">{item.label}</p>
                          {expandedGroups[item.label] ? (
                            <MdKeyboardArrowDown className="ml-auto" />
                          ) : (
                            <MdKeyboardArrowRight className="ml-auto" />
                          )}
                        </button>
                        {expandedGroups[item.label] && (
                          <div className="ml-4">
                            {item.children.map((child) => (
                              <SheetClose asChild key={child.label}>
                                <Link
                                  href={child.route}
                                  className={cn(
                                    "flex gap-3 items-center p-4 rounded-lg max-w-60 w-full",
                                    {
                                      "bg-pink-700 text-white":
                                        pathname === child.route ||
                                        pathname.startsWith(`${child.route}/`),
                                    }
                                  )}
                                >
                                  {child.imgURL}
                                  <p className="text-16 font-medium">
                                    {child.label}
                                  </p>
                                </Link>
                              </SheetClose>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                  const isActive =
                    pathname === item.route ||
                    pathname.startsWith(`${item.route}/`);
                  return (
                    <SheetClose asChild key={item.route}>
                      <Link
                        href={item.route}
                        className={cn(
                          "flex gap-3 items-center p-4 rounded-lg max-w-60 w-full",
                          {
                            "bg-pink-700 text-white": isActive,
                          }
                        )}
                      >
                        {item.imgURL}
                        <p className="text-16 font-medium">{item.label}</p>
                      </Link>
                    </SheetClose>
                  );
                })}
              </nav>
            </div>
            <div className="mt-auto pt-4 border-t">
              <Footer type="mobile" />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
};

export default MobileNav;