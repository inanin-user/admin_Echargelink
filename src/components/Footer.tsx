"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { BsBoxArrowRight } from "react-icons/bs";

// Define an interface for the user object
interface User {
  username: string;
  // Add other user properties as needed
}

const Footer = ({ type = "desktop" }: { type?: "desktop" | "mobile" }) => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const response = await fetch('/api/user');
      if (response.ok) {
        const data: User = await response.json();
        setUser(data);
      }
    };
    fetchUser();
  }, []);

  const handleLogOut = async () => {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        router.push("/login");
      } else {
        console.error("Logout failed");
      }
    } catch (error) {
      console.error("An error occurred during logout:", error);
    }
  };

  return (
    <footer className="flex items-center justify-between gap-2">
      {type === "desktop" && <p className="text-xl font-bold text-gray-400">{user?.username}</p>}
      {type === "mobile" && <h1 className="text-14 truncate text-gray-400 font-semibold">{user?.username}</h1>}
      <div className="text-2xl cursor-pointer text-gray-400" onClick={handleLogOut}>
        <BsBoxArrowRight />
      </div>
    </footer>
  );
};

export default Footer;