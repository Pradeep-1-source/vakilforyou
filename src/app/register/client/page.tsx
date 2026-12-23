import { redirect } from "next/navigation";

export default function RedirectClientRegister() {
  redirect("/login?mode=create&type=client");
}
