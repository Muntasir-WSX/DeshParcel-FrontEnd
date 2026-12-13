"use client";

import {
  ArrowLeft,
  Bike,
  ClipboardList,
  CreditCard,
  DollarSign,
  LayoutDashboard,
  Mail,
  Menu,
  Package,
  PlusCircle,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "@/components/logo/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const role = localStorage.getItem("userRole");

    if (!token) {
      router.push("/login");
    } else {
      setAuthorized(true);
      setUserRole(role);
    }
  }, [router]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070b19] text-slate-900 dark:text-white flex items-center justify-center text-xs uppercase tracking-wider">
        Verifying Security & Session...
      </div>
    );
  }
  const adminLinks = [
    { name: "Over all", href: "/dashboard/admin", icon: LayoutDashboard },
    { name: "Manage Parcels", href: "/dashboard/admin/parcels", icon: Package },
    { name: "All Users", href: "/dashboard/admin/users", icon: Users },
    { name: "Approve Riders", href: "/dashboard/admin/riders", icon: Bike },
    {
      name: "Payments & Revenue",
      href: "/dashboard/admin/payments",
      icon: DollarSign,
    },
    { name: "Manage Blogs", href: "/dashboard/admin/blogs", icon: PlusCircle },
    {
      name: "Newsletter Subscribers",
      href: "/dashboard/admin/newsletter",
      icon: Mail,
    },
  ];
  const riderLinks = [
    {
      name: "Rider Dashboard",
      href: "/dashboard/rider",
      icon: LayoutDashboard,
    },
    {
      name: "Assigned Parcels",
      href: "/dashboard/rider/parcels",
      icon: ClipboardList,
    },
    {
      name: "Earnings & Cashout",
      href: "/dashboard/rider/earnings",
      icon: Wallet,
    },
  ];
  const userLinks = [
    { name: "My Parcels", href: "/dashboard/user", icon: Package },
    {
      name: "Payment History",
      href: "/dashboard/user/payments",
      icon: CreditCard,
    },
  ];
  const getCurrentLinks = () => {
    if (userRole === "RIDER") return riderLinks;
    if (userRole === "ADMIN" || userRole === "MODERATOR") return adminLinks;
    return userLinks;
  };

  const getPanelTitle = () => {
    if (userRole === "RIDER") return "Rider Delivery Hub";
    if (userRole === "ADMIN" || userRole === "MODERATOR")
      return "Admin Control Panel";
    return "Customer Portal";
  };

  const currentLinks = getCurrentLinks();
  const panelTitle = getPanelTitle();

  return (
    <div className="flex min-h-screen w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#070b19] dark:text-white">
      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden w-64 flex-col space-y-8 border-r border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0b132b] lg:flex">
        <div className="flex items-center justify-between">
          <Logo />
        </div>

        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600 dark:text-gray-300 px-3 pb-2">
            {panelTitle}
          </p>
          <nav className="flex flex-col space-y-1">
            {currentLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-red-50 text-red-800 dark:bg-red-700/15 dark:text-red-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="mt-auto space-y-2 border-t border-slate-200 pt-5 dark:border-white/10">
          <Link href="/">
            <Button
              variant="outline"
              className="w-full cursor-pointer justify-start gap-2 rounded-lg border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:border-white/15 dark:bg-[#0b132b] dark:text-gray-200 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b132b]/95 md:px-8">
          <div className="flex items-center gap-4">
            {/* Mobile & Tablet Drawer Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#050814] dark:text-white dark:hover:bg-white/10 lg:hidden"
                  aria-label="Open Sidebar Menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="flex w-72 flex-col space-y-8 border-r border-slate-200 bg-white p-5 text-slate-900 dark:border-white/10 dark:bg-[#0b132b] dark:text-white"
              >
                <div className="flex items-center justify-between">
                  <Logo />
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600 dark:text-gray-300 px-3 pb-2">
                    {panelTitle}
                  </p>
                  <nav className="flex flex-col space-y-1">
                    {currentLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = pathname === link.href;
                      return (
                        <Link
                          key={link.name}
                          href={link.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-red-50 text-red-800 dark:bg-red-700/15 dark:text-red-300"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-white"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {link.name}
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                <div className="mt-auto space-y-3 border-t border-slate-200 pt-5 dark:border-white/10">
                  <Link href="/" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="outline"
                      className="w-full cursor-pointer justify-start gap-2 rounded-lg border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:border-white/15 dark:bg-[#0b132b] dark:text-gray-200 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back to Home
                    </Button>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>

            <div>
              <h1 className="font-heading text-base font-semibold tracking-tight text-slate-900 dark:text-white md:text-lg">
                {userRole === "RIDER"
                  ? "Rider"
                  : userRole === "CUSTOMER"
                    ? "Customer"
                    : "Admin"}{" "}
                <span className="text-red-700">Dashboard</span>
              </h1>
              <p className="hidden text-xs text-slate-500 dark:text-gray-300 sm:block">
                {userRole === "RIDER"
                  ? "Manage assigned deliveries, earnings, and status workflows."
                  : userRole === "CUSTOMER"
                    ? "Book new shipments, track parcels, and view payment history."
                    : "Manage parcels, users, and logistics metrics from one centralized hub."}
              </p>
            </div>
          </div>

          {/* Right Header Status Badge */}
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-700/20 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified {userRole || "Customer"}
            </span>
          </div>
        </header>

        {/* Dashboard Dynamic Page Content */}
        <main className="w-full flex-1 overflow-y-auto bg-slate-50 p-5 dark:bg-[#070b19] md:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
