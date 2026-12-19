import React, { useEffect, useMemo, useState } from "react";
import { GITHUB_URL, REPO_URL, STORAGE_KEY } from "./config/constants";
import { downloadCsv } from "./utils/exportCsv";

const SEED = [
  { id: 1, user: "Alice", offers: "DS Textbook", wants: "OS Notes", accepted: false, status: "open" },
  { id: 2, user: "Bob", offers: "OS Notes", wants: "DBMS Guide", accepted: false, status: "open" },
  { id: 3, user: "Cara", offers: "DBMS Guide", wants: "DS Textbook", accepted: false, status: "open" },
];
export default function App() {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || SEED; } catch { return SEED; } });
  const [user, setUser] = useState(""); const [offers, setOffers] = useState(""); const [wants, setWants] = useState("");
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {} }, [items]);
  const add = (e) => { e.preventDefault(); if (!user.trim()||!offers.trim()||!wants.trim()) return;
    setItems([...items,{id:Date.now(),user:user.trim(),offers:offers.trim(),wants:wants.trim(),accepted:false,status:"open"}]); setUser(""); setOffers(""); setWants(""); };
  const circles = useMemo(() => {
    const out = [];
    for (const a of items) for (const b of items) for (const c of items) {
      if (a.id!==b.id && b.id!==c.id && a.id!==c.id && a.wants===b.offers && b.wants===c.offers && c.wants===a.offers) {
        const key = [a.id,b.id,c.id].sort().join("-");
        if (!out.some((x)=>x.key===key)) out.push({ key, members:[a,b,c] });
      }
    }
    return out;
  }, [items]);
  const reserve = (ids) => setItems(items.map((x)=>ids.includes(x.id)?{...x,status:"reserved"}:x));
  const toggleAccept = (ids, id) => setItems(items.map((x)=>{
    if (x.id!==id) return x;
    const nextAcc = !x.accepted;
    return { ...x, accepted: nextAcc, status: x.status==="open" ? "reserved" : x.status };
  }));
  const complete = (ids) => setItems(items.map((x)=>ids.includes(x.id && x.status==="reserved")?{...x,status:"completed"}:x));
  const cancel = (ids) => setItems(items.map((x)=>ids.includes(x.id)?{...x,status:"open",accepted:false}:x));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">SC</div><div><h1>SwapCircle</h1><div className="muted">3-Way Matches · Auto-Reserve on Accept &amp; Reserved Completion</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("swapcircle.csv", items)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={add}><h3>List Exchange Item</h3><div className="grid">
      <input className="input" placeholder="User" value={user} onChange={(e)=>setUser(e.target.value)} />
      <input className="input" placeholder="Offers" value={offers} onChange={(e)=>setOffers(e.target.value)} />
      <input className="input" placeholder="Wants" value={wants} onChange={(e)=>setWants(e.target.value)} />
      <button className="btn primary" type="submit">+ List</button>
    </div></form>
    <div className="card"><h3>3-Way Circles</h3>{circles.map((c)=>{
      const ids = c.members.map((m)=>m.id);
      const curMembers = c.members.map((m)=>items.find((x)=>x.id===m.id)).filter(Boolean);
      const allReserved = curMembers.every((m)=>m.status==="reserved" || m.status==="completed");
      const allAccepted = curMembers.every((m)=>m.accepted);
      return (<div key={c.key} className="item">
        <div className="between"><strong>{curMembers.map((m)=>m.user).join(" → ")} → {curMembers[0]?.user}</strong>
          <div className="row">
            <button className="btn" onClick={()=>reserve(ids)}>Reserve</button>
            <button className="btn primary" disabled={!(allAccepted && allReserved)} onClick={()=>complete(ids)}>Complete</button>
            <button className="btn danger" onClick={()=>cancel(ids)}>Cancel</button>
          </div></div>
        <div className="row" style={{marginTop:8}}>{curMembers.map((m)=><button key={m.id} className={"btn " + (m.accepted?"ok":"")} onClick={()=>toggleAccept(ids,m.id)}>{m.user}: {m.accepted?"Accepted ✓":"Accept & Reserve"}</button>)}</div>
      </div>);
    })}</div>
    <div className="card"><h3>Listings</h3>{items.map((x)=><div key={x.id} className="item between"><div><strong>{x.user}</strong> offers <em>{x.offers}</em> · wants <em>{x.wants}</em> <span className="pill">{x.status.toUpperCase()}</span></div></div>)}</div>
    <footer className="footer"><span>SwapCircle · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}