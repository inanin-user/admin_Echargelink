import { redirect } from "next/navigation";

export default function Home() {
  redirect("/product");
  return <div></div>;
}
