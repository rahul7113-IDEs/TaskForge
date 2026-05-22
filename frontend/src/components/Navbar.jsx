import { ClipboardList, FolderKanban, LayoutDashboard, LogOut } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-2 border-b-2 px-2 py-4 text-sm font-medium ${
    isActive
      ? "border-emerald-600 text-emerald-700"
      : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950"
  }`;

const NavLinks = () => (
  <>
    <NavLink to="/dashboard" className={navLinkClass}>
      <LayoutDashboard className="h-4 w-4" />
      Dashboard
    </NavLink>
    <NavLink to="/projects" className={navLinkClass}>
      <FolderKanban className="h-4 w-4" />
      Projects
    </NavLink>
  </>
);

const Navbar = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-lg font-bold text-slate-950">
            <ClipboardList className="h-6 w-6 text-emerald-600" />
            TaskForge
          </Link>

          <nav className="hidden items-center gap-4 sm:flex">
            <NavLinks />
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-40 truncate text-sm text-slate-600 md:inline">{user?.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex items-center gap-4 border-t border-slate-100 sm:hidden">
          <NavLinks />
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
