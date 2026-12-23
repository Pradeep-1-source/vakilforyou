import { redirect } from "next/navigation";

export default function RedirectJuniorAdvocateRegister() {
  redirect("/login?mode=create&type=junior_advocate");
}
