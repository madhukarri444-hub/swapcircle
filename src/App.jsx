import React, { useEffect, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";
const SEED = [
  { id: 1, user: "Madhu", offer: "Calculator", want: "Headphones" },
  { id: 2, user: "Hemanth", offer: "Headphones", want: "Lab Coat" },
  { id: 3, user: "Nagesh", offer: "Lab Coat", want: "Calculator" },
];
export default function App() {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [user, setUser] = useState("");
  const [offer, setOffer] = useState("");
  const [want, setWant] = useState("");
  const [locked, setLocked] = useState(false);
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {} }, [items]);
  const add = (e) => {
    e.preventDefault(); if (!user.trim() || !offer.trim() || !want.trim()) return;
    setItems([...items, { id: Date.now(), user: user.trim(), offer: offer.trim(), want: want.trim() }]);
    setUser(""); setOffer(""); setWant(""); setLocked(false);
  };
  let cycle = null;
  for (const a of items) {
    const b = items.find((x) => x.offer.toLowerCase() === a.want.toLowerCase());
    if (!b || b.id === a.id) continue;
    const c = items.find((x) => x.offer.toLowerCase() === b.want.toLowerCase());
    if (c && c.want.toLowerCase() === a.offer.toLowerCase() && c.id !== a.id && c.id !== b.id) { cycle = [a, b, c]; break; }
  }
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">SC</div><div><h1>SwapCircle</h1><div className="muted">Three-Way Item Exchange &amp; Cycle Lock Engine</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("swapcircle.csv", items)}>Export CSV</button><button className="btn" onClick={()=>{setItems(SEED);setLocked(false);}}>Reset</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ?</a></div></header>
    {cycle && <div className="toast"><div><strong>3-Way Exchange Cycle Detected!</strong><div className="muted">{cycle.map((x)=>`${x.user} (${x.offer})`).join(" ? ")} ? {cycle[0].user}</div></div><button className="btn primary" onClick={()=>setLocked(true)}>{locked?"Locked ?":"Lock Cycle"}</button></div>}
    <form className="card" onSubmit={add}><h3>Post Offered &amp; Wanted Item</h3><div className="grid">
      <input className="input" placeholder="Your name" value={user} onChange={(e)=>setUser(e.target.value)} />
      <input className="input" placeholder="Offering" value={offer} onChange={(e)=>setOffer(e.target.value)} />
      <input className="input" placeholder="Wanting" value={want} onChange={(e)=>setWant(e.target.value)} />
      <button className="btn primary" type="submit">+ Add Listing</button>
    </div></form>
    <section className="grid">{items.map((x)=>(<div key={x.id} className="card" style={{marginTop:0}}><h3>{x.user}</h3><div className="muted">Offers: <strong>{x.offer}</strong></div><div className="muted">Wants: <strong>{x.want}</strong></div></div>))}</section>
    <footer className="footer"><span>SwapCircle ? SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}