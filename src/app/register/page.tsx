import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { api } from "../../server/supabase";
import { Brand } from "../../components/shell";
async function register(form:FormData){
 "use server";
 const origin=(await headers()).get("origin");
 const allowed=process.env.APP_ORIGIN||(process.env.VERCEL_PROJECT_PRODUCTION_URL?"https://"+process.env.VERCEL_PROJECT_PRODUCTION_URL:"http://127.0.0.1:3000");
 if(origin!==allowed) throw new Error("Origin tidak diizinkan.");
 const name=String(form.get("name")||"").trim(),email=String(form.get("email")||"").trim(),password=String(form.get("password")||"");
 if(name.length<2||name.length>80||!email.includes("@")||password.length<12||password.length>128) redirect("/register?error=validation");
 try{await api("/auth/v1/signup",undefined,{email,password,data:{display_name:name}});}catch{redirect("/register?error=service");}
 redirect("/register?sent=1");
}
export default async function Register({searchParams}:{searchParams:Promise<{error?:string;sent?:string}>}){
 const q=await searchParams;
 return <main id="main" className="login-form"><Brand/><h2>Daftar sebagai orang tua</h2><p>Buat akun pendamping. Sesi anak dibuka dari akun orang tua atau guru.</p>
 {q.sent?<div className="notice" role="status">Permintaan pendaftaran diterima. Jika email memerlukan verifikasi, periksa kotak masuk dan folder spam. Setelah verifikasi, kembali ke halaman masuk.<p><Link href="/login">Masuk ke akun</Link></p></div>:<>
 {q.error&&<div className="notice danger" role="alert">{q.error==="validation"?"Isi nama, email, dan kata sandi minimal 12 karakter.":"Pendaftaran belum berhasil. Periksa data atau coba lagi beberapa saat."}</div>}
 <form action={register}><label htmlFor="name">Nama pendamping</label><input id="name" name="name" autoComplete="name" minLength={2} maxLength={80} required/>
 <label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required/>
 <label htmlFor="password">Kata sandi (minimal 12 karakter)</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/>
 <button>Daftar</button></form></>}
 <div className="login-help"><p>Akun guru dan admin sekolah diberikan melalui pengelola sekolah. Akun baru belum terhubung dengan profil anak; gunakan undangan sekolah setelah masuk.</p></div><Link href="/login">Sudah punya akun? Masuk</Link></main>;
}