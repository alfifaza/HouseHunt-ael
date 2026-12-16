import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../../services/api";

const initialForm = {
  propertyTitle: "", propertyType: "House", propertyAddress: "", propertyAmt: "",
  pricePeriod: "monthly", furnishingStatus: "Unfurnished", additionalInfo: "",
  isAvailable: "Available",
};

export default function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/owner/properties")
      .then(({ data }) => {
        const property = (data.properties || []).find((item) => item._id === id);
        if (!property) throw new Error("Property not found");
        if (active) setForm({
          propertyTitle: property.propertyTitle || "",
          propertyType: property.propertyType || "House",
          propertyAddress: property.propertyAddress || "",
          propertyAmt: property.propertyAmt ?? "",
          pricePeriod: property.pricePeriod || "monthly",
          furnishingStatus: property.furnishingStatus || "Unfurnished",
          additionalInfo: property.additionalInfo || "",
          isAvailable: property.isAvailable || "Available",
        });
      })
      .catch((err) => { if (active) setError(err.response?.data?.message || err.message || "Failed to load property data"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.put(`/owner/properties/${id}`, { ...form, propertyAmt: Number(form.propertyAmt) });
      window.alert("Property updated successfully");
      navigate("/owner/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update property");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-10">Loading property...</p>;

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
        <Link to="/owner/dashboard" className="font-semibold text-emerald-700">Back to Dashboard</Link>
        <h1 className="mt-6 text-3xl font-bold">Edit Property</h1>
        <p className="mt-2 text-sm text-slate-500">Update your property information.</p>
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block text-sm font-medium">Property name<input name="propertyTitle" value={form.propertyTitle} onChange={change} required className="mt-2 w-full rounded-xl border p-3" /></label>
          <label className="block text-sm font-medium">Property type<select name="propertyType" value={form.propertyType} onChange={change} className="mt-2 w-full rounded-xl border bg-white p-3"><option>House</option><option>Apartment</option><option>Villa</option><option>Kost/Studio</option></select></label>
          <label className="block text-sm font-medium">Address<textarea name="propertyAddress" value={form.propertyAddress} onChange={change} required className="mt-2 w-full rounded-xl border p-3" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">Rental price (USD)<input type="number" min="1" name="propertyAmt" value={form.propertyAmt} onChange={change} required className="mt-2 w-full rounded-xl border p-3" /></label>
            <label className="block text-sm font-medium">Price period<select name="pricePeriod" value={form.pricePeriod} onChange={change} className="mt-2 w-full rounded-xl border bg-white p-3"><option value="daily">Per day</option><option value="monthly">Per month</option><option value="yearly">Per year</option></select></label>
          </div>
          <label className="block text-sm font-medium">Furnishing<select name="furnishingStatus" value={form.furnishingStatus} onChange={change} className="mt-2 w-full rounded-xl border bg-white p-3"><option>Furnished</option><option>Semi-Furnished</option><option>Unfurnished</option></select></label>
          <label className="block text-sm font-medium">Availability<select name="isAvailable" value={form.isAvailable} onChange={change} className="mt-2 w-full rounded-xl border bg-white p-3"><option>Available</option><option>Booked</option></select></label>
          <label className="block text-sm font-medium">Additional information<textarea name="additionalInfo" value={form.additionalInfo} onChange={change} rows={4} className="mt-2 w-full rounded-xl border p-3" /></label>
          <button disabled={saving} className="w-full rounded-xl bg-emerald-700 py-3 font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : "Save Changes"}</button>
        </form>
      </div>
    </main>
  );
}
