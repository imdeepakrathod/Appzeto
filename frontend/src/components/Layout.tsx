import { NavLink, Outlet } from "react-router-dom";
import { LifeBuoy, Plus } from "lucide-react";
import { ToastStack } from "./ToastStack";

export function Layout() {
  return (
    <div className="min-h-screen bg-[#eef3ee] text-ink">
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2 text-lg font-semibold">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-accent text-white">
              <LifeBuoy className="h-5 w-5" />
            </span>
            Helpdesk
          </NavLink>
          <nav className="flex items-center gap-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `focus-ring rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-[#dfe8e2] text-ink" : "text-slate-600 hover:bg-white"
                }`
              }
            >
              Tickets
            </NavLink>
            <NavLink
              to="/tickets/new"
              className="focus-ring inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              New
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
      <ToastStack />
    </div>
  );
}
