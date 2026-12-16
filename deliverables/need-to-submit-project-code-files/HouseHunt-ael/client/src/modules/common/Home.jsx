
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Home as HomeIcon,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  KeyRound,
  UserCircle,
  ChevronDown,
  LogOut,
  CalendarDays,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Home() {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/properties?search=${encodeURIComponent(search.trim())}`);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  const roleName = user?.type
    ? user.type.charAt(0).toUpperCase() + user.type.slice(1)
    : "Renter";

  return (
    <div className="min-h-screen overflow-hidden bg-[#FAFAF7] text-[#26352D]">

      {/* NAVBAR */}
      <nav className="relative z-50 border-b border-stone-200/70 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315C46] text-white">
              <HomeIcon size={22} />
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              House<span className="text-[#548568]">Hunt.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-sm font-medium text-slate-600 md:flex">
            <Link to="/" className="text-[#315C46]">Home</Link>
            <Link to="/properties" className="transition hover:text-[#315C46]">
              Explore Properties
            </Link>
            <a href="#about" className="transition hover:text-[#315C46]">
              About Us
            </a>
          </div>

          {/* DESKTOP ACCOUNT */}
          <div className="hidden items-center gap-3 md:flex">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-5 py-2.5 text-sm font-semibold transition hover:bg-stone-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-[#315C46] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244735]"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-3 rounded-full border border-stone-200 bg-white px-3 py-2 transition hover:bg-[#EDF4EE]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#315C46] text-white">
                    <UserCircle size={23} />
                  </div>

                  <div className="text-left">
                    <p className="max-w-[130px] truncate text-sm font-bold text-[#26352D]">
                      {user.name || "My Account"}
                    </p>
                    <p className="text-xs font-medium text-[#548568]">
                      {roleName}
                    </p>
                  </div>

                  <ChevronDown
                    size={17}
                    className={`text-slate-500 transition ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-3 w-72 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">
                    <div className="bg-[#EDF4EE] p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#315C46] text-white">
                          <UserCircle size={29} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#26352D]">
                            {user.name || "HouseHunt User"}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {user.email || "-"}
                          </p>
                        </div>
                      </div>

                      <span className="mt-4 inline-flex rounded-full bg-white px-3 py-1 text-xs font-bold text-[#315C46]">
                        {roleName} Account
                      </span>
                    </div>

                    <div className="p-2">
                      {user.type === "renter" && (
                        <Link
                          to="/my-bookings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-[#EDF4EE] hover:text-[#315C46]"
                        >
                          <CalendarDays size={18} />
                          My Bookings
                        </Link>
                      )}

                      {user.type === "owner" && (
                        <Link
                          to="/owner/dashboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-[#EDF4EE] hover:text-[#315C46]"
                        >
                          <HomeIcon size={18} />
                          Owner Dashboard
                        </Link>
                      )}

                      {user.type === "admin" && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-[#EDF4EE] hover:text-[#315C46]"
                        >
                          <ShieldCheck size={18} />
                          Admin Dashboard
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <LogOut size={18} />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-[#315C46] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>

        {/* MOBILE MENU */}
        {menuOpen && (
          <div className="absolute left-0 top-full w-full border-t border-stone-100 bg-white p-5 shadow-lg md:hidden">
            <div className="flex flex-col gap-4 text-sm font-medium">
              <Link to="/" onClick={closeMenu}>Home</Link>
              <Link to="/properties" onClick={closeMenu}>Explore Properties</Link>
              <a href="#about" onClick={closeMenu}>About Us</a>

              {!user ? (
                <div className="flex gap-3 border-t border-stone-100 pt-4">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="flex-1 rounded-full border border-stone-300 py-3 text-center"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="flex-1 rounded-full bg-[#315C46] py-3 text-center text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              ) : (
                <div className="mt-2 border-t border-stone-100 pt-4">
                  <div className="flex items-center gap-3 rounded-2xl bg-[#EDF4EE] p-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#315C46] text-white">
                      <UserCircle size={25} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#26352D]">
                        {user.name || "My Account"}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email || "-"}
                      </p>
                      <p className="mt-1 text-xs font-bold text-[#548568]">
                        {roleName} Account
                      </p>
                    </div>
                  </div>

                  {user.type === "renter" && (
                    <Link
                      to="/my-bookings"
                      onClick={closeMenu}
                      className="mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-slate-600 hover:bg-[#EDF4EE]"
                    >
                      <CalendarDays size={18} />
                      My Bookings
                    </Link>
                  )}

                  {user.type === "owner" && (
                    <Link
                      to="/owner/dashboard"
                      onClick={closeMenu}
                      className="mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-slate-600 hover:bg-[#EDF4EE]"
                    >
                      <HomeIcon size={18} />
                      Owner Dashboard
                    </Link>
                  )}

                  {user.type === "admin" && (
                    <Link
                      to="/admin/dashboard"
                      onClick={closeMenu}
                      className="mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-slate-600 hover:bg-[#EDF4EE]"
                    >
                      <ShieldCheck size={18} />
                      Admin Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-2 lg:px-8 lg:pb-28 lg:pt-24">

          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#D8E6DB] bg-[#EDF4EE] px-4 py-2 text-xs font-bold tracking-wider text-[#315C46]">
              <span className="h-2 w-2 rounded-full bg-[#548568]" />
              FIND A PLACE TO CALL HOME
            </div>

            <h1 className="max-w-xl text-5xl font-extrabold leading-[1.13] tracking-tight text-[#26352D] sm:text-6xl lg:text-7xl">
              Find a place
              <br />
              that feels like
              <span className="text-[#548568]"> home.</span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-slate-500 sm:text-lg">
              Discover comfortable rental properties, explore new
              neighborhoods, and find a space that matches your lifestyle.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/properties"
                className="inline-flex items-center gap-3 rounded-full bg-[#315C46] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-1 hover:bg-[#244735]"
              >
                Explore Properties
                <ArrowUpRight size={19} />
              </Link>

              {!user && (
                <Link
                  to="/register"
                  className="rounded-full border border-stone-300 bg-white px-7 py-4 text-sm font-bold text-[#315C46] transition hover:bg-stone-100"
                >
                  Get Started
                </Link>
              )}
            </div>

            <div className="mt-10 flex items-center gap-3 text-sm text-slate-500">
              <ShieldCheck size={20} className="text-[#548568]" />
              A simpler way to discover your next home
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-[#E3EDE3]" />
            <div className="absolute -bottom-6 -left-5 h-36 w-36 rounded-full bg-[#E8E5D9]" />

            <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-slate-900/10">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85"
                alt="Modern comfortable home interior"
                className="h-[390px] w-full object-cover sm:h-[500px]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

              <div className="absolute bottom-7 left-7 text-white">
                <p className="text-sm font-medium text-white/80">
                  YOUR SPACE, YOUR COMFORT
                </p>
                <h2 className="mt-2 text-3xl font-bold">
                  Feel at home.
                </h2>
              </div>
            </div>

            <div className="absolute -bottom-7 right-3 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-xl sm:right-[-20px]">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EDF4EE] text-[#315C46]">
                <KeyRound size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#26352D]">
                  Your next chapter
                </p>
                <p className="text-xs text-slate-500">
                  Starts with the right home
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SEARCH */}
        <section className="relative z-10 mx-auto -mt-2 max-w-6xl px-5 lg:px-8">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:flex-row sm:items-center sm:p-7"
          >
            <div className="flex flex-1 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EDF4EE] text-[#315C46]">
                <MapPin size={23} />
              </div>
              <div className="flex-1">
                <label htmlFor="home-search" className="mb-1 block text-xs font-bold text-[#26352D]">
                  Find your location
                </label>
                <input
                  id="home-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Enter city or property name..."
                  className="w-full border-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-full bg-[#315C46] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#244735]"
            >
              <Search size={18} />
              Search Properties
            </button>
          </form>
        </section>

        {/* FEATURES */}
        <section id="about" className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">

          <div className="max-w-2xl">
            <p className="text-xs font-extrabold tracking-[0.2em] text-[#548568]">
              WHY HOUSEHUNT?
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Finding your next home,
              <span className="text-[#548568]"> made simpler.</span>
            </h2>
            <p className="mt-5 leading-8 text-slate-500">
              We make it easier to discover rental properties and connect
              renters with property owners.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">

            <div className="group rounded-3xl border border-stone-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF4EE] text-[#315C46] transition group-hover:bg-[#315C46] group-hover:text-white">
                <Search size={27} />
              </div>
              <h3 className="mt-7 text-xl font-bold">
                Easy Property Search
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Explore rental options and discover a property that suits
                your needs and preferences.
              </p>
              <Link to="/properties" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#548568]">
                Explore now <ArrowRight size={17} />
              </Link>
            </div>

            <div className="group rounded-3xl border border-stone-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF4EE] text-[#315C46] transition group-hover:bg-[#315C46] group-hover:text-white">
                <MapPin size={27} />
              </div>
              <h3 className="mt-7 text-xl font-bold">
                Explore Locations
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Discover different places and find a location that fits
                your everyday lifestyle.
              </p>
              <Link to="/properties" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#548568]">
                Find a place <ArrowRight size={17} />
              </Link>
            </div>

            <div className="group rounded-3xl border border-stone-200 bg-white p-8 transition duration-300 hover:-translate-y-2 hover:shadow-xl">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF4EE] text-[#315C46] transition group-hover:bg-[#315C46] group-hover:text-white">
                <ShieldCheck size={27} />
              </div>
              <h3 className="mt-7 text-xl font-bold">
                Trusted Process
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Enjoy a clear rental process between renters and property
                owners through HouseHunt.
              </p>
              <Link to="/register" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#548568]">
                Get started <ArrowRight size={17} />
              </Link>
            </div>

          </div>
        </section>

        {/* CTA */}
        <section className="mx-5 mb-20 overflow-hidden rounded-[2rem] bg-[#315C46] px-7 py-16 text-center text-white sm:px-12 lg:mx-auto lg:max-w-7xl">
          <p className="text-xs font-bold tracking-[0.2em] text-green-200">
            START YOUR JOURNEY
          </p>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">
            Ready to find a place you can call home?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-green-100">
            Start exploring rental properties and take the next step
            toward finding your ideal space.
          </p>
          <Link
            to="/properties"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-bold text-[#315C46] transition hover:-translate-y-1 hover:bg-green-50"
          >
            Explore Properties <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <Link to="/" className="text-xl font-extrabold">
            House<span className="text-[#548568]">Hunt.</span>
          </Link>
          <p className="text-sm text-slate-500">
            © 2026 HouseHunt. Find a place to call home.
          </p>
          <div className="flex gap-5 text-sm font-medium text-slate-500">
            <Link to="/properties" className="hover:text-[#315C46]">Properties</Link>
            {!user && (
              <Link to="/login" className="hover:text-[#315C46]">Login</Link>
            )}
          </div>
        </div>
      </footer>

    </div>
  );
}
