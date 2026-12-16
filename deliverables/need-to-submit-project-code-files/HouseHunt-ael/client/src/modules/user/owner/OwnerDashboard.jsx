
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  UserRound,
  Eye,
  Home,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";
import PropertyChat from "../../../components/PropertyChat";

const formatMoney = (value) =>
  "$" + Number(value || 0).toLocaleString("en-US");

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyle = (status) => {
  const value = String(status || "").toLowerCase();

  if (["available", "confirmed", "paid"].includes(value)) {
    return "bg-emerald-100 text-emerald-700";
  }

  if (["pending", "pending_verification"].includes(value)) {
    return "bg-amber-100 text-amber-700";
  }

  if (value === "booked") {
    return "bg-blue-100 text-blue-700";
  }

  if (["cancelled", "rejected"].includes(value)) {
    return "bg-red-100 text-red-700";
  }

  return "bg-slate-100 text-slate-600";
};

const imageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  const serverUrl = api.defaults.baseURL.replace(/\/api\/?$/, "");
  return `${serverUrl}${image.startsWith("/") ? image : `/${image}`}`;
};

export default function OwnerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [directConversations, setDirectConversations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [processingId, setProcessingId] = useState("");

  // LOAD DATA
  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [propertyRes, bookingRes, conversationRes] = await Promise.all([
        api.get("/owner/properties"),
        api.get("/owner/bookings"),
        api.get("/owner/messages"),
      ]);

      setProperties(propertyRes.data.properties || []);
      setBookings(bookingRes.data.bookings || []);
      setDirectConversations(conversationRes.data.standalone || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // LOGOUT
  const handleLogout = () => {
    if (!window.confirm("Yakin ingin logout dari akun Owner?")) {
      return;
    }

    logout();
    navigate("/login", { replace: true });
  };

  // STATISTICS
  const stats = useMemo(() => {
    const available = properties.filter(
      (item) =>
        String(item.isAvailable).toLowerCase() === "available"
    ).length;

    const booked = properties.filter(
      (item) =>
        String(item.isAvailable).toLowerCase() === "booked"
    ).length;

    const pending = bookings.filter(
      (item) => item.bookingStatus === "pending"
    ).length;

    const confirmed = bookings.filter(
      (item) => item.bookingStatus === "confirmed"
    ).length;

    const cancelled = bookings.filter(
      (item) => item.bookingStatus === "cancelled"
    ).length;

    return {
      total: properties.length,
      available,
      booked,
      totalBookings: bookings.length,
      pending,
      confirmed,
      cancelled,
    };
  }, [properties, bookings]);

  // DELETE PROPERTY
  const deleteProperty = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this property?"
      )
    ) {
      return;
    }

    setProcessingId(id);

    try {
      await api.delete(`/owner/properties/${id}`);

      setProperties((current) =>
        current.filter((item) => item._id !== id)
      );

      window.alert("Property deleted successfully.");
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Failed to delete property."
      );
    } finally {
      setProcessingId("");
    }
  };

  // UPDATE BOOKING
  const updateBooking = async (id, status) => {
    const action =
      status === "confirmed" ? "menerima" : "menolak";

    if (
      !window.confirm(
        `Yakin ingin ${action} permintaan booking ini?`
      )
    ) {
      return;
    }

    setProcessingId(id);

    try {
      await api.put(`/owner/bookings/${id}/status`, {
        bookingStatus: status === "cancelled" ? "rejected" : status,
      });

      await loadData();

      window.alert(
        status === "confirmed"
          ? "Booking accepted successfully."
          : "Booking rejected successfully."
      );
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Failed to update booking status."
      );
    } finally {
      setProcessingId("");
    }
  };

  // NAVIGATION
  const navigation = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "properties",
      label: "My Properties",
      icon: Building2,
    },
    {
      id: "bookings",
      label: "Booking Requests",
      icon: CalendarDays,
    },
  ];

  const changeTab = (tab) => {
    setActiveTab(tab);
    setMobileMenu(false);
  };

  // SIDEBAR
  const SidebarContent = ({ isMobile = false }) => {
    const isCollapsed = collapsed && !isMobile;

    return (
      <>
        <div
          className={`flex items-center border-b border-slate-800 ${
            isCollapsed
              ? "justify-center px-3 py-7"
              : "justify-between px-6 py-7"
          }`}
        >
          <Link to="/" className="text-2xl font-extrabold text-white">
            {isCollapsed ? (
              <span className="text-emerald-400">H.</span>
            ) : (
              <>
                HouseHunt
                <span className="text-emerald-400">.</span>
              </>
            )}
          </Link>

          {isMobile && (
            <button
              onClick={() => setMobileMenu(false)}
              className="text-slate-400 hover:text-white"
              aria-label="Close menu"
            >
              <X size={21} />
            </button>
          )}
        </div>

        {!isCollapsed && (
          <div className="px-6 pt-5">
            <div className="rounded-xl bg-slate-900 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-700 text-white">
                  <UserRound size={20} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">
                    {user?.name || "Property Owner"}
                  </p>
                  <p className="text-xs text-emerald-400">
                    Property Owner
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="px-3 py-7">
          {!isCollapsed && (
            <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-500">
              Workspace
            </p>
          )}

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => changeTab(item.id)}
                  title={isCollapsed ? item.label : ""}
                  className={`flex w-full items-center rounded-xl py-3 text-left text-sm font-semibold transition ${
                    isCollapsed
                      ? "justify-center px-2"
                      : "gap-3 px-4"
                  } ${
                    activeTab === item.id
                      ? "bg-emerald-700 text-white shadow-lg"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {!isCollapsed && item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* LOGOUT */}

        <div className="mt-auto border-t border-slate-800 p-3">
          <button
            onClick={handleLogout}
            title={isCollapsed ? "Logout" : ""}
            className={`flex w-full items-center rounded-xl py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 hover:text-red-300 ${
              isCollapsed
                ? "justify-center px-2"
                : "gap-3 px-4"
            }`}
          >
            <LogOut size={19} />
            {!isCollapsed && "Logout"}
          </button>
        </div>
      </>
    );
  };

  // EMPTY STATE
  const EmptyState = ({ title, description, icon: Icon }) => (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <Icon size={30} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-slate-900">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
        {description}
      </p>
    </div>
  );

  const statCards = [
    {
      label: "Total Properties",
      value: stats.total,
      icon: Building2,
      color: "bg-emerald-50 text-emerald-600",
      tab: "properties",
    },
    {
      label: "Available",
      value: stats.available,
      icon: Home,
      color: "bg-blue-50 text-blue-600",
      tab: "properties",
    },
    {
      label: "Booked Properties",
      value: stats.booked,
      icon: CheckCircle2,
      color: "bg-violet-50 text-violet-600",
      tab: "properties",
    },
    {
      label: "Total Bookings",
      value: stats.totalBookings,
      icon: CalendarDays,
      color: "bg-amber-50 text-amber-600",
      tab: "bookings",
    },
    {
      label: "Pending Requests",
      value: stats.pending,
      icon: Clock,
      color: "bg-rose-50 text-rose-600",
      tab: "bookings",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f9f7] md:flex">

      {/* DESKTOP SIDEBAR */}

      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-slate-950 transition-all duration-300 md:flex ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <SidebarContent />

        <div className="border-t border-slate-800 p-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex w-full items-center justify-center rounded-xl py-3 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={20} />
            ) : (
              <div className="flex items-center gap-3">
                <ChevronLeft size={20} />
                <span className="text-xs font-semibold">
                  Collapse Sidebar
                </span>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* MOBILE SIDEBAR */}

      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <aside className="flex h-full w-72 flex-col bg-slate-950 shadow-2xl">
            <SidebarContent isMobile />
          </aside>

          <button
            onClick={() => setMobileMenu(false)}
            className="flex-1 bg-black/50"
            aria-label="Close sidebar"
          />
        </div>
      )}

      {/* MAIN CONTENT */}

      <div className="min-w-0 flex-1">

        {/* HEADER */}

        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur md:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="text-slate-600 md:hidden"
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                {navigation.find(
                  (item) => item.id === activeTab
                )?.label}
              </h1>

              <p className="text-xs text-slate-500">
                HouseHunt Owner Dashboard
              </p>
            </div>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            <span className="hidden sm:inline">Refresh Data</span>
          </button>
        </header>

        {/* PAGE CONTENT */}

        <main className="mx-auto max-w-7xl space-y-8 p-5 md:p-9">

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center text-slate-500 shadow-sm">
              <RefreshCw
                size={25}
                className="mx-auto mb-3 animate-spin text-emerald-700"
              />
              Loading dashboard...
            </div>
          ) : (
            <>

              {/* OVERVIEW */}

              {activeTab === "overview" && (
                <>
                  {/* WELCOME BANNER */}

                  <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-700 p-7 text-white shadow-lg md:p-9">
                    <div className="flex flex-wrap items-center justify-between gap-6">
                      <div>
                        <p className="text-sm font-semibold tracking-widest text-emerald-200">
                          OWNER WORKSPACE
                        </p>

                        <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
                          Welcome back,{" "}
                          {user?.name?.split(" ")[0] || "Owner"}!
                        </h2>

                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-100">
                          Manage your rental properties and monitor your
                          rental business activity with HouseHunt.
                        </p>
                      </div>

                      <div className="hidden rounded-2xl border border-white/20 bg-white/10 p-5 md:block">
                        <Home size={50} />
                      </div>
                    </div>
                  </section>

                  {/* MANAGE RENTAL BUSINESS - MAIN SCREEN */}

                  <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                          <Building2 size={24} />
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            Manage your rental business
                          </h3>

                          <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
                            Manage properties, track booking requests,
                            and grow your rental business with HouseHunt.
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button
                          onClick={() => changeTab("properties")}
                          className="rounded-xl border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                        >
                          My Properties
                        </button>

                        <Link
                          to="/owner/add-property"
                          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                        >
                          <Plus size={17} />
                          Add Property
                        </Link>
                      </div>
                    </div>
                  </section>

                  {/* STATISTICS */}

                  <section>
                    <div className="mb-5">
                      <h3 className="text-lg font-bold text-slate-900">
                        Property Overview
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        An overview of your property and booking performance.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                      {statCards.map((item) => {
                        const Icon = item.icon;

                        return (
                          <button
                            key={item.label}
                            onClick={() => changeTab(item.tab)}
                            className="group rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm text-slate-500">
                                  {item.label}
                                </p>

                                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                                  {item.value}
                                </p>
                              </div>

                              <div className={`rounded-xl p-3 ${item.color}`}>
                                <Icon size={23} />
                              </div>
                            </div>

                            <p className="mt-4 text-xs font-semibold text-emerald-700 opacity-0 transition group-hover:opacity-100">
                              View details →
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* ANALYTICS */}

                  <section className="grid gap-6 xl:grid-cols-2">

                    {/* PROPERTY AVAILABILITY */}

                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                      <h3 className="text-lg font-bold text-slate-900">
                        Property Availability
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        The status of all your properties.
                      </p>

                      <div className="mt-8 space-y-6">
                        {[
                          {
                            label: "Available",
                            value: stats.available,
                            color: "bg-emerald-500",
                          },
                          {
                            label: "Booked",
                            value: stats.booked,
                            color: "bg-blue-500",
                          },
                        ].map((item) => (
                          <div key={item.label}>
                            <div className="mb-2 flex justify-between">
                              <span className="text-sm font-semibold text-slate-600">
                                {item.label}
                              </span>
                              <span className="text-sm font-bold text-slate-900">
                                {item.value}
                              </span>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                                style={{
                                  width: `${
                                    stats.total
                                      ? (item.value / stats.total) * 100
                                      : 0
                                  }%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400">
                        <TrendingUp
                          size={15}
                          className="text-emerald-600"
                        />
                        Data based on your listed properties.
                      </div>
                    </div>

                    {/* BOOKING SUMMARY */}

                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                      <h3 className="text-lg font-bold text-slate-900">
                        Booking Summary
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Rental request summary.
                      </p>

                      <div className="mt-7 grid grid-cols-3 gap-3">
                        <div className="rounded-xl bg-amber-50 p-4 text-center">
                          <Clock size={21} className="mx-auto text-amber-600" />
                          <p className="mt-3 text-2xl font-extrabold text-amber-700">
                            {stats.pending}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-amber-700">
                            Pending
                          </p>
                        </div>

                        <div className="rounded-xl bg-emerald-50 p-4 text-center">
                          <CheckCircle2 size={21} className="mx-auto text-emerald-600" />
                          <p className="mt-3 text-2xl font-extrabold text-emerald-700">
                            {stats.confirmed}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-emerald-700">
                            Confirmed
                          </p>
                        </div>

                        <div className="rounded-xl bg-red-50 p-4 text-center">
                          <XCircle size={21} className="mx-auto text-red-600" />
                          <p className="mt-3 text-2xl font-extrabold text-red-700">
                            {stats.cancelled}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-red-700">
                            Cancelled
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => changeTab("bookings")}
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                      >
                        View Booking Requests
                        <Eye size={16} />
                      </button>
                    </div>
                  </section>

                  {/* RECENT PROPERTIES */}

                  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Recent Properties
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Properties you have added.
                        </p>
                      </div>

                      <button
                        onClick={() => changeTab("properties")}
                        className="text-sm font-bold text-emerald-700 hover:text-emerald-800"
                      >
                        View All →
                      </button>
                    </div>

                    {properties.length === 0 ? (
                      <p className="py-10 text-center text-sm text-slate-400">
                        No properties yet. Add your first property.
                      </p>
                    ) : (
                      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {properties.slice(0, 3).map((property) => (
                          <article
                            key={property._id}
                            className="overflow-hidden rounded-xl border border-slate-100"
                          >
                            {property.propertyImage ? (
                              <img
                                src={imageUrl(property.propertyImage)}
                                alt={property.propertyTitle || "Rental property"}
                                className="h-40 w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-40 items-center justify-center bg-emerald-50 text-emerald-700">
                                <Home size={40} />
                              </div>
                            )}

                            <div className="p-4">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900">
                                    {property.propertyTitle || "Untitled Property"}
                                  </h4>
                                  <p className="mt-1 text-xs text-slate-500">{property.propertyType}</p>
                                </div>

                                <span
                                  className={`rounded-full px-2 py-1 text-xs font-bold ${statusStyle(
                                    property.isAvailable
                                  )}`}
                                >
                                  {property.isAvailable}
                                </span>
                              </div>

                              <p className="mt-2 flex items-start gap-1 text-xs text-slate-500">
                                <MapPin size={14} className="mt-0.5 shrink-0" />
                                {property.propertyAddress}
                              </p>

                              <p className="mt-3 font-extrabold text-emerald-700">
                                {formatMoney(property.propertyAmt)}
                                <span className="text-xs font-medium text-slate-500">
                                  {" "}/ {property.pricePeriod}
                                </span>
                              </p>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* RECENT BOOKINGS */}

                  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">
                          Recent Booking Requests
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          Recent booking requests from prospective renters.
                        </p>
                      </div>

                      <button
                        onClick={() => changeTab("bookings")}
                        className="text-sm font-bold text-emerald-700 hover:text-emerald-800"
                      >
                        View All →
                      </button>
                    </div>

                    {directConversations.length > 0 && (
                    <div className="mb-7 space-y-4">
                      <h3 className="text-sm font-extrabold uppercase tracking-wide text-emerald-800">Messages from prospective renters (not yet booked)</h3>
                      {directConversations.map((conversation) => (
                        <article key={`${conversation.propertyId?._id}-${conversation.renter?._id}`} className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div><p className="font-bold text-slate-900">{conversation.renter?.name || "Renter"}</p><p className="text-xs text-slate-500">{conversation.propertyId?.propertyTitle || "Property"}</p></div>
                            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">Chat Before Booking</span>
                          </div>
                          {conversation.propertyId?._id && conversation.renter?._id && <PropertyChat propertyId={conversation.propertyId._id} renterId={conversation.renter._id} ownerMode />}
                        </article>
                      ))}
                    </div>
                  )}

                  {bookings.length === 0 ? (
                      <p className="py-8 text-center text-sm text-slate-400">
                        No booking requests yet.
                      </p>
                    ) : (
                      <div className="mt-5 divide-y divide-slate-100">
                        {bookings.slice(0, 4).map((booking) => (
                          <div
                            key={booking._id}
                            className="flex flex-wrap items-center justify-between gap-3 py-4"
                          >
                            <div>
                              <p className="font-bold text-slate-800">
                                {booking.userName ||
                                  booking.userId?.name ||
                                  "Renter"}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {booking.propertyId?.propertyTitle || "Rental Property"}
                                {" · "}
                                {formatDate(booking.startDate)}
                              </p>
                            </div>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                                booking.bookingStatus
                              )}`}
                            >
                              {booking.bookingStatus}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* MY PROPERTIES */}

              {activeTab === "properties" && (
                <section>
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        My Properties
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Manage all the properties you rent out.
                      </p>
                    </div>

                    <Link
                      to="/owner/add-property"
                      className="flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
                    >
                      <Plus size={18} />
                      Add Property
                    </Link>
                  </div>

                  {properties.length === 0 ? (
                    <EmptyState
                      icon={Building2}
                      title="No Properties Yet"
                      description="Add your first property so potential renters can find it on HouseHunt."
                    />
                  ) : (
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                      {properties.map((property) => (
                        <article
                          key={property._id}
                          className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                          {property.propertyImage ? (
                            <img
                              src={imageUrl(property.propertyImage)}
                              alt={property.propertyTitle || "Rental property"}
                              className="h-48 w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-48 items-center justify-center bg-emerald-50 text-emerald-700">
                              <Home size={48} />
                            </div>
                          )}

                          <div className="p-5">
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(property.approvalStatus || "pending")}`}>
                                Status Admin: {property.approvalStatus === "rejected" ? "Ditolak" : property.approvalStatus === "approved" ? "Disetujui" : "Menunggu"}
                              </span>
                            </div>
                            {property.approvalStatus === "rejected" && (
                              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                <p className="font-bold">Property Rejected by Admin</p>
                                <p className="mt-1">Reason: {property.rejectionReason || "No reason provided."}</p>
                                <p className="mt-2 text-xs">Please update the property information and click Edit Again. Once saved, the property will be resubmitted for admin review.</p>
                              </div>
                            )}
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="text-lg font-bold text-slate-900">
                                  {property.propertyTitle || property.propertyType}
                                </h3>
                                <p className="mt-1 text-xs text-slate-400">
                                  {property.furnishingStatus || "-"}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${statusStyle(
                                  property.isAvailable
                                )}`}
                              >
                                {property.isAvailable}
                              </span>
                            </div>

                            <p className="mt-3 flex items-start gap-2 text-sm text-slate-500">
                              <MapPin
                                size={16}
                                className="mt-0.5 shrink-0 text-emerald-700"
                              />
                              {property.propertyAddress}
                            </p>

                            <p className="mt-4 text-xl font-extrabold text-emerald-700">
                              {formatMoney(property.propertyAmt)}
                            </p>

                            <p className="text-xs text-slate-400">
                              Per {property.pricePeriod || "month"}
                            </p>

                            <div className="mt-5 grid grid-cols-2 gap-3">
                              <Link
                                to={`/owner/edit-property/${property._id}`}
                                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                              >
                                <Pencil size={15} />
                                {property.approvalStatus === "rejected" ? "Edit Ulang" : "Edit"}
                              </Link>

                              <button
                                onClick={() => deleteProperty(property._id)}
                                disabled={processingId === property._id}
                                className="flex items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                              >
                                <Trash2 size={15} />
                                {processingId === property._id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* BOOKING REQUESTS */}

              {activeTab === "bookings" && (
                <section>
                  <div className="mb-6">
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Booking Requests
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      View and manage rental requests from renters.
                    </p>
                  </div>

                  {directConversations.length > 0 && (
                    <div className="mb-7 space-y-4">
                      <h3 className="text-sm font-extrabold uppercase tracking-wide text-emerald-800">Messages from prospective renters (not yet booked)</h3>
                      {directConversations.map((conversation) => (
                        <article key={`${conversation.propertyId?._id}-${conversation.renter?._id}`} className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <div><p className="font-bold text-slate-900">{conversation.renter?.name || "Renter"}</p><p className="text-xs text-slate-500">{conversation.propertyId?.propertyTitle || "Property"}</p></div>
                            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">Chat Before Booking</span>
                          </div>
                          {conversation.propertyId?._id && conversation.renter?._id && <PropertyChat propertyId={conversation.propertyId._id} renterId={conversation.renter._id} ownerMode />}
                        </article>
                      ))}
                    </div>
                  )}

                  {bookings.length === 0 ? (
                    <EmptyState
                      icon={CalendarDays}
                      title="No Bookings Yet"
                      description="Booking requests from prospective renters will appear here."
                    />
                  ) : (
                    <div className="space-y-5">
                      {bookings.map((booking) => (
                        <article
                          key={booking._id}
                          className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                                Booking Request
                              </p>

                              <h3 className="mt-2 text-lg font-extrabold text-slate-900">
                                {booking.propertyId?.propertyTitle || "Rental Property"}
                              </h3>

                              <p className="mt-1 flex items-start gap-2 text-sm text-slate-500">
                                <MapPin size={16} className="mt-0.5 shrink-0" />
                                {booking.propertyId?.propertyAddress ||
                                  "Address unavailable"}
                              </p>
                            </div>

                            <span
                              className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${statusStyle(
                                booking.bookingStatus
                              )}`}
                            >
                              {booking.bookingStatus}
                            </span>
                          </div>

                          <div className="my-5 grid gap-4 border-y border-slate-100 py-5 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                              <p className="text-xs text-slate-400">
                                Renter Name
                              </p>
                              <p className="mt-1 font-bold text-slate-800">
                                {booking.userName || booking.userId?.name || "-"}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-400">
                                Contact
                              </p>
                              <p className="mt-1 font-bold text-slate-800">
                                {booking.userContact || booking.userId?.phone || "-"}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-400">
                                Start Date
                              </p>
                              <p className="mt-1 font-bold text-slate-800">
                                {formatDate(booking.startDate)}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-400">
                                End Date
                              </p>
                              <p className="mt-1 font-bold text-slate-800">
                                {formatDate(booking.endDate)}
                              </p>
                            </div>
                          </div>

                          {booking.propertyId?._id && <PropertyChat propertyId={booking.propertyId._id} bookingId={booking._id} ownerMode />}
                          {booking.paymentStatus === "paid" && booking.accessCode && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Access Code / Booking Reference</p><p className="mt-1 font-mono text-xl font-extrabold tracking-widest text-slate-900">{booking.accessCode}</p><p className="mt-1 text-xs text-slate-600">Match this code with the renter during the property handover.</p></div>}

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="text-xs text-slate-400">
                                Renter Message
                              </p>
                              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                                {booking.message || "No message provided."}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-400">
                                Booking Amount
                              </p>
                              <p className="mt-1 text-lg font-extrabold text-emerald-700">
                                {formatMoney(booking.paymentAmount)}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                Payment status: {booking.paymentStatus || "unpaid"}
                              </p>
                            </div>
                          </div>

                          {booking.bookingStatus === "pending" && (
                            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                              <button
                                onClick={() =>
                                  updateBooking(booking._id, "confirmed")
                                }
                                disabled={processingId === booking._id}
                                className="flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                              >
                                <CheckCircle2 size={17} />
                                Accept Booking
                              </button>

                              <button
                                onClick={() =>
                                  updateBooking(booking._id, "cancelled")
                                }
                                disabled={processingId === booking._id}
                                className="flex items-center gap-2 rounded-xl bg-red-50 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                              >
                                <XCircle size={17} />
                                Reject Booking
                              </button>
                            </div>
                          )}

                          {booking.bookingStatus === "confirmed" && (
                            <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                              <CheckCircle2 size={18} />
                              Booking ini sudah dikonfirmasi.
                            </div>
                          )}

                          {booking.bookingStatus === "cancelled" && (
                            <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
                              <XCircle size={18} />
                              This booking has been rejected or cancelled.
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white px-5 py-5 text-center text-xs text-slate-400 md:px-9">
          © {new Date().getFullYear()} HouseHunt. Owner Dashboard.
        </footer>
      </div>
    </div>
  );
}
