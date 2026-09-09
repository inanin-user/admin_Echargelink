"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import useAccount from '@/lib/useAccount'
import { BsPerson } from "react-icons/bs";
import { BiLockAlt } from "react-icons/bi";
import { Loader2 } from "lucide-react";
import Image from "next/image";

export default function LoginComponent() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { mutate } = useAccount(); // user

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Logged in successfully", data);
        mutate(); // Update the user data across the app
        router.replace("/product");
      } else {
        const errorData = await response.json();
        setError(errorData.message);
      }
    } catch (error) {
      console.error("An error occurred:", error);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen">
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 lg:px-8 bg-gray-200 overflow-y-auto">
        <Image
          src="/images/e-logo.png"
          alt="eChargeLink logo"
          width={200}
          height={200}
          className="mb-8 h-auto w-[min(200px,70vw)] object-contain"
          priority
        />
        <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
          <div className="text-center mb-8">
            <h1 className="font-medium text-3xl">Hi there, ....</h1>
            <p className="font-medium text-gray-400 mt-3">
              Get Started with your Online Shop
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && <p className="text-red-500">{error}</p>}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium leading-6 text-gray-700"
              >
                Login ID
              </label>
              <div className="mt-2 relative">
                <BsPerson className="absolute left-3 top-1/2 transform -translate-y-1/2 text-2xl text-[#ABB8C4]" />
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium leading-6 text-gray-700"
              >
                Password
              </label>
              <div className="mt-2 relative">
                <BiLockAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-2xl text-[#ABB8C4]" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full justify-center rounded-md bg-pink-700 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-pink-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="hidden lg:flex flex-1">
        <Image
          src="/images/vertical-shot-young-woman-cozy-home-working-laptop-using-smartphone-drinking-coffee-sit.jpg"
          alt="Description"
          className="object-cover w-full h-full"
          width={2000}
          height={2000}
        />
      </div>
    </div>
  );
}
