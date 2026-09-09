"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { sidebarLinks } from "@/constant";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import Footer from "./Footer";
import { Skeleton } from "@/components/ui/skeleton";
import { MdKeyboardArrowDown, MdKeyboardArrowRight } from "react-icons/md";
import { ScrollArea } from "./ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { Notification } from "../../types/notification";
import { useNotification } from "@/lib/NotificationContext";
import { BackendUser } from "../../types/accounts";

interface ExpandedGroups {
  [key: string]: boolean;
}

type SidebarLink = {
  imgURL: React.ReactNode;
  route: string;
  label: string;
  isExternal?: boolean;
};

type SidebarGroup = {
  imgURL: React.ReactNode;
  label: string;
  isGroup: boolean;
  children: SidebarItem[];
};

type SidebarItem = SidebarLink | SidebarGroup;

const Sidebar = ({ id }: { id: string }) => {
  const pathname = usePathname();
  const [user, setUser] = useState<BackendUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<ExpandedGroups>({});
  const [companyName, setCompanyName] = useState<string>("");
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);

  const { notificationNumber, setNotificationNumber } = useNotification();
  const [invoiceNumber, setInvoiceNumber] = useState(0);
  const [quotationNumber, setQuotationNumber] = useState(0);

  const fetchNotifications = async () => {
    const response = await fetch(`/api/notifications/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      const data = await response.json();
      const unreadNotifications = data.notifications.filter(
        (notification: Notification) => !notification.read.includes(id)
      );
      setNotificationNumber(unreadNotifications.length);
    }
  };

  const fetchInvoice = async () => {
    const response = await fetch(`/api/invoices/overdue`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (response.ok) {
      const result = await response.json();
      setInvoiceNumber(result.number);
    } else {
      console.error("Failed to fetch overdue invoices");
    }
  };

  const fetchQuotation = async () => {
    const response = await fetch(`/api/quotations/overdue`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (response.ok) {
      const result = await response.json();
      setQuotationNumber(result.number);
    } else {
      console.error("Failed to fetch overdue quotations");
    }
  };

  const fetchCompanyInfo = async () => {
    try {
      const response = await fetch("/api/settings");
      if (response.ok) {
        const data = await response.json();
        setCompanyName(data.companyName || "Alalba");

        if (data.companyImage) {
          setCompanyLogo(
            `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/company/${data.companyImage}`
          );
        }
      }
    } catch (error) {
      console.error("Error fetching company info:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchInvoice();
    fetchQuotation();
    fetchCompanyInfo();
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/user");
        if (response.ok) {
          const data = await response.json();
          setUser(data);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const filterLinks = (links: SidebarItem[]) => {
    return links.reduce<SidebarItem[]>((acc, item) => {
      // Check if the link is restricted (Home is always visible and links to /product)
      const isHome = item.label === "Home";
      const isRestricted =
        !isHome &&
        user?.restriction?.includes((item as SidebarLink).route);

      // Check if the item label is "Manage Accounts"
      const isManageAccounts = item.label === "Manage Accounts";
      const isClient = item.label === "Client";
      const isHRFunction = item.label === "HR Function";

      // Skip HR Function group and its children for exuser
      if (isHRFunction && user?.username === "exuser") {
        return acc;
      }

      // If it's a group, filter its children
      if (isGroup(item) && item.children) {
        // Filter children based on restriction
        const filteredChildren = filterLinks(item.children);

        // Only add the group if it has visible children or is not restricted
        if (filteredChildren.length > 0) {
          // || !isRestricted

          acc.push({
            ...item,
            children: filteredChildren, // include filtered children
          });
        }
      } else {
        // Add the link if it's not restricted and not "Manage Accounts"
        if (
          !isRestricted &&
          (!isManageAccounts || user?.level === 1 || user?.level === 2) &&
          (!isClient || user?.level === 1)
        ) {
          acc.push(item);
        }
      }
      return acc;
    }, []);
  };

  const isGroup = (item: SidebarItem): item is SidebarGroup =>
    "isGroup" in item && item.isGroup === true;

  // Use the filterLinks function to filter your sidebar links
  const filteredLinks = filterLinks(sidebarLinks);

  return (
    <section className="sticky left-0 top-0 flex h-screen w-fit flex-col justify-between border-r pt-8 max-md:hidden sm:p-4 xl:p-6 2xl:w-[355px] border-gray-300 bg-black">
      <nav className="flex flex-col gap-4 flex-grow">
        {companyLogo && (
          <Link
            href="/product"
            className="mb-12 cursor-pointer flex items-center gap-2 justify-center xl:justify-start"
          >
            <Image
              src={companyLogo}
              alt="logo"
              width={37}
              height={37}
              className="size[24px] max-xl:size-14"
            />
            <h1 className="2xl:text-[26px] leading-[32px] text-[22px] font-bold max-xl:hidden text-white">
              {companyName}
            </h1>
          </Link>
        )}
        <ScrollArea className="h-[calc(60vh-30px)] sm:h-[calc(70vh-30px)] xl:h-[calc(80vh-30px)]">
          {loading
            ? Array(5)
                .fill(0)
                .map((_, index) => (
                  <Skeleton
                    key={index}
                    className="2xl:h-[60px] md:h-[50px] w-full rounded-lg mb-1"
                  />
                ))
            : // : (sidebarLinks as SidebarItem[]).map((item) => {
              (filteredLinks as SidebarItem[]).map((item) => {
                if (isGroup(item)) {
                  return (
                    <div key={item.label}>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => toggleGroup(item.label)}
                              className="flex gap-3 items-center py-1 md:p-3 2xl:p-4 rounded-lg justify-center xl:justify-between hover:bg-pink-700/30 text-white w-full"
                            >
                              <div className="flex items-center gap-3">
                                {item.imgURL}
                                <p className="text-[16px] leading-[24px] font-medium max-xl:hidden">
                                  {item.label}
                                </p>
                              </div>
                              {expandedGroups[item.label] ? (
                                <MdKeyboardArrowDown className="xl:ml-2" />
                              ) : (
                                <MdKeyboardArrowRight className="xl:ml-2" />
                              )}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>{item.label}</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      {expandedGroups[item.label] && (
                        <div className=" ml-4">
                          {item.children.map((child) => {
                            if ("route" in child) {
                              return (
                                <TooltipProvider key={child.label}>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Link
                                        href={child.route}
                                        key={child.label}
                                        className={cn(
                                          "flex gap-3 items-center py-1 md:p-3 2xl:p-4 rounded-lg justify-center xl:justify-start hover:bg-pink-700/30 text-white",
                                          {
                                            "bg-pink-700 hover:bg-pink-700 text-white":
                                              pathname === child.route ||
                                              pathname.startsWith(
                                                `${child.route}/`
                                              ),
                                          }
                                        )}
                                      >
                                        {child.imgURL}
                                        <p className="text-[16px] leading-[24px] font-medium max-xl:hidden">
                                          {child.label}
                                        </p>
                                      </Link>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      {child.label}
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              );
                            }
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                const isActive =
                  pathname === item.route ||
                  pathname.startsWith(`${item.route}/`);
                if (item.isExternal) {
                  return (
                    <TooltipProvider key={item.label}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <a
                            href={item.route}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              "flex gap-3 items-center py-1 md:p-3 2xl:p-4 rounded-lg justify-center xl:justify-start hover:bg-pink-700/30 text-white relative"
                            )}
                          >
                            {item.imgURL}
                            <p className="text-[16px] leading-[24px] font-medium max-xl:hidden">
                              {item.label}
                            </p>
                          </a>
                        </TooltipTrigger>
                        <TooltipContent>{item.label}</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  );
                }
                return (
                  <TooltipProvider key={item.label}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          href={item.route}
                          key={item.label}
                          className={cn(
                            "flex gap-3 items-center py-1 md:p-3 2xl:p-4 rounded-lg justify-center xl:justify-start hover:bg-pink-700/30 text-white relative",
                            {
                              "bg-pink-700 hover:bg-pink-700 text-white":
                                isActive,
                            }
                          )}
                        >
                          {item.imgURL}
                          <p
                            className={cn(
                              "text-[16px] leading-[24px] font-medium max-xl:hidden"
                            )}
                          >
                            {item.label}
                          </p>
                          {item.label === "Notifications" &&
                            notificationNumber > 0 && (
                              <div className="absolute left-[60px] top-1 xl:top-3 2xl:top-4 flex items-center justify-center w-4 h-4 xl:w-6 xl:h-6  xl:left-[145px] xl:text-sm bg-red-500 text-white rounded-full text-[10px]">
                                {notificationNumber}
                              </div>
                            )}
                          {item.label === "Quotations" &&
                            quotationNumber > 0 && (
                              <div className="absolute left-[60px] top-1 xl:top-3 2xl:top-4 flex items-center justify-center w-4 h-4 xl:w-6 xl:h-6  xl:left-[130px] xl:text-sm bg-red-500 text-white rounded-full text-[10px]">
                                {quotationNumber}
                              </div>
                            )}
                          {item.label === "Invoices" && invoiceNumber > 0 && (
                            <div className="absolute left-[60px] top-1 xl:top-3 2xl:top-4 flex items-center justify-center w-4 h-4 xl:w-6 xl:h-6  xl:left-[110px] xl:text-sm bg-red-500 text-white rounded-full text-[10px]">
                              {invoiceNumber}
                            </div>
                          )}
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent>{item.label}</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                );
              })}
        </ScrollArea>
      </nav>
      {loading ? (
        <div className="mt-auto">
          <Skeleton className="h-8 w-full" />
        </div>
      ) : (
        <Footer type="desktop" />
      )}
    </section>
  );
};

export default Sidebar;
