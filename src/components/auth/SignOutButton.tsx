import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/(auth)/actions";

export default function SignOutButton({ compact = false }: { compact?: boolean }) {
  return (
    <form action={signOutAction}>
      <button
        aria-label={compact ? "Sign out" : undefined}
        className={compact ? "icon-button" : "sign-out-button"}
        title="Sign out"
        type="submit"
      >
        <LogOut aria-hidden="true" size={compact ? 18 : 17} />
        {!compact && "Sign out"}
      </button>
    </form>
  );
}
