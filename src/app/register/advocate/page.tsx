import { redirect } from "next/navigation";

export default function RedirectAdvocateRegister() {
  redirect("/login?mode=create&type=advocate");
}
