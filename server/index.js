import "dotenv/config";
import express from "express";
import cors from "cors";
import webpush from "web-push";
import db from "./db.js";
import {registerNumber,queryNumbers} from "./17track.js";
import path from "node:path";
import {fileURLToPath} from "node:url";
const app=express(),dir=path.dirname(fileURLToPath(import.meta.url));
app.use(cors());app.use(express.json({limit:"1mb"}));
const rows=()=>db.prepare("SELECT * FROM shipments ORDER BY updated_at DESC").all();
const normalize=row=>({number:row.number,status:row.status,lastUpdate:row.updated_at,events:db.prepare("SELECT description,location,event_time as time FROM events WHERE number=? ORDER BY id DESC LIMIT 8").all(row.number)});
app.get("/api/health",(q,s)=>s.json({ok:true}));
app.get("/api/shipments",(q,s)=>s.json({shipments:rows().map(normalize)}));
app.post("/api/shipments",async(q,s)=>{try{const number=String(q.body.number||"").trim();if(!/^[A-Za-z0-9-]{5,50}$/.test(number))return s.status(400).json({error:"Enter a valid tracking number."});if(db.prepare("SELECT number FROM shipments WHERE number=?").get(number))return s.status(409).json({error:"That tracking number is already saved."});const result=await registerNumber(number);if(result.data?.rejected?.length)return s.status(422).json({error:result.data.rejected[0].error?.message||"17TRACK rejected this number."});db.prepare("INSERT INTO shipments(number,status,updated_at) VALUES(?,?,?)").run(number,"Registered",new Date().toISOString());s.status(201).json({ok:true})}catch(e){s.status(502).json({error:e.message})}});
app.delete("/api/shipments/:number",(q,s)=>{db.prepare("DELETE FROM shipments WHERE number=?").run(q.params.number);db.prepare("DELETE FROM events WHERE number=?").run(q.params.number);s.json({ok:true})});
app.post("/api/refresh",async(q,s)=>{try{const numbers=rows().map(x=>x.number);if(!numbers.length)return s.json({ok:true});const result=await queryNumbers(numbers.slice(0,40));s.json({ok:true,result})}catch(e){s.status(502).json({error:e.message})}});
app.get("/api/push/public-key",(q,s)=>process.env.VAPID_PUBLIC_KEY?s.json({publicKey:process.env.VAPID_PUBLIC_KEY}):s.status(503).json({error:"Push notifications are not configured."}));
app.post("/api/push/subscribe",(q,s)=>{try{db.prepare("INSERT OR IGNORE INTO push_subscriptions(subscription) VALUES(?)").run(JSON.stringify(q.body.subscription));s.json({ok:true})}catch(e){s.status(400).json({error:e.message})}});
async function notify(title,body){if(!process.env.VAPID_PUBLIC_KEY||!process.env.VAPID_PRIVATE_KEY)return;webpush.setVapidDetails(process.env.VAPID_SUBJECT||"mailto:admin@example.com",process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);for(const row of db.prepare("SELECT subscription FROM push_subscriptions").all()){try{await webpush.sendNotification(JSON.parse(row.subscription),JSON.stringify({title,body}))}catch(e){if(e.statusCode===410)db.prepare("DELETE FROM push_subscriptions WHERE subscription=?").run(row.subscription)}}}
app.post("/api/webhooks/17track",async(q,s)=>{try{
 // SECURITY TODO: verify the provider's webhook signature before processing. Do not expose publicly until implemented.
 const accepted=q.body?.data?.accepted||[];
 for(const item of accepted){const number=item.number;if(!number||!db.prepare("SELECT number FROM shipments WHERE number=?").get(number))continue;const status=String(item.track?.e||item.status||"In transit"),detail=item.track?.z?.[0]||item.track_info?.latest_event||{},desc=String(detail.c||detail.description||status),loc=String(detail.z||detail.location||""),when=String(detail.a||detail.time||new Date().toISOString()),old=db.prepare("SELECT status FROM shipments WHERE number=?").get(number);db.prepare("UPDATE shipments SET status=?,updated_at=? WHERE number=?").run(status,when,number);db.prepare("INSERT INTO events(number,description,location,event_time) VALUES(?,?,?,?)").run(number,desc,loc,when);if(old.status!==status)await notify("J&T parcel update",number+": "+desc+(loc?" · "+loc:""))}
 s.sendStatus(200)
}catch(e){s.status(500).json({error:"Webhook processing failed"})}});
app.use(express.static(path.join(dir,"../dist")));app.get("*",(q,s)=>s.sendFile(path.join(dir,"../dist/index.html")));
app.listen(Number(process.env.PORT||3000),()=>console.log("J&T Tracker server listening"));
