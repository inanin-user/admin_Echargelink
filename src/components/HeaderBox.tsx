"use client";
import React, { useState, useEffect } from "react";

const HeaderBox = ({
  type = "title",
  title,
}: {
  type?: string;
  title: string;
}) => {
  const [user, setUser] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      const response = await fetch("/api/user");
      if (response.ok) {
        const data = await response.json();
        setUser(data.username);
      }
    };
    fetchUser();
  }, []);

  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
        {title}
        {type === "greeting" && (
          <span className="text-pink-700">&nbsp;&nbsp;{user}</span>
        )}
      </h1>
    </div>
  );
};

export default HeaderBox;
