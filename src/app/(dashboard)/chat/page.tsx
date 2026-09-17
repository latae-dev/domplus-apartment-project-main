import { redirect } from "next/navigation";

export default function StaffChatPage() {
  redirect("/?inbox=chat");
}
