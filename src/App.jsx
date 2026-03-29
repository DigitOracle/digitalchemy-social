import { useState, useEffect } from "react"
const AK = import.meta.env.VITE_AYRSHARE_KEY||""
const CK = import.meta.env.VITE_ANTHROPIC_KEY||""
const PLATS=[{id:"linkedin",label:"LinkedIn",e:"🔷"},{id:"instagram",label:"Instagram",e:"📸"},{id:"facebook",label:"Facebook",e:"📘"},{id:"tiktok",label:"TikTok",e:"🎵"},{id:"youtube",label:"YouTube",e:"▶️"}]
const TONES=["LinkedIn — Thought Leadership","Instagram/TikTok — Punchy","Facebook/YouTube — Educational"]
const inp={width:"100%",border:"1px solid #e0e0e0",borderRadius:6,padding:"9px 12px",fontSize:14,outline:"none",background:"#fff",color:"#111",fontFamily:"inherit"}
const step={fontSize:11,fontWeight:600,color:"#999",letterSpacing:"1.5px",textTransform:"uppercase",marginBottom:12,display:"flex",alignItems:"center",gap:8}
const num={background:"#111",color:"#fff",borderRadius:4,padding:"1px 7px",fontSize:10}
const div1={borderTop:"1px solid #f0f0f0",margin:"24px 0"}
export default function App(){
  const[ok,setOk]=useState(false)
  const[url,setUrl]=useState("")
  const[topic,setTopic]=useState("")
  const[aud,setAud]=useState("")
  const[loaded,setLoaded]=useState(false)
  const[kw,setKw]=useState("")
  const[tags,setTags]=useState([])
  const[sel,setSel]=useState(new Set())
  const[caps,setCaps]=useState([])
  const[pick,setPick]=useState(null)
  const[cap,setCap]=useState("")
  const[plats,setPlats]=useState(new Set(["linkedin","instagram","facebook","tiktok","youtube"]))
  const[sched,setSched]=useState("")
  const[ld,setLd]=useState({})
  const[res,setRes]=useState(null)
  const[toast,setToast]=useState(null)
  const[cnt,setCnt]=useState(0)
  useEffect(()=>{if(AK)fetch("https://app.ayrshare.com/api/user",{headers:{Authorization:"Bearer "+AK}}).then(r=>setOk(r.ok)).catch(()=>{})},[])
  const L=(k,v)=>setLd(p=>({...p,[k]:v}))
  const T=(m,d=4000)=>{setToast(m);setTimeout(()=>setToast(null),d)}
  const btn=(on=true)=>({background:on?"#111":"#f0f0f0",color:on?"#fff":"#999",border:"none",borderRadius:6,padding:"9px 18px",fontSize:13,fontWeight:500,cursor:on?"pointer":"not-allowed",fontFamily:"inherit"})
  async function loadVid(){if(!url)return;L("v",1);await new Promise(r=>setTimeout(r,600));if(topic)setKw(topic.split(" ").slice(0,3).join(" "));setLoaded(true);L("v",0);T("Video loaded")}
  async function getTrends(){if(!kw)return;L("t",1);try{const r=await fetch("https://app.ayrshare.com/api/hashtags/recommend",{method:"POST",headers:{Authorization:"Bearer "+AK,"Content-Type":"application/json"},body:JSON.stringify({keyword:kw})});const d=await r.json();setTags((d.hashtags?.length?d.hashtags:fb(kw)).map(t=>t.startsWith("#")?t:"#"+t));T("Hashtags loaded")}catch{setTags(fb(kw));T("Suggestions loaded")}L("t",0)}
  function fb(k){const w=k.split(" ").map(x=>x[0].toUpperCase()+x.slice(1)).join("");return["#"+w,"#DigitAlchemy","#DigitalTwin","#SmartCity","#PropTech","#BIM","#UAE","#AbuDhabi","#AIinConstruction","#DigitalTransformation","#UrbanIntelligence","#IoT","#SmartBuildings","#RealEstateTech"]}
  function tg(t){setSel(p=>{const n=new Set(p);n.has(t)?n.delete(t):n.add(t);return n})}
  async function genCaps(){L("c",1);setCaps([]);setPick(null);setCap("");const t=topic||"digital transformation",a=aud||"business professionals";try{if(CK){const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:"You are a social media expert for DigitAlchemy Tech Limited in Abu Dhabi UAE. Write 3 social media captions for a HeyGen AI video about: \""+t+"\". Audience: "+a+". Caption 1: professional 150-180 words LinkedIn. Caption 2: punchy under 70 words 2 emojis Instagram/TikTok. Caption 3: educational 120-150 words Facebook/YouTube. Mention DigitAlchemy naturally. No hashtags. Return ONLY JSON array: [\"cap1\",\"cap2\",\"cap3\"]"}]})});const d=await r.json();setCaps(JSON.parse((d.content?.[0]?.text||"").replace(/```json|```/g,"").trim()))}else setCaps(["The built environment is evolving fast. At DigitAlchemy®, we've spent years at the intersection of AI, BIM, and smart infrastructure. This video breaks down what "+t+" means in practice — not as a concept, but as a deployable system that changes how your assets perform and how your teams make decisions. If you're in real estate, government, or construction, this is where to start.","🚀 "+t+" is changing everything — and DigitAlchemy® is leading the way in the UAE. Watch this. Then ask: is your organisation ready? 🏙️✨","Understanding "+t+" is no longer optional. In this video, the DigitAlchemy® team walks through a real-world implementation framework — from assessment to live deployment. We cover the tools, timelines, and measurable outcomes you should expect across real estate, government, and construction."]);T("3 captions ready")}catch(e){T("Error: "+e.message)}L("c",0)}
  function pickCap(c,i){setPick(i);setCap(c)}
  async function publish(){if(!cap||!plats.size||!url)return;L("p",1);setRes(null);const htags=[...sel].join(" "),full=cap+(htags?"\n\n"+htags:""),payload={post:full,platforms:[...plats],mediaUrls:[url]};if(sched)payload.scheduleDate=sched;try{const r=await fetch("https://app.ayrshare.com/api/post",{method:"POST",headers:{Authorization:"Bearer "+AK,"Content-Type":"application/json"},body:JSON.stringify(payload)});const d=await r.json();if(r.ok&&(d.status==="success"||d.id)){setRes({ok:true,msg:"Published to "+[...plats].join(", ")+" · ID: "+(d.id||"OK")});setCnt(p=>p+1);T("✅ Published!")}else throw new Error(d.message||JSON.stringify(d))}catch(e){setRes({ok:false,msg:e.message})}L("p",0)}
  function tgP(id){setPlats(p=>{const n=new Set(p);n.has(id)?n.delete(id):n.add(id);return n})}
  const canPub=cap&&plats.size&&url&&!ld.p
  return(<div style={{minHeight:"100vh",background:"#fff",fontFamily:"Inter,sans-serif",fontSize:14,color:"#111"}}>
    <div style={{borderBottom:"1px solid #e5e5e5",padding:"16px 32px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
      <div><div style={{fontWeight:600,fontSize:16}}>Digit<span style={{color:"#C9A84C"}}>Alchemy</span>®</div><div style={{fontSize:11,color:"#999",marginTop:2}}>Social Command Centre</div></div>
      <div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:7,height:7,borderRadius:"50%",background:ok?"#22c55e":"#ef4444"}}/><span style={{fontSize:12,color:"#666"}}>{ok?"Ayrshare connected":AK?"Connecting…":"API not configured"}</span>{cnt>0&&<span style={{marginLeft:12,fontSize:12,color:"#999"}}>{cnt} post{cnt>1?"s":""} today</span>}</div>
    </div>
    <div style={{maxWidth:860,margin:"0 auto",padding:"32px 24px 80px"}}>

      <div style={{marginBottom:32}}>
        <div style={step}><span style={num}>01</span>Video</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:12}}>
          <div><label style={{display:"block",fontSize:11,fontWeight:500,color:"#555",marginBottom:5}}>HeyGen Video URL</label><input style={inp} type="url" placeholder="https://app.heygen.com/share/…" value={url} onChange={e=>setUrl(e.target.value)}/></div>
          <div><label style={{display:"block",fontSize:11,fontWeight:500,color:"#555",marginBottom:5}}>Video Topic</label><input style={inp} placeholder="e.g. Digital Twin for Real Estate" value={topic} onChange={e=>setTopic(e.target.value)}/></div>
          <div><label style={{display:"block",fontSize:11,fontWeight:500,color:"#555",marginBottom:5}}>Target Audience</label><input style={inp} placeholder="e.g. Real estate developers, UAE government" value={aud} onChange={e=>setAud(e.target.value)}/></div>
          <div style={{display:"flex",alignItems:"flex-end"}}><button style={btn(!!url&&!ld.v)} onClick={loadVid} disabled={!url||ld.v}>{ld.v?"…":"▶"} Load Video</button></div>
        </div>
        {loaded&&<div style={{background:"#f9f9f9",border:"1px solid #e5e5e5",borderRadius:8,padding:"10px 14px",fontSize:12}}>✅ Ready · <b>{topic||"no topic set"}</b></div>}
      </div>

      <div style={div1}/>

      <div style={{marginBottom:32}}>
        <div style={step}><span style={num}>02</span>Trending Hashtags</div>
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          <input style={inp} placeholder="Keyword (auto-filled from topic)" value={kw} onChange={e=>setKw(e.target.value)}/>
          <button style={btn(!!kw&&!ld.t)} onClick={getTrends} disabled={!kw||ld.t}>{ld.t?"…":"🔍"} Get Trends</button>
        </div>
        {tags.length>0&&<><div style={{fontSize:11,color:"#999",marginBottom:8}}>Click to select</div>
        <div>{tags.map(t=><span key={t} onClick={()=>tg(t)} style={{display:"inline-flex",background:sel.has(t)?"#111":"#f5f5f5",color:sel.has(t)?"#fff":"#333",border:"1px solid "+(sel.has(t)?"#111":"#e0e0e0"),borderRadius:20,padding:"4px 10px",fontSize:12,cursor:"pointer",margin:3}}>{t}</span>)}</div>
        {sel.size>0&&<div style={{marginTop:10,fontSize:12,color:"#666"}}>Selected: <b>{[...sel].join(" ")}</b></div>}</>}
      </div>

      <div style={div1}/>

      <div style={{marginBottom:32}}>
        <div style={step}><span style={num}>03</span>Caption</div>
        <div style={{display:"flex",gap:8,marginBottom:16}}>
          <button style={btn(!ld.c)} onClick={genCaps} disabled={ld.c}>{ld.c?"Generating…":"✨ Generate 3 Captions"}</button>
          {caps.length>0&&<button style={{...btn(),background:"#fff",color:"#111",border:"1px solid #e0e0e0"}} onClick={()=>{setCaps([]);setPick(null);setCap("")}}>Clear</button>}
        </div>
        {caps.map((c,i)=><div key={i} onClick={()=>pickCap(c,i)} style={{border:"1px solid "+(pick===i?"#111":"#e5e5e5"),borderRadius:8,padding:"12px 14px",marginBottom:10,cursor:"pointer",background:pick===i?"#fafafa":"#fff"}}>
          <div style={{fontSize:10,fontWeight:600,color:"#999",letterSpacing:"1px",textTransform:"uppercase",marginBottom:5}}>{TONES[i]}</div>
          <div style={{fontSize:13,color:"#333",lineHeight:1.6}}>{c}</div>
        </div>)}
        {pick!==null&&<div style={{marginTop:12}}>
          <label style={{display:"block",fontSize:11,fontWeight:500,color:"#555",marginBottom:5}}>Edit your caption</label>
          <textarea style={{...inp,minHeight:90,resize:"vertical",lineHeight:1.5}} value={cap} onChange={e=>setCap(e.target.value)}/>
          <div style={{fontSize:11,color:"#999",marginTop:4}}>Hashtags added automatically on publish.</div>
        </div>}
      </div>

      <div style={div1}/>

      <div>
        <div style={step}><span style={num}>04</span>Platforms & Publish</div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:16}}>
          {PLATS.map(p=><div key={p.id} onClick={()=>tgP(p.id)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5,cursor:"pointer",padding:"10px 14px",border:"1px solid "+(plats.has(p.id)?"#111":"#e0e0e0"),borderRadius:8,background:plats.has(p.id)?"#fafafa":"#fff",minWidth:70}}>
            <span style={{fontSize:22}}>{p.e}</span>
            <span style={{fontSize:10,fontWeight:500,color:plats.has(p.id)?"#111":"#666"}}>{p.label}</span>
          </div>)}
        </div>
        <div style={{marginBottom:16}}><label style={{display:"block",fontSize:11,fontWeight:500,color:"#555",marginBottom:5}}>Schedule (optional — blank = post now)</label><input style={inp} placeholder="2026-04-01T09:00:00Z" value={sched} onChange={e=>setSched(e.target.value)}/></div>
        <button onClick={publish} disabled={!canPub} style={{background:canPub?"#111":"#f0f0f0",color:canPub?"#fff":"#999",border:"none",borderRadius:8,padding:"13px 28px",fontSize:15,fontWeight:600,width:"100%",cursor:canPub?"pointer":"not-allowed",fontFamily:"inherit",marginBottom:8}}>
          {ld.p?"Publishing…":"🚀 Publish Now"}
        </button>
        {!canPub&&!ld.p&&<div style={{fontSize:11,color:"#999",textAlign:"center",marginBottom:12}}>{!url?"Paste a video URL first":!cap?"Generate and select a caption first":!plats.size?"Select at least one platform":""}</div>}
        {res&&<div style={{background:res.ok?"#f0fdf4":"#fef2f2",border:"1px solid "+(res.ok?"#bbf7d0":"#fecaca"),borderRadius:8,padding:"12px 14px",fontSize:13,color:res.ok?"#166534":"#991b1b"}}>{res.ok?"✅":"❌"} {res.msg}</div>}
      </div>
    </div>
    {toast&&<div style={{position:"fixed",bottom:24,right:24,background:"#111",color:"#fff",borderRadius:8,padding:"12px 18px",fontSize:13,maxWidth:320,zIndex:9999,boxShadow:"0 4px 20px rgba(0,0,0,.15)"}}>{toast}</div>}
  </div>)
}