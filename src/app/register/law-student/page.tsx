import { redirect } from "next/navigation";

export default function RedirectLawStudentRegister() {
  redirect("/login?mode=create&type=law_student");
}
