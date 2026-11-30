/* static prototype shell */
/*
import { Brand } from "../components/shell";
import "./home.css";

export default function Home() {
  return (
    <>
      <div className="public-nav">
        <Brand />
        <Link className="button secondary" href="/login">
          Masuk ke ruang belajar <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
      <main id="main" className="landing">
        <div>
          <span className="eyebrow">RUANG TUMBUH NUMERASI</span>
          <h1>Langkah kecil.<br />Pemahaman<br /><em>yang berarti.</em></h1>
          <p className="lead">Dampingi anak memahami angka melalui ruang belajar yang menghubungkan sekolah dan rumah.</p>
          <div className="hero-actions">
            <Link className="button" href="/demo/activities">Coba aktivitas belajar <span aria-hidden="true">&rarr;</span></Link>
            <Link className="button secondary" href="/login">Masuk sebagai pendamping</Link>
          </div>
          <p className="fine">Versi demo &middot; Menggunakan data sintetis</p>
        </div>
        <div className="learning-art" aria-label="Ilustrasi sepuluh bingkai dan blok bilangan">
          <span className="art-label">BANYAK CARA UNTUK MEMAHAMI</span>
          <div className="number-card">
            <small>Mari mengenal jumlah</small>
            <div className="ten-frame">{Array.from({ length: 10 }, (_, i) => <span key={i} className={i < 7 ? "filled" : ""} />)}</div>
            <div className="number-bottom"><strong>7</strong><span>Tujuh langkah,<br />satu penemuan baru.</span></div>
          </div>
          <div className="art-caption"><span aria-hidden="true">&bull;</span> Belajar sesuai ritmemu.</div>
        </div>
        <section className="value-strip">
          <div><small>01 / PAHAMI</small><h3>Mulai dari kebutuhan anak</h3></div>
          <div><small>02 / DAMPINGI</small><h3>Guru dan keluarga terhubung</h3></div>
          <div><small>03 / BERTUMBUH</small><h3>Apresiasi setiap langkah</h3></div>
        </section>
      </main>
    </>
  );
}
*/
export default function Home(){return <iframe title="NUMERIQ demo" src="/rakha/index.html" style={{width:"100vw",height:"100vh",border:0,display:"block"}}/>}
