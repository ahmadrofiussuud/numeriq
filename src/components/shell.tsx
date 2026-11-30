import Link from "next/link";
import { signOut } from "../app/actions";

const roles: Record<string, string> = { school: "Admin sekolah", teacher: "Guru / GPK", parent: "Orang tua" };

export function Brand() {
  return <Link className="brand" href="/"><span className="brand-icon">n</span>numeriq<span className="brand-dot">.</span></Link>;
}

export function Shell({ role, name, children }: { role: string; name: string; children: React.ReactNode }) {
  return (
    <div className="workspace">
      <aside>
        <Brand />
        <span className="eyebrow nav-label">RUANG {roles[role]?.toUpperCase()}</span>
        <nav aria-label="Menu utama">
          <Link className="nav-active" href={`/${role}`}><span aria-hidden="true">&#8962;</span><span>Beranda</span></Link>
          <a href="#children"><span aria-hidden="true">&#9675;</span><span>{role === "school" ? "Ringkasan sekolah" : "Anak & pendampingan"}</span></a>
          <a href="#access"><span aria-hidden="true">&#10003;</span><span>Akses & persetujuan</span></a>
        </nav>
        <div className="sidebar-note"><span className="small-symbol" aria-hidden="true">&bull;</span><strong>Setiap langkah berarti.</strong><p>Ruang untuk belajar sesuai ritme masing-masing.</p></div>
        <div className="profile"><span className="avatar">{name.slice(0, 1)}</span><div><strong>{name}</strong><small>{roles[role]}</small></div></div>
        <form className="signout-form" action={signOut}><button className="quiet">Keluar dari akun <span aria-hidden="true">&rarr;</span></button></form>
      </aside>
      <div className="workspace-body">
        <header><span>Ruang belajar <span className="muted">/ {roles[role]}</span></span><span className="demo-label">VERSI DEMO</span></header>
        <main id="main">{children}</main>
        <footer>NUMERIQ &middot; Dibangun untuk langkah belajar yang bermakna.<span>Versi demo</span></footer>
      </div>
    </div>
  );
}
