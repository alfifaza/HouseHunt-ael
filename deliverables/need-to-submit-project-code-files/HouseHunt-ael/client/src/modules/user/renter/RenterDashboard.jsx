
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Home,
  Search,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  ArrowRight,
  UserCircle,
  LogOut,
  Menu,
  X,
  RefreshCw,
  House,
  ChevronDown,
  History,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";

export default function RenterDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/user/bookings");
      setBookings(response.data.bookings || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load your bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const pending = bookings.filter(
    (b) => b.bookingStatus === "pending"
  ).length;

  const confirmed = bookings.filter(
    (b) => b.bookingStatus === "confirmed"
  ).length;

  const cancelled = bookings.filter(
    (b) => b.bookingStatus === "cancelled"
  ).length;

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (amount) => {
    return Number(amount || 0).toLocaleString("en-US");
  };

  const getStatusStyle = (status) => {
    if (status === "confirmed") {
      return "bg-green-100 text-green-700";
    }
    if (status === "cancelled") {
      return "bg-red-100 text-red-600";
    }
    return "bg-amber-100 text-amber-700";
  };

  const getStatusLabel = (status) => {
    if (status === "confirmed") return "Confirmed";
    if (status === "cancelled") return "Cancelled";
    return "Pending";
  };

  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#26352D]">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-40 border-b border-stone-200/70 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315C46] text-white">
              <Home size={22} />
            </div>
            <span className="text-xl font-extrabold">
              House<span className="text-[#548568]">Hunt.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <Link to="/renter/dashboard" className="text-[#315C46]">
              Dashboard
            </Link>
            <Link
              to="/properties"
              className="text-slate-500 hover:text-[#315C46]"
            >
              Explore Properties
            </Link>
          </div>

          {/* DESKTOP PROFILE DROPDOWN */}
          <div className="relative hidden md:block">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-[#EDF4EE]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDF4EE] text-[#315C46]">
                <UserCircle size={25} />
              </div>

              <div className="max-w-36 text-left">
                <p className="truncate text-sm font-bold">
                  {user?.name || "Renter"}
                </p>
                <p className="text-xs text-[#548568]">
                  Renter Account
                </p>
              </div>

              <ChevronDown
                size={17}
                className={`text-slate-400 transition ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">

                <div className="border-b border-stone-100 bg-[#EDF4EE] p-4">
                  <p className="font-bold text-[#26352D]">
                    {user?.name || "Renter"}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {user?.email || "-"}
                  </p>
                  <span className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-[#315C46]">
                    Renter
                  </span>
                </div>

                <div className="p-2">
                  <Link
                    to="/my-bookings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-[#EDF4EE] hover:text-[#315C46]"
                  >
                    <History size={18} />
                    Booking History
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-[#315C46] md:hidden"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <div className="border-t border-stone-100 bg-white p-5 md:hidden">

            <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[#EDF4EE] p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#315C46]">
                <UserCircle size={27} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-bold">
                  {user?.name || "Renter"}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email || "-"}
                </p>
                <p className="mt-1 text-xs font-bold text-[#548568]">
                  Renter Account
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 text-sm font-medium">
              <Link
                to="/renter/dashboard"
                onClick={() => setMenuOpen(false)}
                className="hover:text-[#315C46]"
              >
                Dashboard
              </Link>

              <Link
                to="/properties"
                onClick={() => setMenuOpen(false)}
                className="hover:text-[#315C46]"
              >
                Explore Properties
              </Link>

              <Link
                to="/my-bookings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 hover:text-[#315C46]"
              >
                <History size={17} />
                Booking History
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 border-t border-stone-100 pt-4 text-left text-red-600"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          </div>
        )}
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

        {/* WELCOME */}
        <section className="relative overflow-hidden rounded-[2rem] bg-[#315C46] px-7 py-9 text-white sm:px-10 sm:py-12">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-green-50">
              <span className="h-2 w-2 rounded-full bg-green-300" />
              RENTER DASHBOARD
            </span>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">
              Welcome back, {user?.name?.split(" ")[0] || "Renter"}!
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-green-100 sm:text-base">
              Manage your rental bookings, check their latest status,
              and keep track of your journey to finding the right home.
            </p>

            <Link
              to="/properties"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#315C46] transition hover:bg-green-50"
            >
              <Search size={17} />
              Explore Properties
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />
        </section>

        {/* PAGE TITLE */}
        <section className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-[0.2em] text-[#548568]">
              YOUR ACTIVITY
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">
              Booking Overview
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Keep track of all your rental requests in one place.
            </p>
          </div>

          <button
            onClick={loadBookings}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-[#315C46] hover:bg-[#EDF4EE] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </section>

        {/* STATISTICS */}
        <section className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EDF4EE] text-[#315C46]">
                <CalendarDays size={23} />
              </div>
              <span className="text-xs font-semibold text-slate-400">
                All time
              </span>
            </div>
            <p className="mt-5 text-sm text-slate-500">Total Bookings</p>
            <p className="mt-1 text-3xl font-extrabold">
              {loading ? "—" : bookings.length}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock size={23} />
            </div>
            <p className="mt-5 text-sm text-slate-500">Pending Requests</p>
            <p className="mt-1 text-3xl font-extrabold">
              {loading ? "—" : pending}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <CheckCircle2 size={23} />
            </div>
            <p className="mt-5 text-sm text-slate-500">Confirmed</p>
            <p className="mt-1 text-3xl font-extrabold">
              {loading ? "—" : confirmed}
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <XCircle size={23} />
            </div>
            <p className="mt-5 text-sm text-slate-500">Cancelled</p>
            <p className="mt-1 text-3xl font-extrabold">
              {loading ? "—" : cancelled}
            </p>
          </div>

        </section>

        {/* BOOKING HISTORY */}
        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold">Recent Bookings</h2>
              <p className="mt-1 text-sm text-slate-500">
                Your latest rental activity.
              </p>
            </div>

            <Link
              to="/my-bookings"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#548568] hover:text-[#315C46]"
            >
              View All <ArrowRight size={17} />
            </Link>
          </div>

          {error && (
            <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
              {error}
              <button
                onClick={loadBookings}
                className="ml-2 font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-10 text-center text-slate-500">
              Loading your bookings...
            </div>
          ) : !error && recentBookings.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-stone-200 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDF4EE] text-[#315C46]">
                <House size={32} />
              </div>
              <h3 className="mt-5 text-lg font-bold">
                No bookings yet
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                You haven't made any rental requests. Start exploring
                properties and find your next place to call home.
              </p>
              <Link
                to="/properties"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#315C46] px-6 py-3 text-sm font-bold text-white hover:bg-[#244735]"
              >
                Explore Properties <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {recentBookings.map((booking) => (
                <article
                  key={booking._id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#EDF4EE] text-[#315C46]">
                        <House size={26} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold">
                          {booking.propertyId?.propertyTitle || "Rental Property"}
                        </h3>

                        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                          <MapPin size={14} />
                          <span className="truncate">
                            {booking.propertyId?.propertyAddress || "Address unavailable"}
                          </span>
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                          <span>
                            Start: {formatDate(booking.startDate)}
                          </span>
                          <span>
                            End: {formatDate(booking.endDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4 sm:justify-end sm:border-0 sm:pt-0">
                      <div className="sm:text-right">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(booking.bookingStatus)}`}
                        >
                          {getStatusLabel(booking.bookingStatus)}
                        </span>

                        <p className="mt-2 text-sm font-bold text-[#315C46]">
                          {formatPrice(
                            booking.paymentAmount ||
                            booking.propertyId?.propertyAmt
                          )}
                        </p>
                      </div>
                    </div>

                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* QUICK LINKS */}
        <section className="mt-10 grid gap-5 md:grid-cols-2">

          <Link
            to="/properties"
            className="group flex items-center justify-between rounded-2xl border border-[#D8E6DB] bg-[#EDF4EE] p-6 transition hover:shadow-md"
          >
            <div>
              <p className="text-xs font-bold tracking-wider text-[#548568]">
                FIND YOUR NEXT HOME
              </p>
              <h3 className="mt-2 text-lg font-extrabold text-[#315C46]">
                Explore Properties
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Discover available rental properties.
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#315C46] transition group-hover:translate-x-1">
              <ArrowRight size={22} />
            </div>
          </Link>

          <Link
            to="/my-bookings"
            className="group flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-6 transition hover:shadow-md"
          >
            <div>
              <p className="text-xs font-bold tracking-wider text-[#548568]">
                YOUR RENTAL ACTIVITY
              </p>
              <h3 className="mt-2 text-lg font-extrabold">
                Booking History
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                See all your rental requests and their status.
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF4EE] text-[#315C46] transition group-hover:translate-x-1">
              <CalendarDays size={22} />
            </div>
          </Link>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center lg:px-8">
          <Link to="/" className="text-lg font-extrabold text-[#26352D]">
            House<span className="text-[#548568]">Hunt.</span>
          </Link>
          <p>© 2026 HouseHunt. Find a place to call home.</p>
          <Link to="/" className="hover:text-[#315C46]">
            Back to Home
          </Link>
        </div>
      </footer>

    </div>
  );
}
