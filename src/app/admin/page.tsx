import type { Metadata } from "next";
import { isAdminConfigured, isAdminSessionActive } from "@/lib/admin-auth";
import AdminGalleryClient from "@/components/AdminGalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Galeri — Snap With Friends",
  robots: { index: false, follow: false },
};

export default async function AdminGalleryPage() {
  const configured = isAdminConfigured();
  const authenticated = configured ? await isAdminSessionActive() : false;

  return (
    <AdminGalleryClient
      initialAuthenticated={authenticated}
      adminConfigured={configured}
    />
  );
}
