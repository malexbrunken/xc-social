import Link from "next/link";
import { ArrowRight, CalendarDays, Medal, MessageCircle, Users } from "lucide-react";

const features = [
  [Users,"Build the team","Rosters, membership requests, and coach-controlled access in one place."],
  [CalendarDays,"Own the schedule","Practices, races, meets, and attendance without the group-text chaos."],
  [MessageCircle,"Share the season","A running-first social feed for results, photos, encouragement, and updates."],
  [Medal,"Show the progress","Athlete profiles turn performances and personal records into a season story."],
] as const;

export default function Home() {
  return <main>
    <header className="container" style={{height:82,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <Link href="/" style={{fontWeight:900,fontSize:22,letterSpacing:"-.04em"}}>XC <span style={{color:"var(--track)"}}>SOCIAL</span></Link>
      <nav style={{display:"flex",gap:10}}><Link className="btn-secondary" href="/login">Sign in</Link><Link className="btn-primary" href="/signup">Join the pack <ArrowRight size={17}/></Link></nav>
    </header>
    <section className="container" style={{padding:"72px 0 90px",display:"grid",gridTemplateColumns:"minmax(0,1.2fr) minmax(300px,.8fr)",gap:40,alignItems:"end"}}>
      <div><p className="eyebrow">One sport. One community.</p><h1 className="display" style={{margin:"18px 0 24px"}}>The home base for every mile.</h1><p style={{fontSize:"clamp(1.1rem,2vw,1.35rem)",lineHeight:1.55,maxWidth:680,color:"var(--muted)"}}>XC Social brings runners, coaches, parents, and school programs together—from the first summer mile to the championship finish chute.</p><div style={{display:"flex",gap:12,marginTop:30,flexWrap:"wrap"}}><Link className="btn-primary" href="/signup">Create your profile <ArrowRight size={18}/></Link><a className="btn-secondary" href="#features">See how it works</a></div></div>
      <div className="card card-pad" style={{background:"#242822",color:"white",transform:"rotate(2deg)"}}><p className="eyebrow" style={{color:"#ff8c76"}}>Today’s practice</p><h2 style={{fontSize:34,lineHeight:1.05,margin:"16px 0 28px",letterSpacing:"-.04em"}}>6 × 800m<br/>at race rhythm.</h2><div style={{display:"flex",justifyContent:"space-between",borderTop:"1px solid #4a5047",paddingTop:20}}><span>6:15 AM</span><strong>18 going</strong></div></div>
    </section>
    <section id="features" style={{background:"white",borderTop:"1px solid var(--line)",borderBottom:"1px solid var(--line)",padding:"82px 0"}}><div className="container"><p className="eyebrow">Built around the season</p><h2 style={{fontSize:"clamp(2.2rem,5vw,4.6rem)",letterSpacing:"-.055em",lineHeight:.95,maxWidth:760,margin:"14px 0 48px"}}>Less coordination. More connection.</h2><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:16}}>{features.map(([Icon,title,text])=><article className="card card-pad" key={title}><Icon color="var(--track)" size={28}/><h3 style={{fontSize:21,margin:"28px 0 9px"}}>{title}</h3><p className="muted" style={{lineHeight:1.55,margin:0}}>{text}</p></article>)}</div></div></section>
    <footer className="container" style={{padding:"42px 0",display:"flex",justifyContent:"space-between",gap:20,flexWrap:"wrap"}}><strong>XC SOCIAL</strong><span className="muted">Made for the cross-country community.</span></footer>
  </main>;
}
