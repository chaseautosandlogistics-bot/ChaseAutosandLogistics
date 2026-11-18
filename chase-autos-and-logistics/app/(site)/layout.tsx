import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { getHeaderData, getSettingsSafe } from "@/lib/queries";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ user, cartCount, wishlistCount }, settings] = await Promise.all([
    getHeaderData(),
    getSettingsSafe(),
  ]);

  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader
          user={user}
          cartCount={cartCount}
          wishlistCount={wishlistCount}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} />
      </div>
    </ToastProvider>
  );
}
