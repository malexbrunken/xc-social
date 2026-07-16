/* Supabase nested relation results are runtime-shaped until generated DB types are added. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { CalendarDays, ChevronRight, Radio, Users } from "lucide-react";
import { format } from "date-fns";
import { requireProfile } from "@/lib/auth";

export default async function Dashboard() {
  const {supabase,profile}=await requireProfile();
  const [{data:posts},{data:events},{data:memberships}]=await Promise.all([
    supabase.from("posts").select("id,body,created_at,profiles!posts_author_id_fkey(display_name,role)").order("created_at",{ascending:false}).limit(4),
    supabase.from("events").select("id,title,starts_at,event_type,location,teams(name)").gte("starts_at",new Date().toISOString()).order("starts_at").limit(4),
    supabase.from("team_memberships").select("id,status,teams(id,name,school_name)").eq("user_id",profile.id).eq("status","approved"),
  ]);
  const firstName=profile.display_name.split(" ")[0];
  return <div className="stack" style={{gap:24}}><div className="page-head"><div><p className="eyebrow">Your season hub</p><h1 className="page-title" style={{margin:"8px 0 0"}}>Morning, {firstName}.</h1></div><Link className="btn-primary" href="/app/feed">Share an update</Link></div>
  <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14}}><Link href="/app/teams" className="card card-pad"><Users color="var(--track)"/><strong style={{display:"block",fontSize:30,marginTop:18}}>{memberships?.length??0}</strong><span className="muted">active teams</span></Link><Link href="/app/events" className="card card-pad"><CalendarDays color="var(--track)"/><strong style={{display:"block",fontSize:30,marginTop:18}}>{events?.length??0}</strong><span className="muted">upcoming events</span></Link><Link href="/app/feed" className="card card-pad"><Radio color="var(--track)"/><strong style={{display:"block",fontSize:30,marginTop:18}}>{posts?.length??0}</strong><span className="muted">recent updates</span></Link></section>
  <div className="grid-2"><section className="card card-pad"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}><h2 style={{margin:0,fontSize:22}}>From the feed</h2><Link href="/app/feed" className="muted">View all</Link></div><div className="stack">{posts?.length?posts.map((post:any)=><article key={post.id} style={{borderTop:"1px solid var(--line)",paddingTop:16}}><div style={{display:"flex",gap:11}}><span className="avatar">{post.profiles?.display_name?.[0]??"X"}</span><div><strong>{post.profiles?.display_name??"Runner"}</strong><p style={{lineHeight:1.5,margin:"5px 0 7px"}}>{post.body}</p><small className="muted">{format(new Date(post.created_at),"MMM d · h:mm a")}</small></div></div></article>):<Empty text="No posts yet. Be the first to share a season update."/>}</div></section>
  <aside className="card card-pad"><h2 style={{margin:"0 0 18px",fontSize:22}}>Up next</h2><div className="stack">{events?.length?events.map((event:any)=><Link href="/app/events" key={event.id} style={{display:"grid",gridTemplateColumns:"50px 1fr auto",gap:12,alignItems:"center",borderTop:"1px solid var(--line)",paddingTop:14}}><div style={{textAlign:"center",background:"#fff0ed",borderRadius:12,padding:7}}><b style={{display:"block",color:"var(--track)",fontSize:11}}>{format(new Date(event.starts_at),"MMM").toUpperCase()}</b><strong style={{fontSize:20}}>{format(new Date(event.starts_at),"d")}</strong></div><div><strong>{event.title}</strong><small className="muted" style={{display:"block",marginTop:3}}>{event.teams?.name}</small></div><ChevronRight size={17}/></Link>):<Empty text="Join a team to see practices and races."/>}</div></aside></div></div>
}
function Empty({text}:{text:string}){return <p className="muted" style={{padding:"22px 0",margin:0}}>{text}</p>}
