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
  const reserveCircle = (ids) => setItems(items.map((x)=>ids.includes(x.id)?{...x,status:"reserved"}:x));
  const toggleAccept = (id) => setItems(items.map((x)=>x.id===id?{...x,accepted:!x.accepted}:x));
  const completeCircle = (ids) => setItems(items.map((x)=>ids.includes(x.id)?{...x,status:"completed"}:x));
  const cancelCircle = (ids) => setItems(items.map((x)=>ids.includes(x.id)?{...x,status:"open",accepted:false}:x));
  return (<div className="wrap">
    <header className="header"><div className="brand"><div className="logo">SC</div><div><h1>SwapCircle</h1><div className="muted">Three-Way Item Exchange · Match, 3-User Accept &amp; Reserve</div></div></div>
      <div className="row"><button className="btn" onClick={()=>downloadCsv("swapcircle.csv", items)}>Export CSV</button><a className="btn primary" href={REPO_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></header>
    <form className="card" onSubmit={add}><h3>List Item &amp; Wanted Item</h3><div className="grid">
      <input className="input" placeholder="User name" value={user} onChange={(e)=>setUser(e.target.value)} />
      <input className="input" placeholder="Offering item" value={offers} onChange={(e)=>setOffers(e.target.value)} />
      <input className="input" placeholder="Wanted item" value={wants} onChange={(e)=>setWants(e.target.value)} />
      <button className="btn primary" type="submit">+ List</button>
    </div></form>
    <div className="card"><h3>3-Way Exchange Circles</h3>
      {circles.length===0 ? <div className="muted">Add matching A→B→C→A items to form a circle.</div> : circles.map((c)=>{
        const ids = c.members.map((m)=>m.id);
        const allAccepted = c.members.every((m)=>items.find((x)=>x.id===m.id)?.accepted);
        return (<div key={c.key} className="item">
          <div className="between"><strong>{c.members.map((m)=>m.user).join(" → ")} → {c.members[0].user}</strong>
            <div className="row">
              <button className="btn" onClick={()=>reserveCircle(ids)}>Reserve Items</button>
              <button className="btn primary" disabled={!allAccepted} onClick={()=>completeCircle(ids)}>Complete Exchange</button>
              <button className="btn danger" onClick={()=>cancelCircle(ids)}>Cancel</button>
            </div></div>
          <div className="row" style={{marginTop:8}}>{c.members.map((m)=>{ const cur = items.find((x)=>x.id===m.id); return (
            <button key={m.id} className={"btn " + (cur?.accepted?"ok":"")} onClick={()=>toggleAccept(m.id)}>{m.user}: {cur?.accepted?"Accepted ✓":"Accept Swap"}</button>
          ); })}</div>
        </div>);
      })}</div>
    <div className="card"><h3>All Listings</h3>{items.map((x)=><div key={x.id} className="item between"><div><strong>{x.user}</strong> offers <em>{x.offers}</em> · wants <em>{x.wants}</em> <span className="pill">{x.status.toUpperCase()}</span></div></div>)}</div>
    <footer className="footer"><span>SwapCircle · SHORE 5th Edition</span><a href={GITHUB_URL} target="_blank" rel="noreferrer">{GITHUB_URL}</a></footer>
  </div>);
}