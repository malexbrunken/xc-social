import { AppNav } from "@/components/app-nav";
import { requireProfile } from "@/lib/auth";
export default async function DashboardLayout({children}:{children:React.ReactNode}) { const {profile}=await requireProfile(); return <div className="app-shell"><AppNav profileId={profile.id} name={profile.display_name} role={profile.role}/><main className="app-main"><div className="app-content">{children}</div></main></div> }
