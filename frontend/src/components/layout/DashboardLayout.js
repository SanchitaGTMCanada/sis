
"use client";

import { useState } from "react";

import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F5F9] text-[#28212F]">

      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Application */}
      <div className="min-h-screen lg:pl-[250px]">

        {/* Header */}
        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* Page Content */}
        <main
          className="
            mx-auto min-h-[calc(100vh-150px)] w-full
            max-w-[1700px] p-2
            bg-[radial-gradient(ellipse_at_top_left,_#F0EAF6_0%,_#F8F6FA_45%,_#FFF9ED_100%)]
          "
        >
          {children}
        </main>

        {/* Footer */}
        <Footer />

      </div>
    </div>
  );
}
