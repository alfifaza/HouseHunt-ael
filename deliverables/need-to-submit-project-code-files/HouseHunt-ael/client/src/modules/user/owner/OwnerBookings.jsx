import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../services/api";

export default function OwnerBookings() {
 const [bookings,setBookings]=useState([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const loadBookings=()=>{api.get("/owner/bookings").then(res=>setBookings(res.data.bookings||[])).catch(err=>setError(err.response?.data?.message||"Failed to load bookings")).finally(()=>setLoading(false));};
 useEffect(()=>{loadBookings();},[]);
 const updateStatus=async(id,status)=>{try{await api.put("/owner/bookings/"+id+"/status",{bookingStatus:status === "cancelled" ? "rejected" : status});loadBookings();}catch(err){alert(err.response?.data?.message||"Failed to update booking");}};
 return <main className="min-h-screen bg-stone-50 px-6 py-12"><div className="mx-auto max-w-5xl"><Link to="/owner/dashboard" className="font-semibold text-emerald-700">Back to Dashboard</Link><h1 className="mt-8 text-3xl font-bold">Booking Management</h1><p className="mt-2 text-slate-500">Review and manage rental requests from customers.</p>{error&&<p className="mt-5 text-red-600">{error}</p>}{loading?<p className="mt-8">Loading bookings...</p>:bookings.length===0?<p className="mt-8 rounded-xl bg-white p-8">No booking requests yet.</p>:<div className="mt-8 space-y-5">{bookings.map(b=><article key={b._id} className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-xl font-bold">{b.propertyId?.propertyTitle||"Rental Property"}</h2><p className="mt-2 text-slate-500">{b.propertyId?.propertyAddress||"Address unavailable"}</p><div className="mt-4 space-y-2 text-sm"><p>Renter: {b.userName}</p><p>Contact: {b.userContact}</p><p>Start: {new Date(b.startDate).toLocaleDateString("en-US")}</p><p>End: {new Date(b.endDate).toLocaleDateString("en-US")}</p><p>Message: {b.message||"No message"}</p><p className="font-semibold">Status: {b.bookingStatus}</p></div>{b.bookingStatus==="pending"&&<div className="mt-5 flex gap-3"><button onClick={()=>updateStatus(b._id,"confirmed")} className="rounded-lg bg-emerald-700 px-5 py-2 font-semibold text-white">Accept</button><button onClick={()=>updateStatus(b._id,"cancelled")} className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white">Reject</button></div>}</article>)}</div>}</div></main>;
}