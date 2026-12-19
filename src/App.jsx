import React, { useEffect, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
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
    setUser(""); setOffer(""); setWant("");
  };
  let cycle = null;
  for (const a of items) {
    const b = items.find((x) => x.offer.toLowerCase() === a.want.toLowerCase());
    if (!b || b.id === a.id) continue;
    const c = items.find((x) => x.offer.toLowerCase() === b.want.toLowerCase());
    if (c && c.want.toLowerCase() === a.offer.toLowerCase() && c.id !== a.id && c.id !== b.id) { cycle = [a, b, c]; break; }
  }
  return (<div className="wrap">
    <header className="between"><div className="row"><div className="logo">SC</div><div><h1 style={{margin:0}}>SwapCircle</h1><div className="muted">Three-Way Item Exchange</div></div></div>
      <div className="row"><button className="btn" onClick={()=>{setItems(SEED);setLocked(false);}}>Reset</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ?</a></div></header>
    {cycle && <div className="card between"><div><strong>3-Way Cycle Detected!</strong><div className="muted">{cycle.map((x)=>`${x.user} (${x.offer})`).join(" ? ")} ? {cycle[0].user}</div></div><button className="btn primary" onClick={()=>setLocked(true)}>{locked?"Exchange Locked ?":"Lock Exchange"}</button></div>}
    <form className="card row" onSubmit={add}>
      <input className="input" placeholder="Your name" value={user} onChange={(e)=>setUser(e.target.value)} />
      <input className="input" placeholder="Offering" value={offer} onChange={(e)=>setOffer(e.target.value)} />
      <input className="input" placeholder="Wanting" value={want} onChange={(e)=>setWant(e.target.value)} />
      <button className="btn primary" type="submit">+ Post Listing</button>
    </form>
    <section className="grid">{items.map((x)=>(<div key={x.id} className="card"><strong>{x.user}</strong><div className="muted">Offers: {x.offer}</div><div className="muted">Wants: {x.want}</div></div>))}</section>
    <footer className="footer between"><span>SwapCircle ? SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}