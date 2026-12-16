
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard, Users, Building2, CalendarDays,
  LogOut, Menu, X, RefreshCw, CheckCircle,
  XCircle, Clock, Home, MapPin
} from "lucide-react";
import api from "../../services/api";

const money = (value) =>
  "$" + Number(value || 0).toLocaleString("en-US");

const statusStyle = (status) => {
  if (["approved", "granted", "confirmed", "paid", "Available"].includes(status))
    return "bg-emerald-100 text-emerald-700";
  if (["pending", "ungranted", "pending_verification"].includes(status))
    return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const results = await Promise.all([
        api.get("/admin/users"),
        api.get("/registrations/pending"),
        api.get("/admin/properties"),
        api.get("/admin/bookings")
      ]);

      setUsers(results[0].data.users || []);
      setPending(results[1].data.users || []);
      setProperties(results[2].data.properties || []);
      setBookings(results[3].data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => ({
    users: users.length,
    owners: users.filter(u => u.type === "owner").length,
    renters: users.filter(u => u.type === "renter").length,
    properties: properties.length,
    bookings: bookings.length
  }), [users, properties, bookings]);

  const review = async (id, approvalStatus) => {
    const action = approvalStatus === "approved" ? "menyetujui" : "menolak";
    if (!window.confirm(`Yakin ingin ${action} pendaftaran ini?`)) return;

    try {
      await api.put(`/registrations/${id}/approval`, { approvalStatus });
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update approval.");
    }
  };

  const navigation = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "properties", label: "Properties", icon: Building2 },
    { id: "bookings", label: "Bookings", icon: CalendarDays }
  ];

  const changeTab = (tab) => {
    setActiveTab(tab);
    setMobileMenu(false);
  };

  const statCards = [
    { label: "Total Users", value: stats.users, icon: Users },
    { label: "Property Owners", value: stats.owners, icon: Home },
    { label: "Renters", value: stats.renters, icon: Users },
    { label: "Properties", value: stats.properties, icon: Building2 },
    { label: "Bookings", value: stats.bookings, icon: CalendarDays }
  ];

  const SidebarContent = () => (
    <>
      <div className="border-b border-slate-800 px-6 py-7">
        <Link to="/" className="text-2xl font-extrabold text-white">
          HouseHunt<span className="text-emerald-400">.</span>
        </Link>
        <p className="mt-2 text-xs text-slate-400">Administration Panel</p>
      </div>

      <div className="px-4 py-7">
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-500">
          Main Menu
        </p>
        <nav className="space-y-2">
          {navigation.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => changeTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                  activeTab === item.id
                    ? "bg-emerald-700 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-800 p-4">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-white">
          <LogOut size={18} /> Back to Website
        </Link>
      </div>
    </>
  );

  const StatCard = ({ item }) => {
    const Icon = item.icon;
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">{item.value}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <Icon size={23} />
          </div>
        </div>
      </div>
    );
  };

  const Empty = ({ children }) => (
    <div className="py-12 text-center text-sm text-slate-400">{children}</div>
  );

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 md:flex">
        <SidebarContent />
      </aside>

      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <aside className="flex w-72 flex-col bg-slate-950">
            <div className="flex justify-end p-3">
              <button onClick={() => setMobileMenu(false)} className="text-white">
                <X />
              </button>
            </div>
            <SidebarContent />
          </aside>
          <button onClick={() => setMobileMenu(false)} className="flex-1 bg-black/40" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 md:px-9">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenu(true)} className="text-slate-600 md:hidden">
              <Menu />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                {navigation.find(n => n.id === activeTab)?.label}
              </h1>
              <p className="text-xs text-slate-500">HouseHunt Admin Panel</p>
            </div>
          </div>
          <button onClick={loadData} disabled={loading} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        <main className="mx-auto max-w-7xl space-y-8 p-5 md:p-9">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl bg-white p-12 text-center text-slate-500">
              Loading dashboard data...
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <>
                  <div>
                    <p className="text-sm font-semibold text-emerald-700">WELCOME BACK</p>
                    <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Dashboard Overview</h2>
                    <p className="mt-2 text-slate-500">Pantau aktivitas dan data HouseHunt dari satu tempat.</p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
                    {statCards.map(item => <StatCard key={item.label} item={item} />)}
                  </div>

                  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Pending Registrations</h3>
                        <p className="mt-1 text-sm text-slate-500">Pendaftaran yang membutuhkan persetujuan Admin.</p>
                      </div>
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">
                        {pending.length} Pending
                      </span>
                    </div>

                    {pending.length === 0 ? (
                      <Empty>Tidak ada pendaftaran yang menunggu persetujuan.</Empty>
                    ) : (
                      <div className="mt-5 divide-y divide-slate-100">
                        {pending.slice(0, 5).map(user => (
                          <div key={user._id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                            <div>
                              <p className="font-bold text-slate-800">{user.name}</p>
                              <p className="mt-1 text-sm text-slate-500">{user.email}  {user.type}</p>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => review(user._id, "approved")} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800">Approve</button>
                              <button onClick={() => review(user._id, "rejected")} className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700">Reject</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {activeTab === "users" && (
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-bold">User Management</h2>
                  <p className="mt-1 text-sm text-slate-500">Daftar akun pengguna HouseHunt.</p>
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="p-4">User</th>
                          <th className="p-4">Phone</th>
                          <th className="p-4">Role</th>
                          <th className="p-4">Approval</th>
                          <th className="p-4">Owner Access</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users.map(user => (
                          <tr key={user._id}>
                            <td className="p-4"><p className="font-bold">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></td>
                            <td className="p-4">{user.phone}</td>
                            <td className="p-4 capitalize">{user.type}</td>
                            <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(user.approvalStatus)}`}>{user.approvalStatus}</span></td>
                            <td className="p-4">{user.type === "owner" ? <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(user.granted)}`}>{user.granted}</span> : "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {users.length === 0 && <Empty>Belum ada pengguna.</Empty>}
                  </div>
                </section>
              )}

              {activeTab === "properties" && (
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-bold">Property Management</h2>
                  <p className="mt-1 text-sm text-slate-500">Semua properti yang terdaftar.</p>
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr><th className="p-4">Property</th><th className="p-4">Owner</th><th className="p-4">Price</th><th className="p-4">Availability</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {properties.map(p => (
                          <tr key={p._id}>
                            <td className="p-4"><p className="font-bold">{p.propertyType}</p><p className="flex items-center gap-1 text-xs text-slate-500"><MapPin size={13}/>{p.propertyAddress}</p></td>
                            <td className="p-4">{p.ownerId?.name || p.ownerName || "-"}</td>
                            <td className="p-4 font-semibold">{money(p.propertyAmt)} / {p.pricePeriod || "monthly"}</td>
                            <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(p.isAvailable)}`}>{p.isAvailable}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {properties.length === 0 && <Empty>Belum ada properti.</Empty>}
                  </div>
                </section>
              )}

              {activeTab === "bookings" && (
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="text-xl font-bold">Booking Management</h2>
                  <p className="mt-1 text-sm text-slate-500">Pantau permintaan penyewaan properti.</p>
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr><th className="p-4">Renter</th><th className="p-4">Property</th><th className="p-4">Rental Period</th><th className="p-4">Amount</th><th className="p-4">Booking Status</th><th className="p-4">Payment</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {bookings.map(b => (
                          <tr key={b._id}>
                            <td className="p-4">{b.userId?.name || b.userName || "-"}</td>
                            <td className="p-4">{b.propertyId?.propertyType || "-"}</td>
                            <td className="p-4 text-xs">{b.startDate ? new Date(b.startDate).toLocaleDateString("en-US") : "-"} - {b.endDate ? new Date(b.endDate).toLocaleDateString("en-US") : "-"}</td>
                            <td className="p-4">{money(b.paymentAmount)}</td>
                            <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(b.bookingStatus)}`}>{b.bookingStatus}</span></td>
                            <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(b.paymentStatus)}`}>{b.paymentStatus || "unpaid"}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {bookings.length === 0 && <Empty>Belum ada booking.</Empty>}
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
