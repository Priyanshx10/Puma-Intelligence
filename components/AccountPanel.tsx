"use client";
import { FormEvent, useEffect, useState } from "react";

type User = { id: string; email: string; role: string };
export default function AccountPanel() {
  const [open,setOpen]=useState(false),[register,setRegister]=useState(false),[email,setEmail]=useState(""),[password,setPassword]=useState("");
  const [user,setUser]=useState<User|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  useEffect(()=>{void fetch("/api/auth/me").then(r=>r.json()).then(v=>setUser(v.user??null)).catch(()=>setUser(null));},[]);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");
    try{const r=await fetch(register?"/api/auth/register":"/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});const v=await r.json();if(!r.ok)throw new Error(v.error??"Could not authenticate.");setUser(v.user);setPassword("");setOpen(false);}
    catch(e){setError(e instanceof Error?e.message:"Could not authenticate.");}finally{setBusy(false);}
  }
  async function logout(){await fetch("/api/auth/logout",{method:"POST"});setUser(null);setOpen(false);}
  return <div className="account-panel">
    <button className="account-trigger" type="button" onClick={()=>setOpen(v=>!v)}>{user?"ACCOUNT":"SIGN IN"}</button>
    {open&&<section className="account-popover" aria-label="Account">
      <button className="account-close" onClick={()=>setOpen(false)} aria-label="Close account panel">×</button>
      {user?<><span className="account-eyebrow">SIGNED IN</span><strong>{user.email}</strong><small>Role: {user.role}</small><button className="account-submit" onClick={()=>void logout()}>SIGN OUT</button></>
      :<><span className="account-eyebrow">{register?"CREATE DEMO ACCOUNT":"WELCOME BACK"}</span><form onSubmit={submit}>
        <label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></label>
        <label>Password<input type="password" required minLength={10} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={register?"new-password":"current-password"}/></label>
        {error&&<p className="account-error" role="alert">{error}</p>}
        <button className="account-submit" disabled={busy}>{busy?"PLEASE WAIT…":register?"CREATE ACCOUNT":"SIGN IN"}</button>
      </form><button className="account-switch" onClick={()=>{setRegister(v=>!v);setError("");}}>{register?"Already registered? Sign in":"New here? Create a demo account"}</button></>}
      <small>Demo account only. No payment details are collected.</small>
    </section>}
  </div>;
}
