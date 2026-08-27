import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  Menu,
  X,
  LogOut,
  User,
  Search,
  PlusCircle,
  LayoutDashboard,
  Home,
  Coins
} from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const isAuthenticated = !!user;
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <>
      {/* TOP NAVBAR (DESKTOP + HEADER) */}

      <nav className="sticky top-0 z-50 glass-panel">

        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

          {/* Logo */}

          <Link
            to={isAuthenticated ? "/dashboard" : "/"}
            className="flex items-center gap-2"
          >

            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">
                LL
              </span>
            </div>

            <span className="font-display text-xl font-bold text-foreground">
              Local<span className="text-primary">Link</span>
            </span>

          </Link>

          {/* Desktop Navigation */}

          {isAuthenticated && (

            <div className="hidden md:flex items-center gap-1">

              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>

              <Link
                to="/search"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Search size={16} />
                Search
              </Link>

              {(user?.role === "provider" || user?.role === "both") && (

                <Link
                  to="/post-skill"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <PlusCircle size={16} />
                  Post Skill
                </Link>

              )}
              
              <Link
                to="/wallet"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Coins size={16} className="text-yellow-500" />
                Wallet
              </Link>

            </div>

          )}

          {/* Right side */}

          <div className="hidden md:flex items-center gap-3">

            {isAuthenticated ? (

              <>
                <Link
                  to={`/profile/${user?.id}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >

                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <User size={14} className="text-primary" />
                  </div>

                  {user?.name}

                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>

              </>

            ) : (

              <Link to="/" className="btn-primary text-sm py-2">
                Sign In
              </Link>

            )}

          </div>

          {/* Mobile menu toggle */}

          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted"
            onClick={() => setMenuOpen(!menuOpen)}
          >

            {menuOpen ? <X size={22} /> : <Menu size={22} />}

          </button>

        </div>

        {/* Mobile dropdown */}

        {menuOpen && (

          <div className="md:hidden border-t bg-card px-4 py-3 space-y-1">

            {isAuthenticated ? (

              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                >
                  <LayoutDashboard size={16} /> Dashboard
                </Link>

                <Link
                  to="/search"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                >
                  <Search size={16} /> Search Skills
                </Link>

                {(user?.role === "provider" || user?.role === "both") && (

                  <Link
                    to="/post-skill"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                  >
                    <PlusCircle size={16} /> Post Skill
                  </Link>

                )}

                <Link
                  to="/wallet"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                >
                  <Coins size={16} className="text-yellow-500" /> Wallet
                </Link>

                <Link
                  to={`/profile/${user?.id}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                >
                  <User size={16} /> Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 w-full transition-colors"
                >
                  <LogOut size={16} /> Logout
                </button>

              </>

            ) : (

              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="btn-primary block text-center text-sm py-2"
              >
                Sign In
              </Link>

            )}

          </div>

        )}

      </nav>

      {/* MOBILE BOTTOM NAVIGATION */}

      {isAuthenticated && (

        <div className="md:hidden fixed bottom-0 left-0 right-0 glass-panel z-50 pb-safe">

          <div className="flex justify-around items-center h-16">

            <Link
              to="/dashboard"
              className="flex flex-col items-center text-xs text-muted-foreground hover:text-primary"
            >
              <Home size={20} />
              Home
            </Link>

            <Link
              to="/search"
              className="flex flex-col items-center text-xs text-muted-foreground hover:text-primary"
            >
              <Search size={20} />
              Search
            </Link>

            {(user?.role === "provider" || user?.role === "both") && (

              <Link
                to="/post-skill"
                className="flex flex-col items-center text-xs text-muted-foreground hover:text-primary"
              >
                <PlusCircle size={20} />
                Post
              </Link>

            )}

            <Link
              to="/wallet"
              className="flex flex-col items-center text-xs text-muted-foreground hover:text-primary"
            >
              <Coins size={20} className="text-yellow-500" />
              Wallet
            </Link>

            <Link
              to={`/profile/${user?.id}`}
              className="flex flex-col items-center text-xs text-muted-foreground hover:text-primary"
            >
              <User size={20} />
              Profile
            </Link>

          </div>

        </div>

      )}

    </>
  );
};

export default Navbar;