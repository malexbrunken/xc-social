import Link from "next/link";
import { CalendarDays, Home, LogOut, Medal, Radio, Users } from "lucide-react";
import { signOut } from "@/app/actions";

const links = [["/app",Home,"Home"],["/app/feed",Radio,"Feed"],["/app/teams",Users,"Teams"],["/app/events",CalendarDays,"Events"]] as const;
export function AppNav({profileId,name,role}:{profileId:string;name:string;role:string}) { return <>
  <aside className="sidebar"><Link href="/app" style={{fontSize:22,fontWeight:900,margin:"4px 10px 34px"}}>XC <span style={{color:"#ff755f"}}>SOCIAL</span></Link><nav className="stack" style={{gap:4}}>{links.map(([href,Icon,label])=><Link className="nav-link" href={href} key={href}><Icon size={19}/>{label}</Link>)}<Link className="nav-link" href={`/app/profile/${profileId}`}><Medal size={19}/>My profile</Link></nav><div style={{marginTop:"auto",borderTop:"1px solid #41463e",paddingTop:18}}><p style={{fontWeight:750,margin:"0 10px 3px"}}>{name}</p><p style={{color:"#aeb5aa",fontSize:12,textTransform:"uppercase",margin:"0 10px 14px"}}>{role.replace("_"," ")}</p><form action={signOut}><button className="nav-link" style={{width:"100%",border:0,background:"transparent"}}><LogOut size={18}/>Sign out</button></form></div></aside>
  <nav className="mobile-nav">{links.map(([href,Icon,label])=><Link href={href} key={href}><Icon size={20}/><span>{label}</span></Link>)}<Link href={`/app/profile/${profileId}`}><Medal size={20}/><span>Profile</span></Link></nav>
</> }
