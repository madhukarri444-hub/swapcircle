import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SEED = [
  { id: 1, owner: "A", wants: "B", offers: "Keyboard", status: "open" },
  { id: 2, owner: "B", wants: "C", offers: "Monitor", status: "open" },
  { id: 3, owner: "C", wants: "A", offers: "Headset", status: "open" },
];
export default function App() {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [owner, setOwner] = useState("D"); const [wants, setWants] = useState("A"); const [offers, setOffers] = useState("Webcam");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {} }, [items]);
  const cycles = useMemo(() => {
    const out = [];
    for (const a of items) for (const b of items) for (const c of items) {
      if (a.id!==b.id && b.id!==c.id && a.id!==c.id && a.wants===b.owner && b.wants===c.owner && c.wants===a.owner) {
        const key = [a.id,b.id,c.id].sort().join("-");
        if (!out.some((x)=>x.key===key)) out.push({ key, ids:[a.id,b.id,c.id], label: a.owner + " → " + b.owner + " → " + c.owner + " → " + a.owner });
      }
    }
    return out;
  }, [items]);
  const directPairs = useMemo(() => {
    const out = [];
    for (let i=0;i<items.length;i++) for (let j=i+1;j<items.length;j++) {
      if (items[i].wants===items[j].owner && items[j].wants===items[i].owner) out.push(items[i].owner + " ↔ " + items[j].owner);
    }
    return out;
  }, [items]);
  const add = (e) => { e.preventDefault(); if (!owner.trim()||!wants.trim()||!offers.trim()) return; setItems([{ id: Date.now(), owner: owner.trim().toUpperCase(), wants: wants.trim().toUpperCase(), offers: offers.trim(), status: "open" }, ...items]); setOffers(""); };
  const setIdsStatus = (ids, status) => setItems(items.map((x) => ids.includes(x.id) ? { ...x, status } : x));
  const remove = (id) => setItems(items.filter((x) => x.id !== id));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">SC</div><div><h1>SwapCircle</h1><div className="muted">3-Way &amp; Direct Swaps with Lock, Unlock &amp; Complete</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("swapcircle.csv", items)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={add}><h3>Post Exchange Item</h3><div className="grid">
      <input className="input" placeholder="Owner (e.g. A)" value={owner} onChange={(e)=>setOwner(e.target.value)} />
      <input className="input" placeholder="Wants from (e.g. B)" value={wants} onChange={(e)=>setWants(e.target.value)} />
      <input className="input" placeholder="Offering item" value={offers} onChange={(e)=>setOffers(e.target.value)} />
      <button className="btn primary" type="submit">+ Add</button>
    </div></form>
    <div className="card"><h3>Detected Cycles &amp; Direct Matches</h3>
      {directPairs.map((p,i)=><div key={i} className="item"><span className="pill ok">2-Way Match</span> <strong>{p}</strong></div>)}
      {cycles.map((c)=><div key={c.key} className="item between"><div><span className="pill warn">3-Way Cycle</span> <strong>{c.label}</strong></div>
        <div className="row"><button className="btn primary" onClick={()=>setIdsStatus(c.ids,"locked")}>Lock</button><button className="btn" onClick={()=>setIdsStatus(c.ids,"open")}>Unlock</button><button className="btn ok" onClick={()=>setIdsStatus(c.ids,"completed")}>Complete</button></div></div>)}</div>
    <div className="card"><h3>Listings</h3>{items.map((x)=><div key={x.id} className="item between"><div><strong>{x.owner}</strong> offers <em>{x.offers}</em> · wants from <strong>{x.wants}</strong> <span className="pill">{x.status.toUpperCase()}</span></div><button className="btn danger" onClick={()=>remove(x.id)}>Delete</button></div>)}</div>
    <footer className="footer"><span>SwapCircle · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}
