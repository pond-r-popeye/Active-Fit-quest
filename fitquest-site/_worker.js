// Fit Quest: online sync (D1 binding "DB", secret SYNC_KEY, optional FRIEND_KEYS "key1,key2")
// AI estimate: secret GEMINI_API_KEY (used first) or ANTHROPIC_API_KEY. Optional GEMINI_MODEL.
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
export default{async fetch(req,env){
  const url=new URL(req.url);
  if(!url.pathname.startsWith("/api/"))return env.ASSETS.fetch(req);
  const key=req.headers.get("x-key")||"",friends=(env.FRIEND_KEYS||"").split(",").map(x=>x.trim());
  if(key.length<12||!(key===env.SYNC_KEY||friends.includes(key)))return json({error:"key"},401);
  // each friend gets separate data
  const owner=key===env.SYNC_KEY?"":[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key)))].map(b=>b.toString(16).padStart(2,"0")).join("")+":";
  if(url.pathname==="/api/ai"&&req.method==="POST"){
    const {prompt,images}=await req.json();
    if(env.GEMINI_API_KEY){
      const g=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL||"gemini-3.8-flash"}:generateContent`,{method:"POST",
        headers:{"x-goog-api-key":env.GEMINI_API_KEY,"content-type":"application/json"},
        body:JSON.stringify({contents:[{parts:[...images.map(data=>({inline_data:{mime_type:"image/jpeg",data}})),{text:prompt}]}]})});
      if(!g.ok)return json({error:"ai",status:g.status,detail:(await g.text()).slice(0,200)},502);
      const o=await g.json();
      return json({text:(o.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||"").join("")});
    }
    if(!env.ANTHROPIC_API_KEY)return json({error:"no_ai"},501);
    const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",
      headers:{"x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01","content-type":"application/json"},
      body:JSON.stringify({model:"claude-sonnet-5-6",max_tokens:4000,messages:[{role:"user",content:[
        ...images.map(data=>({type:"image",source:{type:"base64",media_type:"image/jpeg",data}})),{type:"text",text:prompt}]}]})});
    if(!r.ok)return json({error:"ai",status:r.status,detail:(await r.text()).slice(0,200)},502);
    const d=await r.json();
    return json({text:d.content.filter(c=>c.type==="text").map(c=>c.text).join("")});
  }
  const k=owner+decodeURIComponent(url.pathname.slice("/api/d/".length));
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS kv(k TEXT,i INTEGER,v TEXT,PRIMARY KEY(k,i))").run();
  const del=env.DB.prepare("DELETE FROM kv WHERE k=?").bind(k);
  if(req.method==="GET"){
    const {results}=await env.DB.prepare("SELECT v FROM kv WHERE k=? ORDER BY i").bind(k).all();
    return json({v:results.length?results.map(x=>x.v).join(""):null});
  }
  if(req.method==="PUT"){
    const v=await req.text(),ins=env.DB.prepare("INSERT INTO kv VALUES(?,?,?)"),ops=[del];
    for(let i=0,n=0;i<v.length;i+=400000,n++)ops.push(ins.bind(k,n,v.slice(i,i+400000)));
    await env.DB.batch(ops);return json({ok:1});
  }
  if(req.method==="DELETE"){await del.run();return json({ok:1})}
  return json({error:"method"},405);
}};
