import { Link } from "react-router-dom";
import { Search, MapPin, Home as HomeIcon, ShieldCheck, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-stone-50 text-slate-800">
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <Link to="/" className="text-2xl font-bold text-emerald-700">HouseHunt</Link>
        <div className="flex items-center gap-7 text-sm font-medium">
          <a href="#home">Home</a>
          <a href="#properties">Explore Properties</a>
          <a href="#about">About Us</a>
          <Link to="/login" className="rounded-full border border-emerald-700 px-5 py-2.5 text-emerald-700">Login</Link>
          <Link to="/register" className="rounded-full bg-emerald-700 px-5 py-2.5 text-white">Sign Up</Link>
        </div>
      </nav>
      <main id="home" className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">YOUR NEXT HOME STARTS HERE</span>
            <h1 className="mt-7 text-5xl font-bold leading-tight">Find a place that feels like <span className="text-emerald-700">home.</span></h1>
            <p className="mt-6 leading-8 text-slate-500">Discover comfortable rental properties, explore different locations, and find a home that fits your lifestyle.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/properties" className="flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white">Explore Properties <ArrowRight size={18}/></Link>
              <Link to="/register" className="rounded-xl border border-slate-300 px-6 py-3 font-semibold">Get Started</Link>
            </div>
          </div>
          <div className="flex min-h-80 items-center justify-center rounded-3xl bg-emerald-100 p-10">
            <div className="text-center"><HomeIcon size={100} className="mx-auto text-emerald-700"/><p className="mt-5 text-xl font-bold text-emerald-900">Your space. Your comfort.</p><p className="mt-2 text-emerald-800">Find your place with HouseHunt</p></div>
          </div>
        </div>
        <section id="properties" className="mt-24">
          <p className="font-semibold text-emerald-700">WHY HOUSEHUNT?</p>
          <h2 className="mt-2 text-3xl font-bold">A simpler way to find your home</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-7 shadow-sm"><Search className="text-emerald-700" size={32}/><h3 className="mt-5 font-bold">Easy Property Search</h3><p className="mt-2 text-sm leading-6 text-slate-500">Find rental options based on your needs and preferences.</p></div>
            <div className="rounded-2xl bg-white p-7 shadow-sm"><MapPin className="text-emerald-700" size={32}/><h3 className="mt-5 font-bold">Explore Locations</h3><p className="mt-2 text-sm leading-6 text-slate-500">Discover properties in locations that suit your daily life.</p></div>
            <div className="rounded-2xl bg-white p-7 shadow-sm"><ShieldCheck className="text-emerald-700" size={32}/><h3 className="mt-5 font-bold">Trusted Process</h3><p className="mt-2 text-sm leading-6 text-slate-500">A clear rental process between renters and property owners.</p></div>
          </div>
        </section>
      </main>
      <footer id="about" className="bg-slate-900 px-8 py-8 text-center text-sm text-white">© 2026 HouseHunt. Find a place to call home.</footer>
    </div>
  );
}