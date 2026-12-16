import { useEffect, useState } from 'react';
import api from '../services/api';
import { MessageCircle, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PropertyChat({ propertyId, bookingId = null, ownerMode = false, renterId = null }) {
  const { user } = useAuth();
  const [messages,setMessages] = useState([]); const [body,setBody] = useState(''); const [error,setError] = useState(''); const [busy,setBusy] = useState(false);
  const base = ownerMode ? '/owner' : '/user';
  const load = async () => { try { const r=await api.get(`${base}/properties/${propertyId}/messages`,{params:{...(bookingId?{bookingId}:{}),...(renterId?{renterId}:{})}}); setMessages(r.data.messages||[]); setError(''); } catch(e){setError(e.response?.data?.message||'Unable to load the conversation.');} };
  useEffect(()=>{load();},[propertyId,bookingId,renterId]);
  const send=async(e)=>{e.preventDefault(); if(!body.trim()) return; setBusy(true); try {await api.post(`${base}/properties/${propertyId}/messages`,{body:body.trim(),...(bookingId?{bookingId}:{}),...(renterId?{renterId}:{})});setBody('');await load();}catch(e){setError(e.response?.data?.message||'Failed to send the message.');}finally{setBusy(false);}};
  return <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><h3 className="flex items-center gap-2 text-lg font-bold text-slate-900"><MessageCircle size={20}/> Chat {ownerMode?'with Renter':'with Owner'}</h3><div className="mt-4 max-h-72 space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-3">{messages.length===0?<p className="py-6 text-center text-sm text-slate-500">No messages yet. Start the conversation here.</p>:messages.map(m=><div key={m._id} className={`max-w-[85%] rounded-xl p-3 text-sm ${String(m.senderId?._id||m.senderId)===String(user?._id||user?.id) ? 'ml-auto bg-emerald-100 text-emerald-950' : 'mr-auto bg-white text-slate-800'}`}><p className="mb-1 text-xs font-semibold text-slate-500">{m.senderId?.name||'User'}</p>{m.body}<p className="mt-1 text-right text-[10px] text-slate-400">{new Date(m.createdAt).toLocaleString('en-US')}</p></div>)}</div>{error&&<p className="mt-2 text-sm text-red-600">{error}</p>}<form onSubmit={send} className="mt-3 flex gap-2"><input value={body} onChange={e=>setBody(e.target.value)} maxLength={2000} placeholder="Write a message..." className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm"/><button disabled={busy||!body.trim()} className="rounded-xl bg-emerald-700 px-4 text-white disabled:opacity-50"><Send size={18}/></button></form></section>;
}
