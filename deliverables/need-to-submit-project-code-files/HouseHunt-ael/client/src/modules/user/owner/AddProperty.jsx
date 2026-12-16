
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../../services/api";

export default function AddProperty() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        propertyTitle: "",
        propertyType: "House",
        propertyAddress: "",
        propertyAmt: "",
        pricePeriod: "monthly",
        furnishingStatus: "Unfurnished",
        amenities: "",
        additionalInfo: ""
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const change = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const data = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                if (key === "amenities") {
                    data.append(
                        key,
                        JSON.stringify(
                            value.split(",").map(item => item.trim()).filter(Boolean)
                        )
                    );
                } else {
                    data.append(key, value);
                }
            });

            if (image) {
                data.append("propertyImage", image);
            }

            await api.post("/owner/properties", data);

            alert("Property added successfully!");
            navigate("/owner/dashboard");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to add property. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-stone-50 px-6 py-12">
            <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
                <Link
                    to="/owner/dashboard"
                    className="text-sm font-semibold text-emerald-700"
                >
                    Back to Dashboard
                </Link>

                <h1 className="mt-6 text-3xl font-bold">Add New Property</h1>
                <p className="mt-2 text-sm text-slate-500">
                    Enter the details of your rental property.
                </p>

                {error && (
                    <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <form onSubmit={submit} className="mt-8 space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Property Name
                        </label>
                        <input
                            name="propertyTitle"
                            value={form.propertyTitle}
                            onChange={change}
                            placeholder="Example: Modern Luxury Apartment"
                            required
                            className="w-full rounded-xl border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Property Type
                        </label>
                        <select
                            name="propertyType"
                            value={form.propertyType}
                            onChange={change}
                            className="w-full rounded-xl border bg-white p-3"
                        >
                            <option>House</option>
                            <option>Apartment</option>
                            <option>Villa</option>
                            <option>Kost/Studio</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Property Address
                        </label>
                        <textarea
                            name="propertyAddress"
                            value={form.propertyAddress}
                            onChange={change}
                            required
                            rows="3"
                            className="w-full rounded-xl border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Rental Price (USD)
                        </label>
                        <input
                            type="number"
                            min="1"
                            name="propertyAmt"
                            value={form.propertyAmt}
                            onChange={change}
                            required
                            className="w-full rounded-xl border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Rental Period
                        </label>
                        <select
                            name="pricePeriod"
                            value={form.pricePeriod}
                            onChange={change}
                            className="w-full rounded-xl border bg-white p-3"
                        >
                            <option value="daily">Per Day</option>
                            <option value="monthly">Per Month</option>
                            <option value="yearly">Per Year</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Furnishing Status
                        </label>
                        <select
                            name="furnishingStatus"
                            value={form.furnishingStatus}
                            onChange={change}
                            className="w-full rounded-xl border bg-white p-3"
                        >
                            <option>Unfurnished</option>
                            <option>Semi-Furnished</option>
                            <option>Furnished</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Amenities
                        </label>
                        <input
                            name="amenities"
                            value={form.amenities}
                            onChange={change}
                            placeholder="WiFi, Parking, AC, Kitchen"
                            className="w-full rounded-xl border p-3"
                        />
                        <p className="mt-1 text-xs text-slate-400">
                            Separate each amenity with a comma.
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Additional Information
                        </label>
                        <textarea
                            name="additionalInfo"
                            value={form.additionalInfo}
                            onChange={change}
                            rows="4"
                            className="w-full rounded-xl border p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Property Image
                        </label>
                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => {
                                const file = e.target.files[0];
                                setImage(file || null);
                                setPreview(file ? URL.createObjectURL(file) : "");
                            }}
                            className="w-full rounded-xl border p-3"
                        />

                        {preview && (
                            <img
                                src={preview}
                                alt="Property preview"
                                className="mt-3 h-48 w-full rounded-xl object-cover"
                            />
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-emerald-700 py-3 font-semibold text-white disabled:opacity-50"
                    >
                        {loading ? "Submitting..." : "Add Property"}
                    </button>
                </form>
            </div>
        </main>
    );
}
