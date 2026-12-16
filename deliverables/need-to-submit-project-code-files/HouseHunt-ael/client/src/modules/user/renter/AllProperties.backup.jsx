import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Home, MapPin } from "lucide-react";
import api from "../../../services/api";

export default function AllProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/user/properties").then(res => setProperties(res.data.properties || [])).catch(err => console.error(err)).finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <Link to="/" className="font-bold text-emerald-700">HouseHunt</Link>
        <h1 className="mt-8 text-3xl font-bold">Explore Properties</h1>
        <p className="mt-2 text-slate-500">Find your next comfortable home.</p>
        {loading ? <p className="mt-8">Loading properties...</p> : properties.length === 0 ? <p className="mt-8 rounded-xl bg-white p-8">No properties available yet.</p> : <div className="mt-8 grid gap-6 md:grid-cols-3">{properties.map(property => <article key={property._id} className="rounded-2xl bg-white p-6 shadow-sm"><Home size={35} className="text-emerald-700"/><h2 className="mt-4 font-bold">{property.propertyType}</h2><p className="mt-2 flex gap-2 text-sm text-slate-500"><MapPin size={16}/>{property.propertyAddress}</p><p className="mt-4 text-xl font-bold text-emerald-700">${Number(property.propertyAmt).toLocaleString("en-US")}</p><p className="mt-2 text-sm text-slate-500">{property.furnishingStatus}</p><Link to={"/properties/" + property._id} className="mt-5 block rounded-xl bg-emerald-700 py-3 text-center font-semibold text-white hover:bg-emerald-800">View Details</Link></article>)}</div>}
      </div>
    </main>
  );
}