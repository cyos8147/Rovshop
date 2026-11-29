import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/AdminNav";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login?callbackUrl=/admin");
  }
  // Shown as a red count on the menu so waiting slips are never missed.
  const pendingPayments = await prisma.payment.count({ where: { status: "PENDING" } });

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 lg:py-8">
      <div className="grid gap-4 lg:grid-cols-[240px_1fr] lg:gap-6">
        <AdminNav pendingPayments={pendingPayments} />
        <div className="min-w-0 pt-2 lg:pt-0">{children}</div>
      </div>
    </div>
  );
}
