"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { IoCartOutline } from "react-icons/io5";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { Notification } from "../../../types/notification";
import { useNotification } from "@/lib/NotificationContext";

const NotificationComponent = ({ id }: { id: string }) => {
    const { notificationNumber, setNotificationNumber } = useNotification();
    const [notifications, setNotifications] = useState([]);
    const router = useRouter();
  
    const fetchNotifications = async () => {
      const response = await fetch(`/api/notifications/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications);
      }
    };
  
    useEffect(() => {
      fetchNotifications();
    }, []);
  
    return (
      <div>
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Notifications <span className="text-gray-500 ml-1">{notificationNumber}</span>
        </h1>
        <div className="mt-8">
          {notifications.map((notification: Notification) => {
            const formattedDate = format(
              notification.createdAt,
              "MMM dd, yyyy, h:mm a"
            );
            return (
              <Button
                variant="outline"
                className="p-10 w-full mb-3 flex justify-start relative"
                onClick={async () => {
                  const response = await fetch(`/api/notifications/${id}`, {
                    method: "PATCH",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      notificationId: notification._id,
                    }),
                  });
  
                  if (response.ok) {
                    // Update the notification count
                    setNotificationNumber((prev) => prev - 1); // Decrease the count
                    router.push(`${notification.url}`);
                  }
                }}
              >
                {!notification.read.includes(id) && <div className="absolute bg-[#BE185D] h-2 w-2 rounded-full left-5" />}
                {notification.type === "Order" && (
                  <IoCartOutline className="text-5xl mr-5" />
                )}
                <div className="flex flex-col text-left">
                  <h3
                    className={`${
                      !notification.read.includes(id) ? "font-semibold" : "font-normal"
                    }`}
                  >
                    {notification.title}
                  </h3>
                  <p className="font-normal">{notification.description}</p>
                  <p className="text-xs text-gray-400 font-normal mt-1">
                    {formattedDate}
                  </p>
                </div>
              </Button>
            );
          })}
        </div>
      </div>
    );
  };
  
  export default NotificationComponent;