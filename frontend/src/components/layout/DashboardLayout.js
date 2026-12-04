
"use client";

import { useState } from "react";

import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#28212D]">

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-[250px]">

        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto min-h-[calc(100vh-150px)] w-full max-w-[1700px] p-2 sm:p-2 lg:p-2 bg-[radial-gradient(ellipse_at_top_left,_#F0EDFF_0%,_#F6F7FC_42%,_#F1F6F8_100%)]">
          {children}
        </main>

        <Footer />

      </div>
    </div>
  );
}
