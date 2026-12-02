"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

/** Shows a success toast once after a redirect (e.g. "?created=..."), then removes the query from the address bar. */
export function FlashToast({ message }: { message?: string }) {
  const router = useRouter();
  const path = usePathname();
  const shown = useRef(false);
  useEffect(() => {
    if (!message || shown.current) return;
    shown.current = true;
    toast.success(message);
    router.replace(path, { scroll: false });
  }, [message, path, router]);
  return null;
}
