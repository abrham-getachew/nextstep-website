"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Public header and footer, hidden inside the admin dashboard. */
export function SiteChrome({ header, footer, children }: { header: ReactNode; footer: ReactNode; children: ReactNode }) {
  const admin = usePathname()?.startsWith("/admin");
  return (
    <>
      {!admin && header}
      <main id="main">{children}</main>
      {!admin && footer}
    </>
  );
}
