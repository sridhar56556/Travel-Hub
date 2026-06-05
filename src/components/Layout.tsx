import React, { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  Plane,
  Compass,
  User,
  CreditCard,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  const navLinks = [
    { name: "Search", path: "/", icon: Compass },
    ...(user
      ? [{ name: "Dashboard", path: "/dashboard", icon: LayoutDashboard }]
      : []),
  ];

  const handleLogout = async () => {
    await logout();
    setShowDropdown(false);
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-blue-600 outline outline-offset-2 outline-transparent group-hover:outline-blue-200 transition-all flex items-center justify-center text-white shadow-md shadow-blue-600/20">
                <Plane className="w-6 h-6" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900 leading-none">
                OmniTravel
              </span>
            </Link>

            <div className="flex items-center gap-8">
              <div className="hidden md:flex space-x-1">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={cn(
                        "relative flex items-center gap-2 px-4 py-2 font-medium text-sm rounded-full transition-colors",
                        isActive
                          ? "text-blue-700"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                      )}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="nav-pill"
                          className="absolute inset-0 bg-blue-50/80 rounded-full"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                          }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-2">
                        <Icon
                          className={cn(
                            "w-4 h-4",
                            isActive ? "text-blue-600" : "text-slate-500",
                          )}
                        />
                        {link.name}
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="flex items-center gap-4 border-l border-slate-200 pl-6 relative">
                {user ? (
                  <div className="relative">
                    <button
                      onClick={() => setShowDropdown(!showDropdown)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-slate-100 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm uppercase">
                        {user.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-slate-700 hidden sm:block">
                        {user.name}
                      </span>
                    </button>

                    <AnimatePresence>
                      {showDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden"
                        >
                          <div className="px-4 py-3 border-b border-slate-100">
                            <p className="text-sm text-slate-900">
                              {user.email}
                            </p>
                          </div>
                          <div className="py-1">
                            <Link
                              to="/dashboard"
                              onClick={() => setShowDropdown(false)}
                              className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                            >
                              <LayoutDashboard className="w-4 h-4" /> Dashboard
                            </Link>
                            <button
                              onClick={handleLogout}
                              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-slate-50 flex items-center gap-2"
                            >
                              <LogOut className="w-4 h-4" /> Sign out
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="flex items-center gap-2 px-5 py-2 font-medium text-sm text-white bg-blue-600 rounded-full hover:bg-blue-700 transition-colors"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Plane className="w-5 h-5 text-blue-500" />
            <span className="font-semibold text-slate-100 uppercase tracking-wider text-sm">
              OmniTravel
            </span>
          </div>
          <div className="text-sm">
            &copy; {new Date().getFullYear()} OmniTravel. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
