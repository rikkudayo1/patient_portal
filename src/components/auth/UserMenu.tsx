import Link from "next/link";
import { UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import SignOutButton from "@/components/auth/SignOutButton";

export default async function UserMenu() {
  const user = await getCurrentUser();
  const firstName = user.name.split(" ")[0];

  return (
    <>
      <Link aria-label={`Open ${firstName}’s profile`} className="utility-profile" href="/profile">
        <span className="avatar">{firstName.charAt(0).toUpperCase()}</span>
        <span className="utility-profile-copy"><strong>{firstName}</strong><small>Patient</small></span>
        <UserRound aria-hidden="true" className="utility-profile-icon" size={16} />
      </Link>
      <SignOutButton compact />
    </>
  );
}

export function UserMenuFallback() {
  return <span aria-hidden="true" className="utility-profile utility-profile-loading"><span className="avatar" /></span>;
}
