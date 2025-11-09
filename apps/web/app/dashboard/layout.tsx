import Link from "next/link";
import Image from "next/image";
import { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r shadow-sm flex flex-col">
        <div className="flex items-center justify-center h-16 border-b">
          <h1 className="font-bold text-xl text-indigo-600">Flowbit AI</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link
            href="/dashboard"
            className="block px-4 py-2 rounded-md text-sm hover:bg-indigo-50 hover:text-indigo-600 font-medium"
          >
            Dashboard
          </Link>
          <Link
            href="#"
            className="block px-4 py-2 rounded-md text-sm hover:bg-indigo-50 hover:text-indigo-600"
          >
            Invoice
          </Link>
          <Link
            href="#"
            className="block px-4 py-2 rounded-md text-sm hover:bg-indigo-50 hover:text-indigo-600"
          >
            Other Files
          </Link>
          <Link
            href="#"
            className="block px-4 py-2 rounded-md text-sm hover:bg-indigo-50 hover:text-indigo-600"
          >
            Departments
          </Link>
          <Link
            href="#"
            className="block px-4 py-2 rounded-md text-sm hover:bg-indigo-50 hover:text-indigo-600"
          >
            Users
          </Link>
          <Link
            href="#"
            className="block px-4 py-2 rounded-md text-sm hover:bg-indigo-50 hover:text-indigo-600"
          >
            Settings
          </Link>
          <Link
            href="/chat"
            className="block px-4 py-2 rounded-md text-sm hover:bg-indigo-50 hover:text-indigo-600 font-medium"
        >
            Chat with Data
          </Link>

        </nav>

        <div className="border-t p-4 text-center text-xs text-gray-400">
          © 2025 Flowbit AI
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 shadow-sm">
          <h2 className="text-lg font-semibold">Dashboard</h2>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="font-medium text-sm">Amrit Jadhav</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
            <Image
              src="https://avatars.githubusercontent.com/u/9919?s=200&v=4"
              alt="User"
              width={36}
              height={36}
              className="rounded-full"
            />
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </main>
    </div>
  );
}
