import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import Link from "next/link";
import {actor,rpc} from "../../../../../server/supabase";
export default async function Result({params}:{params:Promise<{id:string}>}){
 const user=await actor();if(!user)redirect("/login");
 const {id}=await params;const token=(await cookies()).get("numeriq_child")?.value;
 if(!token)redirect("/student");
 let result:any;
 try{result=await rpc("learner_assessment_result",user.token,{p_session:id,p_token:token});}catch{redirect("/student?module_error=1");}
 return <main id="main" className="activity-page"><div className="activity-top"><Link href="/student">← Ruang anak</Link><span className="demo-label">HASIL TES</span></div><section className="activity-player"><h1>{result.title}</h1><p className="lead">Tes selesai. Ini ringkasan progres belajarmu.</p><div className="result-score"><strong>{result.correct} / {result.total}</strong><span>jawaban benar</span></div><p>{result.answered} soal sudah dijawab{result.hint_used?" dengan "+result.hint_used+" petunjuk yang dipakai":""}.</p><div className="player-footer"><Link className="button" href="/student">Kembali ke ruang anak</Link></div></section></main>;
}