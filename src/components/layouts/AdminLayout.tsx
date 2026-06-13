import React, { type ReactNode } from "react";
import Sidebar from "../Sidebar";
import Header from "../Header";

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout = ({
  children,
}: AdminLayoutProps): React.JSX.Element => {
  return (
    <div className="flex h-screen bg-[#0B0F19] text-gray-100 font-sans antialiased">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-8 bg-[#0B0F19]">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;