import express from 'express';
import session from 'express-session';
import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app=express();
const db=new Database(process.env.DB_PATH || 'world-race.sqlite');
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS countries(id TEXT PRIMARY KEY,name TEXT NOT NULL,flag TEXT NOT NULL,code TEXT NOT NULL,color TEXT NOT NULL,enabled INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS gifts(id TEXT PRIMARY KEY,name TEXT NOT NULL,emoji TEXT NOT NULL,power REAL NOT NULL,country_id TEXT NOT NULL,provider_gift_id TEXT,enabled INTEGER NOT NULL DEFAULT 1,FOREIGN KEY(country_id) REFERENCES countries(id));
CREATE TABLE IF NOT EXISTS gift_events(id INTEGER PRIMARY KEY AUTOINCREMENT,gift_id TEXT,sender TEXT,gift_name TEXT,power REAL,country_id TEXT,provider TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
`);
const initialCountries=[
['sa','Saudi Arabia','🇸🇦','KSA','#e6c84d'],['eg','Egypt','🇪🇬','EGY','#e45d50'],['ma','Morocco','🇲🇦','MAR','#e45d50'],['dz','Algeria','🇩🇿','ALG','#f0f0dc'],['br','Brazil','🇧🇷','BRA','#e9d44a'],['fr','France','🇫🇷','FRA','#6aa7ee'],['us','USA','🇺🇸','USA','#e35c59'],['ar','Argentina','🇦🇷','ARG','#83c9ef'],['de','Germany','🇩🇪','GER','#e6c84d'],['jp','Japan','🇯🇵','JPN','#e45d50'],['it','Italy','🇮🇹','ITA','#73c48b'],['tr','Turkey','🇹🇷','TUR','#e45d50']];
const initialGifts=[['rose','Rose','🌹',3,'eg'],['heart','Heart','💖',5,'sa'],['doughnut','Doughnut','🍩',7,'ma'],['rocket','Rocket','🚀',12,'br'],['crown','Crown','👑',20,'fr'],['lion','Lion','🦁',30,'us'],['gift','Gift','🎁',5,'dz'],['star','Star','⭐',5,'ar'],['sunglasses','Sunglasses','😎',7,'de'],['cap','Cap','🧢',7,'jp'],['gg','GG','🎉',10,'it'],['fireworks','Fireworks','🎆',15,'tr']];
const insertCountry=db.prepare('INSERT OR IGNORE INTO countries(id,name,flag,code,color) VALUES(?,?,?,?,?)');
initialCountries.forEach(x=>insertCountry.run(...x));
const insertGift=db.prepare('INSERT OR IGNORE INTO gifts(id,name,emoji,power,country_id) VALUES(?,?,?,?,?)');
initialGifts.forEach(x=>insertGift.run(...x));
app.use(express.json({limit:'256kb'}));
app.use(session({secret:process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:8*60*60*1000}}));
const sseClients=new Set();
function publish(event,data){const packet=`event: ${event}\\ndata: ${JSON.stringify(data)}\\n\\n`;for(const res of sseClients)res.write(packet);}
function admin(req,res,next){if(req.session?.admin)return next();res.status(401).json({error:'Admin login required'});}
app.post('/api/admin/login',(req,res)=>{const expected=process.env.ADMIN_PASSWORD;if(!expected)return res.status(503).json({error:'Set ADMIN_PASSWORD in server environment first'});if(typeof req.body?.password!=='string')return res.status(401).json({error:'Invalid password'});const supplied=Buffer.from(req.body.password);const target=Buffer.from(expected);if(supplied.length!==target.length||!crypto.timingSafeEqual(supplied,target))return res.status(401).json({error:'Invalid password'});req.session.admin=true;res.json({ok:true});});
app.post('/api/admin/logout',(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get('/api/admin/session',(req,res)=>res.json({authenticated:!!req.session?.admin}));
app.get('/api/config',(req,res)=>res.json({countries:db.prepare('SELECT id,name,flag,code,color FROM countries WHERE enabled=1 ORDER BY rowid').all(),gifts:db.prepare('SELECT id,name,emoji,power,country_id AS country,provider_gift_id FROM gifts WHERE enabled=1 ORDER BY rowid').all()}));
app.get('/api/events',(req,res)=>{res.set({'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive'});res.flushHeaders?.();res.write('event: ready\\ndata: {}\\n\\n');sseClients.add(res);req.on('close',()=>sseClients.delete(res));});
app.get('/api/admin/countries',admin,(req,res)=>res.json(db.prepare('SELECT * FROM countries ORDER BY rowid').all()));
app.post('/api/admin/countries',admin,(req,res)=>{const c=req.body||{};if(!c.id||!c.name||!c.flag||!c.code||!/^#[0-9a-f]{6}$/i.test(c.color||''))return res.status(400).json({error:'id, name, flag, code and valid hex color are required'});try{db.prepare('INSERT INTO countries(id,name,flag,code,color,enabled) VALUES(?,?,?,?,?,?)').run(String(c.id).trim().toLowerCase(),c.name,c.flag,c.code,c.color,c.enabled===false?0:1);publish('config',{});res.status(201).json({ok:true});}catch(e){res.status(409).json({error:'Country ID already exists or data is invalid'});}});
app.put('/api/admin/countries/:id',admin,(req,res)=>{const c=req.body||{};if(!c.name||!c.flag||!c.code||!/^#[0-9a-f]{6}$/i.test(c.color||''))return res.status(400).json({error:'Invalid country fields'});const r=db.prepare('UPDATE countries SET name=?,flag=?,code=?,color=?,enabled=? WHERE id=?').run(c.name,c.flag,c.code,c.color,c.enabled===false?0:1,req.params.id);if(!r.changes)return res.status(404).json({error:'Country not found'});publish('config',{});res.json({ok:true});});
app.delete('/api/admin/countries/:id',admin,(req,res)=>{const id=req.params.id;db.prepare('UPDATE countries SET enabled=0 WHERE id=?').run(id);publish('config',{});res.json({ok:true});});
app.get('/api/admin/gifts',admin,(req,res)=>res.json(db.prepare('SELECT * FROM gifts ORDER BY rowid').all()));
app.post('/api/admin/gifts',admin,(req,res)=>{const g=req.body||{};if(!g.id||!g.name||!g.emoji||!Number.isFinite(Number(g.power))||Number(g.power)<=0||!g.country_id)return res.status(400).json({error:'id, name, emoji, positive power and country are required'});try{db.prepare('INSERT INTO gifts(id,name,emoji,power,country_id,provider_gift_id,enabled) VALUES(?,?,?,?,?,?,?)').run(String(g.id).trim().toLowerCase(),g.name,g.emoji,Number(g.power),g.country_id,g.provider_gift_id||null,g.enabled===false?0:1);publish('config',{});res.status(201).json({ok:true});}catch(e){res.status(409).json({error:'Gift ID exists or country is invalid'});}});
app.put('/api/admin/gifts/:id',admin,(req,res)=>{const g=req.body||{};if(!g.name||!g.emoji||!Number.isFinite(Number(g.power))||Number(g.power)<=0||!g.country_id)return res.status(400).json({error:'Invalid gift fields'});const r=db.prepare('UPDATE gifts SET name=?,emoji=?,power=?,country_id=?,provider_gift_id=?,enabled=? WHERE id=?').run(g.name,g.emoji,Number(g.power),g.country_id,g.provider_gift_id||null,g.enabled===false?0:1,req.params.id);if(!r.changes)return res.status(404).json({error:'Gift not found'});publish('config',{});res.json({ok:true});});
app.delete('/api/admin/gifts/:id',admin,(req,res)=>{db.prepare('UPDATE gifts SET enabled=0 WHERE id=?').run(req.params.id);publish('config',{});res.json({ok:true});});
app.get('/api/admin/events',admin,(req,res)=>res.json(db.prepare('SELECT * FROM gift_events ORDER BY id DESC LIMIT 100').all()));
function normalizeGift(body){const d=body?.data||body?.event||body||{};return {giftName:d.giftName||d.gift_name||d.gift?.name||d.gift?.giftName||d.name||'',giftId:String(d.giftId||d.gift_id||d.gift?.id||d.gift?.giftId||''),sender:d.uniqueId||d.username||d.sender||d.nickname||'TikTok viewer',repeat:Math.max(1,Number(d.repeatCount||d.repeat_count||d.count||1))};}
function applyIncomingGift(body,provider){const g=normalizeGift(body);let row=g.giftId?db.prepare('SELECT * FROM gifts WHERE enabled=1 AND provider_gift_id=?').get(g.giftId):null;if(!row&&g.giftName)row=db.prepare('SELECT * FROM gifts WHERE enabled=1 AND lower(name)=lower(?)').get(g.giftName);if(!row)return {matched:false,reason:'Gift is not mapped in Admin Gift Manager',gift:g.giftName};const power=row.power*g.repeat;db.prepare('INSERT INTO gift_events(gift_id,sender,gift_name,power,country_id,provider) VALUES(?,?,?,?,?,?)').run(row.id,g.sender,g.giftName||row.name,power,row.country_id,provider);const event={giftId:row.id,giftName:row.name,emoji:row.emoji,power,countryId:row.country_id,sender:g.sender,provider};publish('gift',event);return {matched:true,event};}
app.post('/api/webhooks/tikfinity',(req,res)=>{const secret=process.env.TIKFINITY_WEBHOOK_SECRET;if(!secret)return res.status(503).json({error:'Set TIKFINITY_WEBHOOK_SECRET first'});const supplied=req.get('x-webhook-secret')||req.query.secret;if(supplied!==secret)return res.status(401).json({error:'Invalid webhook secret'});res.json(applyIncomingGift(req.body,'tikfinity'));});
app.post('/api/webhooks/direct',(req,res)=>{const secret=process.env.DIRECT_PROVIDER_SECRET;if(!secret)return res.status(503).json({error:'Set DIRECT_PROVIDER_SECRET first'});const supplied=req.get('x-webhook-secret')||req.query.secret;if(supplied!==secret)return res.status(401).json({error:'Invalid webhook secret'});res.json(applyIncomingGift(req.body,'direct-provider'));});
const port=Number(process.env.PORT||3001);
app.listen(port,()=>console.log(`WORLD RACE API listening on :${port}`));
