import { useState, useEffect, useRef } from "react";

const API = "http://localhost:5000";

const C = {
  bg: "#F8FAFC", surface: "#FFFFFF", surfaceMuted: "#F1F5F9",
  border: "#E2E8F0", borderStrong: "#CBD5E1",
  text: "#0F172A", textMuted: "#64748B", textFaint: "#94A3B8",
  primary: "#2563EB", primaryMuted: "#EFF6FF",
  healthy: "#16A34A", healthyBg: "#F0FDF4",
  warn: "#D97706", warnBg: "#FFFBEB",
  critical: "#DC2626", criticalBg: "#FEF2F2",
  info: "#0891B2", infoBg: "#ECFEFF",
  war: "#7C3AED", warBg: "#F5F3FF",
};
const font = "'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
const mono = "'JetBrains Mono',ui-monospace,'SF Mono',Menlo,monospace";

const styles = {
  app: { minHeight:"100vh", background:C.bg, fontFamily:font, color:C.text },
  header: { background:C.surface, borderBottom:"1px solid "+C.border, padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, flexWrap:"wrap", gap:"12px" },
  headerTitle: { fontSize:"20px", fontWeight:800, color:C.text, letterSpacing:"-0.02em" },
  headerSub: { fontSize:"11px", color:C.textFaint, letterSpacing:"0.06em", marginTop:"1px", fontWeight:500 },
  headerStatus: { display:"flex", gap:"16px", alignItems:"center", flexWrap:"wrap" },
  pill: function(bg,fg){ return { display:"inline-flex", alignItems:"center", gap:"6px", padding:"5px 11px", borderRadius:"999px", background:bg, color:fg, fontSize:"12px", fontWeight:600 }; },
  statusDot: function(color){ return { width:"7px", height:"7px", borderRadius:"50%", background:color, display:"inline-block" }; },
  nav: { display:"flex", gap:"4px", padding:"0 28px", background:C.surface, borderBottom:"1px solid "+C.border, flexWrap:"wrap" },
  navBtn: function(active){ return { padding:"13px 16px", border:"none", borderBottom: active ? "2px solid "+C.primary : "2px solid transparent", background:"transparent", color: active ? C.primary : C.textMuted, cursor:"pointer", fontSize:"13px", fontWeight:600, fontFamily:font, transition:"all 0.15s", marginBottom:"-1px" }; },
  filterBtn: function(active, accent){ accent = accent || C.primary; return { padding:"7px 14px", border:"1px solid "+(active ? accent : C.border), borderRadius:"7px", background: active ? accent+"12" : C.surface, color: active ? accent : C.textMuted, cursor:"pointer", fontSize:"12px", fontWeight:600, fontFamily:font, transition:"all 0.15s" }; },
  content: { padding:"24px 28px", maxWidth:"1440px", margin:"0 auto" },
  card: { background:C.surface, border:"1px solid "+C.border, borderRadius:"12px", padding:"20px", marginBottom:"16px" },
  cardTitle: { fontSize:"13px", fontWeight:700, color:C.text, marginBottom:"14px", letterSpacing:"-0.01em" },
  grid2: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px" },
  grid4: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"14px" },
  input: { background:C.surface, border:"1px solid "+C.border, borderRadius:"8px", padding:"9px 12px", color:C.text, fontFamily:font, fontSize:"13px", width:"100%", boxSizing:"border-box", outline:"none" },
  label: { fontSize:"11px", color:C.textMuted, fontWeight:600, display:"block", marginBottom:"5px", letterSpacing:"0.02em" },
  btn: function(v){ v = v || "primary"; var m = { primary:{bg:C.primary,fg:"#fff",b:C.primary}, success:{bg:C.healthy,fg:"#fff",b:C.healthy}, danger:{bg:C.critical,fg:"#fff",b:C.critical}, warn:{bg:C.warn,fg:"#fff",b:C.warn}, ghost:{bg:C.surface,fg:C.textMuted,b:C.border}, war:{bg:C.war,fg:"#fff",b:C.war} }; var s = m[v]||m.primary; return { padding:"9px 18px", border:"1px solid "+s.b, borderRadius:"8px", background:s.bg, color:s.fg, cursor:"pointer", fontSize:"13px", fontWeight:600, fontFamily:font, transition:"all 0.15s", whiteSpace:"nowrap" }; },
  badge: function(v){ var m = { healthy:{bg:C.healthyBg,fg:C.healthy}, warn:{bg:C.warnBg,fg:C.warn}, critical:{bg:C.criticalBg,fg:C.critical}, info:{bg:C.infoBg,fg:C.info}, muted:{bg:C.surfaceMuted,fg:C.textMuted}, war:{bg:C.warBg,fg:C.war} }; var s = m[v]||m.muted; return { display:"inline-flex", alignItems:"center", gap:"4px", padding:"3px 9px", borderRadius:"6px", background:s.bg, color:s.fg, fontSize:"11px", fontWeight:700 }; },
  table: { width:"100%", borderCollapse:"collapse", fontSize:"13px" },
  th: { padding:"10px 14px", textAlign:"left", color:C.textFaint, borderBottom:"1px solid "+C.border, fontSize:"11px", fontWeight:700, letterSpacing:"0.04em", textTransform:"uppercase" },
  td: { padding:"12px 14px", borderBottom:"1px solid "+C.border, color:C.text },
  statCard: function(){ return { background:C.surface, border:"1px solid "+C.border, borderRadius:"12px", padding:"16px 18px", position:"relative", overflow:"hidden" }; },
  statAccent: function(color){ return { position:"absolute", left:0, top:0, bottom:0, width:"3px", background:color }; },
  statValue: { fontSize:"26px", fontWeight:800, color:C.text, letterSpacing:"-0.02em", lineHeight:1.1 },
  statLabel: { fontSize:"11.5px", color:C.textMuted, fontWeight:600, marginTop:"4px" },
  progressOuter: { width:"100%", height:"6px", background:C.surfaceMuted, borderRadius:"4px", overflow:"hidden" },
  progressInner: function(pct,color){ return { width:pct+"%", height:"100%", background:color, borderRadius:"4px", transition:"width 0.5s ease" }; },
};

const REGIMENTS = [
  { id:"R1", name:"Alpha Regiment", color:"#DC2626", zone:"Kashmir Border" },
  { id:"R2", name:"Bravo Regiment", color:"#D97706", zone:"Punjab Sector" },
  { id:"R3", name:"Charlie Regiment", color:"#2563EB", zone:"Arunachal Border" },
  { id:"R4", name:"Delta Regiment", color:"#16A34A", zone:"Rajasthan Desert" },
  { id:"R5", name:"Echo Regiment", color:"#9333EA", zone:"Sikkim Hills" },
];

const ZONES = [
  { id:"Z1", name:"Kashmir Border", x:28, y:18, threat:"Critical" },
  { id:"Z2", name:"Punjab Sector", x:32, y:28, threat:"High" },
  { id:"Z3", name:"Rajasthan Desert", x:22, y:42, threat:"Medium" },
  { id:"Z4", name:"Gujarat Coast", x:14, y:52, threat:"Low" },
  { id:"Z5", name:"Sikkim Hills", x:72, y:20, threat:"High" },
  { id:"Z6", name:"Arunachal Border", x:82, y:22, threat:"Critical" },
  { id:"Z7", name:"Manipur Zone", x:78, y:38, threat:"Medium" },
  { id:"Z8", name:"Andaman Sea", x:68, y:78, threat:"Low" },
];

const RANKS = ["Sepoy","Lance Naik","Naik","Havildar","Naib Subedar","Subedar","Lieutenant","Captain","Major","Colonel"];
const SOLDIER_NAMES = [
  "Arjun Singh","Vikram Rao","Suresh Kumar","Rajesh Verma","Anil Sharma","Deepak Nair","Manoj Pillai","Sanjay Gupta","Ravi Patel","Kiran Mehta",
  "Pradeep Yadav","Sunil Reddy","Ashok Joshi","Mohan Das","Rohit Tiwari","Ajay Chauhan","Nitin Mishra","Ramesh Pandey","Harish Trivedi","Dinesh Shah",
  "Bhavesh Desai","Chirag Vyas","Dhruv Lal","Elan Bose","Farhan Qureshi","Ganesh Iyer","Hemant Saxena","Ishaan Roy","Jai Malhotra","Karan Bhatia",
  "Lokesh Wagh","Manish Dube","Naresh Kapoor","Om Srivastava","Pawan Chandra","Qasim Ali","Ranjit Khanna","Samir Ghosh","Tarun Mehra","Uday Shankar",
  "Varun Dixit","Wasim Akhtar","Xavier Pereira","Yash Rathod","Zafar Khan","Abhinav Rao","Balram Sinha","Chandan Tomar","Dev Prasad","Eshwar Murthy",
  "Farooq Ahmed","Girish Patil","Hardev Singh","Irfan Shaikh","Jagdish Tiwari","Kartik Pandey","Lalit Mohan","Munna Yadav","Narayan Das","Omkar Joshi",
  "Paramjit Singh","Rajan Sharma","Santosh Kumar","Trilok Nath","Umesh Gupta","Venkat Rao","Waqar Ali","Yusuf Khan","Zubair Malik","Anand Krishnan",
  "Brijesh Mishra","Chetan Sahu","Dhanraj Bhil","Eklavya Meena","Feroze Shah","Ganpat Rao","Hitesh Patel","Indrajit Roy","Jaspal Dhillon","Kewal Singh",
  "Lakhan Singh","Madan Gopal","Neeraj Dubey","Prakash Rao","Rakesh Verma","Shyam Sundar","Tribhuvan Das","Uttam Kumar","Vimal Sharma","Yogesh Chauhan",
  "Ajit Pawar","Baldev Raj","Chander Mohan","Dilip Kumar","Eknath Shinde","Fakir Chand","Gurbachan Singh","Hukam Singh","Inderpal Singh","Jagtar Singh",
];

function randBetween(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
function randFloat(a,b){ return (Math.random()*(b-a)+a).toFixed(1); }
function randItem(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

function stdVitals() {
  return { temp: parseFloat(randFloat(97.2, 98.8)), o2: randBetween(97, 100), stress: randBetween(10, 40), hydration: randBetween(70, 95) };
}
function liveVitals() {
  return { temp: parseFloat(randFloat(97.0, 102.0)), o2: randBetween(92, 100), stress: randBetween(20, 95), hydration: randBetween(30, 95) };
}

function generateSoldiers() {
  return SOLDIER_NAMES.slice(0,100).map(function(name, i) {
    var regIdx = Math.floor(i / 20);
    var reg = REGIMENTS[regIdx];
    var zone = ZONES.find(function(z){ return z.name === reg.zone; }) || ZONES[0];
    var rank = RANKS[Math.floor(Math.random() * RANKS.length)];
    var vitals = stdVitals();
    return Object.assign({ id: "S"+String(i+1).padStart(3,"0"), name: name, rank: rank, regiment: reg.id, regimentName: reg.name, regimentColor: reg.color, zone: zone.id, zoneName: zone.name, deployed: false }, vitals);
  });
}

function vitalStatus(val, type) {
  if (type==="temp") return val > 100 ? "danger" : val > 99 ? "warn" : "ok";
  if (type==="o2") return val < 95 ? "danger" : val < 97 ? "warn" : "ok";
  if (type==="stress") return val > 75 ? "danger" : val > 55 ? "warn" : "ok";
  if (type==="hydration") return val < 40 ? "danger" : val < 60 ? "warn" : "ok";
  return "ok";
}
function vitalColor(st){ return st==="danger" ? C.critical : st==="warn" ? C.warn : C.healthy; }
function overallHealth(s) {
  var checks = [vitalStatus(s.temp,"temp"),vitalStatus(s.o2,"o2"),vitalStatus(s.stress,"stress"),vitalStatus(s.hydration,"hydration")];
  if (checks.indexOf("danger") >= 0) return "CRITICAL";
  if (checks.indexOf("warn") >= 0) return "AT_RISK";
  return "HEALTHY";
}
function statusMeta(status) {
  var s = (status||"").toUpperCase();
  if (s==="CRITICAL") return { label:"Critical", variant:"critical", color:C.critical, bg:C.criticalBg };
  if (s==="AT_RISK"||s==="CAUTION") return { label:"At Risk", variant:"warn", color:C.warn, bg:C.warnBg };
  return { label:"Healthy", variant:"healthy", color:C.healthy, bg:C.healthyBg };
}
function threatMeta(level) {
  var m = { Critical:{color:C.critical,bg:C.criticalBg}, High:{color:C.warn,bg:C.warnBg}, Medium:{color:C.info,bg:C.infoBg}, Low:{color:C.healthy,bg:C.healthyBg} };
  return m[level]||{color:C.textMuted,bg:C.surfaceMuted};
}

const INDIA_BORDER_ZONES = [
  { id:"IZ1", name:"Siachen Glacier", lat:35.42, lon:76.95, risk:"HIGH_RISK", x:20, y:12, radius:7, soldiers_zone:"Z1", desc:"LOC — Heavy military presence" },
  { id:"IZ2", name:"Wagah Border", lat:31.60, lon:74.57, risk:"HIGH_RISK", x:18, y:22, radius:5, soldiers_zone:"Z2", desc:"Punjab — Active border crossing" },
  { id:"IZ3", name:"Rajasthan Desert", lat:27.02, lon:70.91, risk:"RISK", x:14, y:38, radius:8, soldiers_zone:"Z3", desc:"Desert border — Medium surveillance" },
  { id:"IZ4", name:"Gujarat Kutch", lat:23.73, lon:68.93, risk:"NORMAL", x:12, y:52, radius:5, soldiers_zone:"Z4", desc:"Coastal border — Low alert" },
  { id:"IZ5", name:"Galwan Valley", lat:34.68, lon:78.15, risk:"HIGH_RISK", x:30, y:14, radius:8, soldiers_zone:"Z1", desc:"LAC — Extreme danger zone" },
  { id:"IZ6", name:"Doklam Plateau", lat:27.25, lon:89.08, risk:"HIGH_RISK", x:70, y:24, radius:6, soldiers_zone:"Z5", desc:"Active standoff zone" },
  { id:"IZ7", name:"Arunachal Border", lat:27.90, lon:93.60, risk:"RISK", x:82, y:22, radius:7, soldiers_zone:"Z6", desc:"Disputed territory" },
  { id:"IZ8", name:"Aksai Chin", lat:35.10, lon:79.50, risk:"HIGH_RISK", x:32, y:10, radius:9, soldiers_zone:"Z1", desc:"Occupied territory — Critical" },
  { id:"IZ9", name:"Manipur Border", lat:24.25, lon:94.27, risk:"RISK", x:84, y:38, radius:5, soldiers_zone:"Z7", desc:"Myanmar border — Insurgency risk" },
  { id:"IZ10", name:"Kashmir Valley", lat:34.08, lon:74.80, risk:"HIGH_RISK", x:22, y:18, radius:6, soldiers_zone:"Z1", desc:"Active insurgency — Maximum alert" },
  { id:"IZ11", name:"Andaman Zone", lat:11.74, lon:92.66, risk:"NORMAL", x:72, y:80, radius:5, soldiers_zone:"Z8", desc:"Maritime surveillance" },
  { id:"IZ12", name:"Bengal Border", lat:23.18, lon:88.57, risk:"RISK", x:68, y:40, radius:5, soldiers_zone:"Z7", desc:"Bangladesh border infiltration risk" },
];

const RISK_CONFIG = {
  HIGH_RISK: { color:"#DC2626", bg:"#FEF2F2", fill:"#FCA5A5", label:"High Risk", icon:"🔴" },
  RISK:      { color:"#D97706", bg:"#FFFBEB", fill:"#FCD34D", label:"Risk Zone", icon:"🟡" },
  NORMAL:    { color:"#16A34A", bg:"#F0FDF4", fill:"#BBF7D0", label:"Normal",    icon:"🟢" },
};

const EMPTY_FORM = { soldier_id:"", regiment:"R1", zone:"Z1", rank:"Sepoy", temp:"", o2:"", stress:"", hydration:"" };

function SelectedMapTab(props) {
  var soldiers = props.soldiers;
  var setSoldiers = props.setSoldiers;
  var [selectedZone, setSelectedZone] = useState(null);
  var [selectedSoldiers, setSelectedSoldiers] = useState([]);
  var [filterRisk, setFilterRisk] = useState("ALL");
  var [deployMsg, setDeployMsg] = useState(null);
  var [showMap, setShowMap] = useState(false);

  var zoneSoldiers = selectedZone ? soldiers.filter(function(s){ return s.zone === selectedZone.soldiers_zone; }) : [];

  function toggleSoldierSelect(id) {
    setSelectedSoldiers(function(prev){ return prev.indexOf(id) >= 0 ? prev.filter(function(x){ return x!==id; }) : prev.concat([id]); });
  }
  function selectAll() { setSelectedSoldiers(zoneSoldiers.map(function(s){ return s.id; })); }
  function clearSelection() { setSelectedSoldiers([]); }
  function deploySelected() {
    if (selectedSoldiers.length===0) { setDeployMsg({type:"error",text:"Select at least one soldier!"}); return; }
    var zoneName = selectedZone ? selectedZone.name : "";
    setSoldiers(function(prev){ return prev.map(function(s){ return selectedSoldiers.indexOf(s.id) >= 0 ? Object.assign({}, s, { deployed:true, deployedZone:zoneName }, liveVitals()) : s; }); });
    setDeployMsg({type:"success", text:"Deployed "+selectedSoldiers.length+" soldiers to "+zoneName+"!"});
    setSelectedSoldiers([]);
    setTimeout(function(){ setDeployMsg(null); }, 3000);
  }

  var zonesJson = JSON.stringify(INDIA_BORDER_ZONES);
  var mapScript = [
    "var map=L.map('map').setView([22.5937,80.9629],5);",
    "L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'OpenStreetMap',maxZoom:18}).addTo(map);",
    "var zones="+zonesJson+";",
    "var colors={HIGH_RISK:'#DC2626',RISK:'#D97706',NORMAL:'#16A34A'};",
    "var fills={HIGH_RISK:'#FCA5A5',RISK:'#FCD34D',NORMAL:'#BBF7D0'};",
    "zones.forEach(function(z){",
    "L.circle([z.lat,z.lon],{color:colors[z.risk],fillColor:fills[z.risk],fillOpacity:0.4,radius:z.radius*18000,weight:2}).addTo(map).bindPopup('<b>'+z.name+'</b><br>'+z.desc);",
    "L.marker([z.lat,z.lon]).addTo(map).bindTooltip(z.name);",
    "});",
  ].join('\n');

  var mapHTML = '<!DOCTYPE html><html style="height:100%;"><head><meta charset="utf-8"/><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css"/><script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"><\/script><style>html,body{margin:0;padding:0;height:100%;width:100%;}#map{width:100%;height:100%;}<\/style><\/head><body><div id="map"><\/div><scr'+'ipt>'+mapScript+'<\/scr'+'ipt><\/body><\/html>';

  return (
    <div>
      <div style={Object.assign({}, styles.card, {background:"linear-gradient(135deg,#1E3A5F11,#DC262611)"})}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <div>
            <div style={{fontSize:"15px", fontWeight:800, color:C.text}}>India Military Operations Map</div>
            <div style={{fontSize:"11.5px", color:C.textFaint, marginTop:"2px"}}>Select zone then choose soldiers to deploy</div>
          </div>
          <div style={{display:"flex", gap:"8px"}}>
            <span style={styles.badge("critical")}>High Risk: {INDIA_BORDER_ZONES.filter(function(z){return z.risk==="HIGH_RISK";}).length}</span>
            <span style={styles.badge("warn")}>Risk: {INDIA_BORDER_ZONES.filter(function(z){return z.risk==="RISK";}).length}</span>
            <span style={styles.badge("healthy")}>Normal: {INDIA_BORDER_ZONES.filter(function(z){return z.risk==="NORMAL";}).length}</span>
            <button style={styles.filterBtn(showMap)} onClick={function(){ setShowMap(function(v){return !v;}); }}>
              {showMap ? "SVG Map" : "Real Map"}
            </button>
          </div>
        </div>
      </div>

      {deployMsg && (
        <div style={{padding:"10px 14px", marginBottom:"12px", borderRadius:"8px", background:deployMsg.type==="error"?C.criticalBg:C.healthyBg, color:deployMsg.type==="error"?C.critical:C.healthy, fontSize:"13px", fontWeight:600}}>
          {deployMsg.text}
        </div>
      )}

      {showMap && (
        <div style={Object.assign({}, styles.card, {padding:0, overflow:"hidden", marginBottom:"16px"})}>
          <iframe srcDoc={mapHTML} style={{width:"100%", height:"480px", border:"none", borderRadius:"12px"}} title="India Map" />
        </div>
      )}

      {!showMap && (
        <div style={Object.assign({}, styles.card, {marginBottom:"16px"})}>
          <div style={styles.cardTitle}>India Border — Interactive SVG Map</div>
          <svg viewBox="0 0 100 100" style={{width:"100%", borderRadius:"10px", border:"1px solid "+C.border, background:"#E8F4FD"}}>
            <path d="M15,8 L28,5 L45,4 L62,6 L75,10 L85,18 L88,28 L86,40 L82,52 L76,62 L68,72 L58,82 L50,92 L42,88 L34,80 L24,70 L16,58 L10,45 L8,32 L10,20 Z" fill="#DBEAFE" stroke="#93C5FD" strokeWidth="0.8"/>
            {INDIA_BORDER_ZONES.filter(function(z){ return filterRisk==="ALL"||z.risk===filterRisk; }).map(function(z) {
              var cfg = RISK_CONFIG[z.risk];
              var isSelected = selectedZone ? selectedZone.id===z.id : false;
              var zoneSol = soldiers.filter(function(s){ return s.zone===z.soldiers_zone; });
              var deployed = zoneSol.filter(function(s){ return s.deployed; }).length;
              return (
                <g key={z.id} onClick={function(){ setSelectedZone(z); setSelectedSoldiers([]); }} style={{cursor:"pointer"}}>
                  {isSelected && <circle cx={z.x} cy={z.y} r={z.radius+3} fill={cfg.color+"22"} stroke={cfg.color} strokeWidth="0.5" strokeDasharray="2,1"/>}
                  <circle cx={z.x} cy={z.y} r={z.radius} fill={cfg.fill} fillOpacity="0.5" stroke={cfg.color} strokeWidth={isSelected?1.5:0.8}/>
                  <circle cx={z.x} cy={z.y} r="1.5" fill={cfg.color}/>
                  <text x={z.x} y={z.y-z.radius-1.5} fill={cfg.color} fontSize="2.8" fontWeight="700" textAnchor="middle">{z.name.split(" ")[0]}</text>
                  <text x={z.x} y={z.y+z.radius+3} fill="#475569" fontSize="2.5" textAnchor="middle">{zoneSol.length} sol</text>
                  {deployed>0 && <text x={z.x} y={z.y+1} fill={C.war} fontSize="2.3" textAnchor="middle" fontWeight="700">W{deployed}</text>}
                </g>
              );
            })}
          </svg>
        </div>
      )}

      <div style={{display:"flex", gap:"6px", marginBottom:"14px", flexWrap:"wrap"}}>
        {["ALL","HIGH_RISK","RISK","NORMAL"].map(function(r) {
          var cfg = RISK_CONFIG[r];
          return <button key={r} style={styles.filterBtn(filterRisk===r, cfg ? cfg.color : C.primary)} onClick={function(){ setFilterRisk(r); }}>{cfg ? cfg.icon+" "+cfg.label : "All Zones"}</button>;
        })}
      </div>

      <div style={styles.grid2}>
        <div style={{maxHeight:"420px", overflow:"auto"}}>
          {INDIA_BORDER_ZONES.filter(function(z){ return filterRisk==="ALL"||z.risk===filterRisk; }).map(function(z) {
            var cfg = RISK_CONFIG[z.risk];
            var isSelected = selectedZone ? selectedZone.id===z.id : false;
            var zoneSol = soldiers.filter(function(s){ return s.zone===z.soldiers_zone; });
            return (
              <div key={z.id} onClick={function(){ setSelectedZone(z); setSelectedSoldiers([]); }} style={{padding:"13px 15px", marginBottom:"8px", borderRadius:"10px", border:"1.5px solid "+(isSelected?cfg.color:C.border), background:isSelected?cfg.bg:C.surface, cursor:"pointer"}}>
                <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                  <div>
                    <div style={{fontWeight:700, fontSize:"13px", color:cfg.color}}>{cfg.icon} {z.name}</div>
                    <div style={{fontSize:"10.5px", color:C.textFaint, marginTop:"2px"}}>{z.desc}</div>
                    <div style={{fontSize:"10px", marginTop:"5px"}}>
                      <span style={{color:C.textMuted}}>Soldiers: {zoneSol.length}</span>
                      {zoneSol.filter(function(s){return s.deployed;}).length>0 && <span style={{color:C.war, marginLeft:"8px"}}>Deployed: {zoneSol.filter(function(s){return s.deployed;}).length}</span>}
                    </div>
                  </div>
                  <span style={styles.badge(z.risk==="HIGH_RISK"?"critical":z.risk==="RISK"?"warn":"healthy")}>{cfg.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          {!selectedZone ? (
            <div style={Object.assign({}, styles.card, {textAlign:"center", padding:"60px"})}>
              <div style={{fontSize:"40px", marginBottom:"12px"}}>🗺</div>
              <div style={{fontSize:"14px", fontWeight:700, color:C.textMuted}}>Select a Zone</div>
              <div style={{fontSize:"12px", color:C.textFaint, marginTop:"6px"}}>Click on any zone to see soldiers and deploy them</div>
            </div>
          ) : (
            <div>
              <div style={Object.assign({}, styles.card, {background:RISK_CONFIG[selectedZone.risk].bg, border:"1.5px solid "+RISK_CONFIG[selectedZone.risk].color, marginBottom:"12px"})}>
                <div style={{display:"flex", justifyContent:"space-between"}}>
                  <div>
                    <div style={{fontSize:"16px", fontWeight:800, color:RISK_CONFIG[selectedZone.risk].color}}>{RISK_CONFIG[selectedZone.risk].icon} {selectedZone.name}</div>
                    <div style={{fontSize:"11px", color:C.textMuted, marginTop:"4px"}}>{selectedZone.desc}</div>
                  </div>
                  <button style={styles.btn("ghost")} onClick={function(){ setSelectedZone(null); }}>X</button>
                </div>
              </div>
              <div style={styles.card}>
                <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"10px"}}>
                  <div style={{fontSize:"12px", fontWeight:700}}>Select soldiers to deploy</div>
                  <div style={{display:"flex", gap:"6px"}}>
                    <button style={styles.btn("ghost")} onClick={selectAll}>All</button>
                    <button style={styles.btn("ghost")} onClick={clearSelection}>Clear</button>
                  </div>
                </div>
                <div style={{maxHeight:"240px", overflow:"auto", marginBottom:"12px"}}>
                  {zoneSoldiers.length===0 ? (
                    <div style={{textAlign:"center", padding:"20px", color:C.textFaint, fontSize:"12px"}}>No soldiers in this zone</div>
                  ) : zoneSoldiers.map(function(s) {
                    var isSelected = selectedSoldiers.indexOf(s.id) >= 0;
                    var meta = statusMeta(overallHealth(s));
                    return (
                      <div key={s.id} onClick={function(){ toggleSoldierSelect(s.id); }} style={{display:"flex", alignItems:"center", gap:"10px", padding:"9px 12px", marginBottom:"5px", borderRadius:"8px", border:"1.5px solid "+(isSelected?C.war:C.border), background:isSelected?C.war+"08":C.surface, cursor:"pointer"}}>
                        <div style={{width:"18px", height:"18px", borderRadius:"4px", border:"2px solid "+(isSelected?C.war:C.border), background:isSelected?C.war:"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0}}>
                          {isSelected && <span style={{color:"#fff", fontSize:"10px"}}>✓</span>}
                        </div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:"12px", fontWeight:600}}>{s.name}</div>
                          <div style={{fontSize:"10px", color:C.textFaint}}>{s.id} · {s.rank}</div>
                        </div>
                        <span style={styles.badge(meta.variant)}>{meta.label}</span>
                      </div>
                    );
                  })}
                </div>
                <button style={Object.assign({}, styles.btn("war"), {width:"100%", padding:"12px"})} onClick={deploySelected} disabled={selectedSoldiers.length===0}>
                  Deploy {selectedSoldiers.length} soldiers to {selectedZone.name}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SoldierMiniCard(props) {
  var s = props.s; var selected = props.selected; var onToggle = props.onToggle;
  var health = overallHealth(s);
  var meta = statusMeta(health);
  return (
    <div onClick={onToggle} style={{background: selected ? C.war+"10" : C.surface, border: "1.5px solid "+(selected ? C.war : C.border), borderRadius:"10px", padding:"12px", cursor:"pointer", transition:"all 0.15s", position:"relative"}}>
      {selected && <div style={{position:"absolute", top:"8px", right:"8px", background:C.war, color:"#fff", borderRadius:"4px", padding:"1px 6px", fontSize:"9px", fontWeight:700}}>WAR</div>}
      <div style={{display:"flex", alignItems:"center", gap:"8px", marginBottom:"8px"}}>
        <div style={{width:"34px", height:"34px", borderRadius:"8px", background:s.regimentColor+"18", border:"1.5px solid "+s.regimentColor, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"11px", fontWeight:700, color:s.regimentColor, flexShrink:0}}>
          {s.name.split(" ").map(function(p){return p[0];}).slice(0,2).join("")}
        </div>
        <div style={{flex:1, minWidth:0}}>
          <div style={{fontSize:"12px", fontWeight:700, color:C.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>{s.name}</div>
          <div style={{fontSize:"10px", color:C.textFaint}}>{s.id} · {s.rank} · <span style={{color:s.regimentColor}}>{s.regiment}</span></div>
        </div>
      </div>
      <div style={{display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"4px"}}>
        {[{l:"TEMP",v:s.temp+"°",st:vitalStatus(s.temp,"temp")},{l:"O2",v:s.o2+"%",st:vitalStatus(s.o2,"o2")},{l:"STR",v:s.stress+"%",st:vitalStatus(s.stress,"stress")},{l:"HYD",v:s.hydration+"%",st:vitalStatus(s.hydration,"hydration")}].map(function(v){
          return <div key={v.l} style={{textAlign:"center"}}><div style={{fontSize:"8px", color:C.textFaint, fontWeight:600}}>{v.l}</div><div style={{fontSize:"11px", fontFamily:mono, fontWeight:700, color:vitalColor(v.st)}}>{v.v}</div></div>;
        })}
      </div>
      <div style={{marginTop:"8px"}}><span style={styles.badge(meta.variant)}>{meta.label}</span></div>
    </div>
  );
}

function AIResultPanel(props) {
  var result = props.result; var onClose = props.onClose;
  if (!result) return null;
  var meta = statusMeta(result.status);
  var dutyColor = result.duty_status && result.duty_status.indexOf("UNFIT") >= 0 ? C.critical : result.duty_status && result.duty_status.indexOf("LIMITED") >= 0 ? C.warn : C.healthy;
  return (
    <div style={{position:"fixed", top:0, left:0, right:0, bottom:0, background:"rgba(15,23,42,0.5)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:"20px"}}>
      <div style={{background:C.surface, border:"1px solid "+C.border, borderRadius:"16px", padding:"28px", maxWidth:"500px", width:"100%"}}>
        <div style={{display:"flex", alignItems:"center", gap:"14px", marginBottom:"20px"}}>
          <div style={{width:"52px", height:"52px", borderRadius:"14px", background:meta.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"24px"}}>{result.status==="CRITICAL" ? "🚨" : result.status==="AT_RISK" ? "⚠️" : "✅"}</div>
          <div>
            <div style={{fontSize:"20px", fontWeight:800, color:meta.color}}>{meta.label}</div>
            <div style={{fontSize:"12px", color:C.textFaint}}>AI confidence: {result.confidence}%</div>
          </div>
        </div>
        <div style={{marginBottom:"16px"}}>
          {[["HEALTHY",C.healthy],["AT_RISK",C.warn],["CRITICAL",C.critical]].map(function(item){
            var label=item[0]; var color=item[1];
            var pct = result.probabilities && result.probabilities[label] || 0;
            return (
              <div key={label} style={{marginBottom:"8px"}}>
                <div style={{display:"flex", justifyContent:"space-between", marginBottom:"3px"}}>
                  <span style={{fontSize:"12px", color:C.textMuted, fontWeight:600}}>{label.replace("_"," ")}</span>
                  <span style={{fontSize:"12px", fontFamily:mono, fontWeight:700}}>{pct}%</span>
                </div>
                <div style={styles.progressOuter}><div style={styles.progressInner(pct,color)} /></div>
              </div>
            );
          })}
        </div>
        {result.issues && result.issues.length > 0 && (
          <div style={{marginBottom:"14px", background:C.criticalBg, borderRadius:"10px", padding:"12px"}}>
            <div style={{fontSize:"11px", color:C.critical, fontWeight:700, marginBottom:"6px"}}>ISSUES DETECTED</div>
            {result.issues.map(function(issue,i){ return <div key={i} style={{fontSize:"12px", color:"#7F1D1D"}}>• {issue}</div>; })}
          </div>
        )}
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"16px"}}>
          <div style={{background:C.surfaceMuted, borderRadius:"10px", padding:"12px"}}>
            <div style={{fontSize:"10px", color:C.textFaint, fontWeight:700, marginBottom:"4px"}}>RECOMMENDATION</div>
            <div style={{fontSize:"12px", color:C.text, fontWeight:600}}>{result.recommendation}</div>
          </div>
          <div style={{background:C.surfaceMuted, borderRadius:"10px", padding:"12px"}}>
            <div style={{fontSize:"10px", color:C.textFaint, fontWeight:700, marginBottom:"4px"}}>DUTY STATUS</div>
            <div style={{fontSize:"12px", color:dutyColor, fontWeight:700}}>{result.duty_status}</div>
          </div>
        </div>
        {result.commander_alert && (
          <div style={{background:C.warnBg, borderRadius:"8px", padding:"10px", marginBottom:"14px", textAlign:"center"}}>
            <span style={{fontSize:"12px", color:C.warn, fontWeight:600}}>Commander alert sent</span>
          </div>
        )}
        <button style={Object.assign({}, styles.btn("primary"), {width:"100%", padding:"11px"})} onClick={onClose}>Done</button>
      </div>
    </div>
  );
}

function HealthModule(props) {
  var soldiers = props.soldiers; var setSoldiers = props.setSoldiers;
  var [activeTab, setActiveTab] = useState("warriors");
  var [search, setSearch] = useState("");
  var [regFilter, setRegFilter] = useState("ALL");
  var [form, setForm] = useState(EMPTY_FORM);
  var [submitting, setSubmitting] = useState(false);
  var [aiResult, setAiResult] = useState(null);
  var [formMsg, setFormMsg] = useState(null);
  var [aiHistory, setAiHistory] = useState([]);

  useEffect(function() {
    var iv = setInterval(function() {
      setSoldiers(function(prev){ return prev.map(function(s){
        if (!s.deployed) return s;
        return Object.assign({}, s, { temp: parseFloat(Math.max(97,Math.min(103,s.temp+(Math.random()-0.45)*0.3)).toFixed(1)), o2: Math.max(90,Math.min(100,s.o2+randBetween(-1,1))), stress: Math.max(20,Math.min(100,s.stress+randBetween(-3,4))), hydration: Math.max(25,Math.min(100,s.hydration+randBetween(-2,1))) });
      }); });
    }, 5000);
    return function(){ clearInterval(iv); };
  }, [setSoldiers]);

  var deployedSoldiers = soldiers.filter(function(s){ return s.deployed; });
  var regiments = REGIMENTS.map(function(r){ return Object.assign({}, r, { soldiers: soldiers.filter(function(s){ return s.regiment === r.id; }), deployed: soldiers.filter(function(s){ return s.regiment === r.id && s.deployed; }).length }); });
  var filtered = soldiers.filter(function(s){ var matchReg = regFilter==="ALL" || s.regiment===regFilter; var q = search.toLowerCase(); return matchReg && (!q || s.name.toLowerCase().indexOf(q)>=0 || s.id.toLowerCase().indexOf(q)>=0); });

  function toggleDeploy(id) {
    setSoldiers(function(prev){ return prev.map(function(s){ if (s.id !== id) return s; var nowDeployed = !s.deployed; return Object.assign({}, s, { deployed: nowDeployed }, nowDeployed ? liveVitals() : stdVitals()); }); });
  }
  function deployRegiment(regId) {
    var allDeployed = soldiers.filter(function(s){ return s.regiment===regId; }).every(function(s){ return s.deployed; });
    setSoldiers(function(prev){ return prev.map(function(s){ if (s.regiment !== regId) return s; var nowDeployed = !allDeployed; return Object.assign({}, s, { deployed: nowDeployed }, nowDeployed ? liveVitals() : stdVitals()); }); });
  }
  function clearAll() { setSoldiers(function(prev){ return prev.map(function(s){ return Object.assign({}, s, { deployed:false }, stdVitals()); }); }); }

  function handleVitalsSubmit() {
    var soldier_id=form.soldier_id, temp=form.temp, o2=form.o2, stress=form.stress, hydration=form.hydration;
    if (!soldier_id || !temp || !o2 || !stress || !hydration) { setFormMsg({ type:"error", text:"Please fill all fields." }); return; }
    setSubmitting(true); setFormMsg(null);
    fetch(API+"/api/vitals", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ soldier_id:soldier_id, hr:80, temp:+temp, o2:+o2, bp_sys:120, bp_dia:80, stress:+stress, hydration:+hydration }) })
      .then(function(res){ return res.json(); })
      .then(function(data){
        if (data.success) {
          setAiResult(data.prediction);
          var soldier = soldiers.find(function(s){ return s.id===soldier_id; });
          setAiHistory(function(prev){ return [{ time:new Date().toLocaleTimeString(), soldier_id:soldier_id, name:soldier ? soldier.name : soldier_id, status:data.prediction.status, confidence:data.prediction.confidence, duty:data.prediction.duty_status, rec:data.prediction.recommendation }].concat(prev.slice(0,19)); });
          setForm(EMPTY_FORM);
        } else { setFormMsg({ type:"error", text:data.error }); }
        setSubmitting(false);
      })
      .catch(function(){ setFormMsg({ type:"error", text:"Backend not reachable — run: python app.py" }); setSubmitting(false); });
  }

  var deployedCritical = deployedSoldiers.filter(function(s){ return overallHealth(s)==="CRITICAL"; }).length;
  var deployedAtRisk = deployedSoldiers.filter(function(s){ return overallHealth(s)==="AT_RISK"; }).length;
  var deployedHealthy = deployedSoldiers.filter(function(s){ return overallHealth(s)==="HEALTHY"; }).length;

  return (
    <div>
      <AIResultPanel result={aiResult} onClose={function(){ setAiResult(null); }} />
      <div style={styles.grid4}>
        <div style={styles.statCard()}><div style={styles.statAccent(C.war)} /><div style={Object.assign({}, styles.statValue, {color:C.war})}>{deployedSoldiers.length}</div><div style={styles.statLabel}>Deployed Warriors</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.healthy)} /><div style={Object.assign({}, styles.statValue, {color:C.healthy})}>{deployedHealthy}</div><div style={styles.statLabel}>Fit for Combat</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.warn)} /><div style={Object.assign({}, styles.statValue, {color:C.warn})}>{deployedAtRisk}</div><div style={styles.statLabel}>At Risk</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.critical)} /><div style={Object.assign({}, styles.statValue, {color:C.critical})}>{deployedCritical}</div><div style={styles.statLabel}>Critical</div></div>
      </div>

      <div style={{display:"flex", gap:"4px", margin:"20px 0 16px", borderBottom:"1px solid "+C.border}}>
        {[{id:"warriors",label:"Battlefield Warriors"},{id:"selectedmap",label:"Selected Map"},{id:"addsoldier",label:"Add Soldier"},{id:"vitals",label:"AI Health Predict"},{id:"history",label:"AI History ("+aiHistory.length+")"}].map(function(t){
          return <button key={t.id} style={styles.navBtn(activeTab===t.id)} onClick={function(){ setActiveTab(t.id); setFormMsg(null); }}>{t.label}</button>;
        })}
      </div>

      {activeTab==="warriors" && (
        <div>
          <div style={Object.assign({}, styles.card, {background:C.war+"06", border:"1px solid "+C.war+"30"})}>
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"14px"}}>
              <div style={{fontSize:"13px", fontWeight:700, color:C.war}}>Regiment Battle Deployment</div>
              <button style={styles.btn("ghost")} onClick={clearAll}>Clear All</button>
            </div>
            <div style={{display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:"10px"}}>
              {regiments.map(function(r){
                var allDep = r.soldiers.length > 0 && r.soldiers.every(function(s){ return s.deployed; });
                return (
                  <div key={r.id} style={{background: allDep ? r.color+"10" : C.surface, border:"1.5px solid "+(allDep ? r.color : C.border), borderRadius:"10px", padding:"12px", cursor:"pointer"}} onClick={function(){ deployRegiment(r.id); }}>
                    <div style={{display:"flex", alignItems:"center", gap:"6px", marginBottom:"8px"}}>
                      <div style={{width:"10px", height:"10px", borderRadius:"50%", background:r.color}} />
                      <span style={{fontSize:"11px", fontWeight:700, color:r.color}}>{r.name}</span>
                    </div>
                    <div style={{fontSize:"18px", fontWeight:800, color:C.text}}>{r.deployed}/{r.soldiers.length}</div>
                    <div style={{fontSize:"9px", color:C.textFaint, marginTop:"2px"}}>Deployed / Total</div>
                    {allDep && <div style={{fontSize:"9px", color:r.color, fontWeight:700, marginTop:"4px"}}>FULLY DEPLOYED</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{display:"flex", gap:"10px", flexWrap:"wrap", alignItems:"center", marginBottom:"14px"}}>
            <input style={Object.assign({}, styles.input, {maxWidth:"240px"})} placeholder="Search soldier..." value={search} onChange={function(e){ setSearch(e.target.value); }} />
            <div style={{display:"flex", gap:"6px"}}>
              <button style={styles.filterBtn(regFilter==="ALL")} onClick={function(){ setRegFilter("ALL"); }}>All</button>
              {REGIMENTS.map(function(r){ return <button key={r.id} style={styles.filterBtn(regFilter===r.id,r.color)} onClick={function(){ setRegFilter(r.id); }}>{r.id}</button>; })}
            </div>
            <span style={{fontSize:"11px", color:C.textFaint, marginLeft:"auto"}}>{deployedSoldiers.length} deployed · {soldiers.length - deployedSoldiers.length} standard</span>
          </div>

          <div style={{display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"10px"}}>
            {(regFilter==="DEPLOYED" ? soldiers.filter(function(s){return s.deployed;}) : filtered).map(function(s){
              return <SoldierMiniCard key={s.id} s={s} selected={s.deployed} onToggle={function(){ toggleDeploy(s.id); }} />;
            })}
          </div>

          {deployedSoldiers.length > 0 && (
            <div style={Object.assign({}, styles.card, {marginTop:"20px", border:"1px solid "+C.war+"30"})}>
              <div style={styles.cardTitle}>Active Warriors — Live Health Monitor</div>
              <div style={{overflowX:"auto"}}>
                <table style={styles.table}>
                  <thead><tr>{["ID","Name","Regiment","Zone","Temp","O2%","Stress%","Hydra%","Status"].map(function(h){ return <th key={h} style={styles.th}>{h}</th>; })}</tr></thead>
                  <tbody>
                    {deployedSoldiers.map(function(s){
                      var health = overallHealth(s); var meta = statusMeta(health);
                      return (
                        <tr key={s.id} style={{background: health==="CRITICAL" ? C.critical+"06" : health==="AT_RISK" ? C.warn+"05" : C.surface}}>
                          <td style={styles.td}>{s.id}</td><td style={Object.assign({}, styles.td, {fontWeight:600})}>{s.name}</td>
                          <td style={Object.assign({}, styles.td, {color:s.regimentColor, fontWeight:600})}>{s.regiment}</td>
                          <td style={Object.assign({}, styles.td, {fontSize:"11px", color:C.textFaint})}>{s.zoneName}</td>
                          <td style={Object.assign({}, styles.td, {color:vitalColor(vitalStatus(s.temp,"temp")), fontFamily:mono})}>{s.temp}</td>
                          <td style={Object.assign({}, styles.td, {color:vitalColor(vitalStatus(s.o2,"o2")), fontFamily:mono})}>{s.o2}%</td>
                          <td style={Object.assign({}, styles.td, {color:vitalColor(vitalStatus(s.stress,"stress")), fontFamily:mono})}>{s.stress}%</td>
                          <td style={Object.assign({}, styles.td, {color:vitalColor(vitalStatus(s.hydration,"hydration")), fontFamily:mono})}>{s.hydration}%</td>
                          <td style={styles.td}><span style={styles.badge(meta.variant)}>{meta.label}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab==="selectedmap" && <SelectedMapTab soldiers={soldiers} setSoldiers={setSoldiers} />}

      {activeTab==="addsoldier" && (
        <div style={Object.assign({}, styles.card, {maxWidth:"640px"})}>
          <div style={styles.cardTitle}>Add New Soldier</div>
          {formMsg && <div style={{padding:"10px 14px", marginBottom:"14px", borderRadius:"8px", background:formMsg.type==="error"?C.criticalBg:C.healthyBg, color:formMsg.type==="error"?C.critical:C.healthy, fontSize:"13px"}}>{formMsg.text}</div>}
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px"}}>
            <div><label style={styles.label}>Soldier ID *</label><input style={styles.input} placeholder="e.g. S101" value={form.soldier_id} onChange={function(e){ setForm(function(f){ return Object.assign({},f,{soldier_id:e.target.value}); }); }} /></div>
            <div><label style={styles.label}>Full Name *</label><input style={styles.input} placeholder="e.g. Ramesh Kumar" value={form.name||""} onChange={function(e){ setForm(function(f){ return Object.assign({},f,{name:e.target.value}); }); }} /></div>
            <div><label style={styles.label}>Regiment</label><select style={styles.input} value={form.regiment} onChange={function(e){ setForm(function(f){ return Object.assign({},f,{regiment:e.target.value}); }); }}>{REGIMENTS.map(function(r){ return <option key={r.id} value={r.id}>{r.id} — {r.name}</option>; })}</select></div>
            <div><label style={styles.label}>Rank</label><select style={styles.input} value={form.rank} onChange={function(e){ setForm(function(f){ return Object.assign({},f,{rank:e.target.value}); }); }}>{RANKS.map(function(r){ return <option key={r} value={r}>{r}</option>; })}</select></div>
            <div><label style={styles.label}>Zone</label><select style={styles.input} value={form.zone} onChange={function(e){ setForm(function(f){ return Object.assign({},f,{zone:e.target.value}); }); }}>{ZONES.map(function(z){ return <option key={z.id} value={z.id}>{z.name}</option>; })}</select></div>
          </div>
          <div style={{display:"flex", gap:"10px", marginTop:"16px"}}>
            <button style={styles.btn("success")} onClick={function(){
              if (!form.soldier_id || !form.name) { setFormMsg({type:"error",text:"ID and Name required!"}); return; }
              var reg = REGIMENTS.find(function(r){return r.id===form.regiment;})||REGIMENTS[0];
              var zone = ZONES.find(function(z){return z.id===form.zone;})||ZONES[0];
              setSoldiers(function(prev){ return prev.concat([Object.assign({id:form.soldier_id, name:form.name, rank:form.rank||"Sepoy", regiment:reg.id, regimentName:reg.name, regimentColor:reg.color, zone:zone.id, zoneName:zone.name, deployed:false}, stdVitals())]); });
              setFormMsg({type:"success", text:form.name+" added!"});
              setForm(EMPTY_FORM);
            }}>Save Soldier</button>
            <button style={styles.btn("ghost")} onClick={function(){ setForm(EMPTY_FORM); setFormMsg(null); }}>Reset</button>
          </div>
        </div>
      )}

      {activeTab==="vitals" && (
        <div style={Object.assign({}, styles.card, {maxWidth:"600px"})}>
          <div style={styles.cardTitle}>AI Health Prediction</div>
          {formMsg && <div style={{padding:"10px 14px", marginBottom:"14px", borderRadius:"8px", background:formMsg.type==="error"?C.criticalBg:C.healthyBg, color:formMsg.type==="error"?C.critical:C.healthy, fontSize:"13px"}}>{formMsg.text}</div>}
          <div style={{marginBottom:"14px"}}>
            <label style={styles.label}>Soldier ID *</label>
            <div style={{display:"flex", gap:"8px"}}>
              <input style={Object.assign({}, styles.input, {maxWidth:"160px"})} placeholder="e.g. S001" value={form.soldier_id} onChange={function(e){ setForm(function(f){ return Object.assign({},f,{soldier_id:e.target.value}); }); }} />
              <select style={styles.input} onChange={function(e){ setForm(function(f){ return Object.assign({},f,{soldier_id:e.target.value}); }); }}>
                <option value="">— pick deployed warrior —</option>
                {deployedSoldiers.map(function(s){ return <option key={s.id} value={s.id}>{s.id} — {s.name}</option>; })}
              </select>
            </div>
          </div>
          <div style={{display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:"12px", marginBottom:"16px"}}>
            {[{key:"temp",label:"Temperature",ph:"97-102",unit:"F"},{key:"o2",label:"Oxygen",ph:"90-100",unit:"%"},{key:"stress",label:"Stress",ph:"0-100",unit:"%"},{key:"hydration",label:"Hydration",ph:"0-100",unit:"%"}].map(function(item){
              return (
                <div key={item.key}>
                  <label style={styles.label}>{item.label}</label>
                  <div style={{position:"relative"}}>
                    <input style={Object.assign({}, styles.input, {paddingRight:"36px"})} type="number" placeholder={item.ph} value={form[item.key]} onChange={function(e){ var val=e.target.value; setForm(function(f){ var n={}; n[item.key]=val; return Object.assign({},f,n); }); }} />
                    <span style={{position:"absolute", right:"8px", top:"50%", transform:"translateY(-50%)", fontSize:"10px", color:C.textFaint}}>{item.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{display:"flex", gap:"10px"}}>
            <button style={styles.btn("primary")} onClick={handleVitalsSubmit} disabled={submitting}>{submitting ? "Analyzing..." : "Analyze with AI"}</button>
            <button style={styles.btn("ghost")} onClick={function(){ setForm(EMPTY_FORM); setFormMsg(null); }}>Reset</button>
          </div>
        </div>
      )}

      {activeTab==="history" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>AI Prediction History</div>
          {aiHistory.length===0 && <div style={{textAlign:"center", padding:"40px", color:C.textFaint}}>No predictions yet.</div>}
          {aiHistory.length>0 && (
            <table style={styles.table}>
              <thead><tr>{["Time","Soldier","Status","Confidence","Duty","Recommendation"].map(function(h){ return <th key={h} style={styles.th}>{h}</th>; })}</tr></thead>
              <tbody>{aiHistory.map(function(h,i){
                var m = statusMeta(h.status);
                return (
                  <tr key={i} style={{background: i%2===0 ? C.surface : C.surfaceMuted}}>
                    <td style={Object.assign({}, styles.td, {fontSize:"11px", color:C.textFaint})}>{h.time}</td>
                    <td style={styles.td}><div style={{fontWeight:600}}>{h.name}</div><div style={{fontSize:"10px", color:C.textFaint}}>{h.soldier_id}</div></td>
                    <td style={styles.td}><span style={styles.badge(m.variant)}>{m.label}</span></td>
                    <td style={Object.assign({}, styles.td, {fontFamily:mono, fontWeight:700, color:m.color})}>{h.confidence}%</td>
                    <td style={Object.assign({}, styles.td, {fontSize:"11px", fontWeight:600})}>{h.duty}</td>
                    <td style={Object.assign({}, styles.td, {fontSize:"11px", color:C.textMuted})}>{h.rec}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

const GESTURES = [
  {id:1,code:"MOVE-FWD",label:"Move Forward",icon:"⬆️",category:"MOVEMENT",desc:"Advance",fingers:"4 fingers"},
  {id:2,code:"HALT",label:"Halt",icon:"✋",category:"MOVEMENT",desc:"Stop",fingers:"5 fingers"},
  {id:3,code:"RETREAT",label:"Retreat",icon:"⬇️",category:"MOVEMENT",desc:"Fall back",fingers:"Thumb"},
  {id:4,code:"OPEN-FIRE",label:"Open Fire",icon:"🔥",category:"COMBAT",desc:"Engage",fingers:"Closed fist"},
  {id:5,code:"CEASEFIRE",label:"Cease Fire",icon:"🛑",category:"COMBAT",desc:"Stop firing",fingers:"Open palm"},
  {id:6,code:"COVER",label:"Take Cover",icon:"🛡️",category:"COMBAT",desc:"Defensive position",fingers:"2 fingers V"},
  {id:7,code:"MINE",label:"Mine Detected",icon:"💣",category:"DANGER",desc:"Landmine",fingers:"Thumb+Pinky"},
  {id:8,code:"SNIPER",label:"Sniper Alert",icon:"🎯",category:"DANGER",desc:"Sniper nearby",fingers:"Index finger"},
  {id:9,code:"DRONE",label:"Hostile Drone",icon:"🚁",category:"DANGER",desc:"Enemy drone",fingers:"Rotate hand"},
  {id:10,code:"MEDIC",label:"Medic Needed",icon:"🏥",category:"INFO",desc:"Medical help",fingers:"M shape"},
  {id:11,code:"CLEAR",label:"Area Clear",icon:"✅",category:"INFO",desc:"Zone safe",fingers:"OK sign"},
  {id:12,code:"ENEMY",label:"Enemy Spotted",icon:"👁️",category:"INFO",desc:"Hostile contact",fingers:"V to eyes"},
];

function GestureModule(props) {
  var deployedSoldiers = props.deployedSoldiers;
  var [cameraOn, setCameraOn] = useState(false);
  var [catFilter, setCatFilter] = useState("ALL");
  var [selectedGesture, setSelectedGesture] = useState(null);
  var [detectedGesture, setDetectedGesture] = useState(null);
  var [target, setTarget] = useState("ALL");
  var [signalLog, setSignalLog] = useState([]);
  var [cameraError, setCameraError] = useState("");
  var [detecting, setDetecting] = useState(false);
  var videoRef = useRef(null);
  var streamRef = useRef(null);
  var detectRef = useRef(null);
  var catColors = {MOVEMENT:C.primary,COMBAT:C.critical,DANGER:C.warn,INFO:C.healthy};

  function startCamera() {
    setCameraError("");
    navigator.mediaDevices.getUserMedia({video:true}).then(function(stream){
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOn(true);
      setDetecting(true);
      detectRef.current = setInterval(function(){
        var g = randItem(GESTURES);
        setDetectedGesture(g);
        setSelectedGesture(g.id);
      }, 3000);
    }).catch(function(){ setCameraError("Camera access denied."); });
  }
  function stopCamera() {
    if (streamRef.current) streamRef.current.getTracks().forEach(function(t){t.stop();});
    if (detectRef.current) clearInterval(detectRef.current);
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false); setDetecting(false); setDetectedGesture(null);
  }
  useEffect(function(){ return function(){ if (streamRef.current) streamRef.current.getTracks().forEach(function(t){t.stop();}); if (detectRef.current) clearInterval(detectRef.current); }; }, []);

  function sendSignal() {
    if (!selectedGesture) return;
    var g = GESTURES.find(function(x){return x.id===selectedGesture;});
    var t = target==="ALL" ? "All "+deployedSoldiers.length+" warriors" : (deployedSoldiers.find(function(s){return s.id===target;}) || {name:target}).name;
    setSignalLog(function(prev){ return [{time:new Date().toLocaleTimeString(),gesture:g,target:t,type:target==="ALL"?"broadcast":"individual"}].concat(prev.slice(0,14)); });
    setSelectedGesture(null); setDetectedGesture(null);
  }
  var filtered = GESTURES.filter(function(g){ return catFilter==="ALL"||g.category===catFilter; });

  if (deployedSoldiers.length===0) return <div style={Object.assign({},styles.card,{textAlign:"center",padding:"60px"})}><div style={{fontSize:"40px",marginBottom:"16px"}}>✋</div><div style={{fontSize:"16px",fontWeight:700,color:C.textMuted}}>No Warriors Deployed</div></div>;

  return (
    <div style={styles.grid2}>
      <div>
        <div style={Object.assign({},styles.card,{marginBottom:"16px"})}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px"}}>
            <div style={styles.cardTitle}>Camera — Gesture Detection</div>
            {!cameraOn ? <button style={styles.btn("primary")} onClick={startCamera}>Start Camera</button> : <button style={styles.btn("danger")} onClick={stopCamera}>Stop Camera</button>}
          </div>
          {cameraError && <div style={{color:C.critical,fontSize:"12px",marginBottom:"10px",padding:"10px",background:C.criticalBg,borderRadius:"8px"}}>{cameraError}</div>}
          <div style={{borderRadius:"10px",overflow:"hidden",background:"#0a0a0a",aspectRatio:"16/9",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
            {cameraOn ? (
              <div style={{width:"100%",height:"100%",position:"relative"}}>
                <video ref={videoRef} autoPlay playsInline muted style={{width:"100%",height:"100%",objectFit:"cover",transform:"scaleX(-1)"}} />
                <div style={{position:"absolute",top:0,left:0,right:0,bottom:0,pointerEvents:"none"}}>
                  <div style={{position:"absolute",top:"20%",left:"25%",width:"50%",height:"60%",border:"2px solid "+(detectedGesture?C.healthy:"#ffffff44"),borderRadius:"8px"}}>
                    {detectedGesture && <div style={{position:"absolute",top:"-28px",left:0,background:C.healthy,color:"#fff",padding:"3px 10px",borderRadius:"6px",fontSize:"11px",fontWeight:700}}>{detectedGesture.label} detected</div>}
                  </div>
                  <div style={{position:"absolute",bottom:0,left:0,right:0,background:"rgba(0,0,0,0.6)",padding:"8px 12px",display:"flex",alignItems:"center",gap:"10px"}}>
                    <div style={{width:"8px",height:"8px",borderRadius:"50%",background:detecting?C.healthy:C.critical}} />
                    <span style={{color:"#fff",fontSize:"11px"}}>Scanning for gestures...</span>
                    {detectedGesture && <span style={{color:C.healthy,fontSize:"11px",marginLeft:"auto"}}>{detectedGesture.icon} {detectedGesture.code}</span>}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{color:"#666",fontSize:"13px",textAlign:"center",padding:"20px"}}><div style={{fontSize:"40px",marginBottom:"12px"}}>📷</div><div>Click Start Camera</div></div>
            )}
          </div>
        </div>
        <div style={styles.card}>
          <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"12px"}}>
            {["ALL","MOVEMENT","COMBAT","DANGER","INFO"].map(function(c){ return <button key={c} style={styles.filterBtn(catFilter===c,catColors[c]||C.primary)} onClick={function(){setCatFilter(c);}}>{c}</button>; })}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"8px",maxHeight:"320px",overflow:"auto"}}>
            {filtered.map(function(g){ return (
              <div key={g.id} onClick={function(){setSelectedGesture(g.id);}} style={{padding:"10px 8px",borderRadius:"8px",border:"1.5px solid "+(selectedGesture===g.id?catColors[g.category]:C.border),background:selectedGesture===g.id?catColors[g.category]+"10":C.surface,cursor:"pointer",textAlign:"center"}}>
                <div style={{fontSize:"22px",marginBottom:"4px"}}>{g.icon}</div>
                <div style={{fontSize:"10px",color:catColors[g.category],fontWeight:700}}>{g.code}</div>
                <div style={{fontSize:"11px",fontWeight:600}}>{g.label}</div>
              </div>
            ); })}
          </div>
        </div>
      </div>
      <div>
        <div style={Object.assign({},styles.card,{marginBottom:"16px"})}>
          <div style={styles.cardTitle}>Send Signal</div>
          {selectedGesture ? (function(){
            var g = GESTURES.find(function(x){return x.id===selectedGesture;});
            return (
              <div>
                <div style={{padding:"16px",borderRadius:"10px",background:catColors[g.category]+"08",textAlign:"center",marginBottom:"14px"}}>
                  <div style={{fontSize:"36px"}}>{g.icon}</div>
                  <div style={{color:catColors[g.category],fontWeight:800,marginTop:"8px"}}>{g.label}</div>
                  {detectedGesture && detectedGesture.id===g.id && <div style={{marginTop:"8px",padding:"4px 12px",background:C.healthy,color:"#fff",borderRadius:"20px",fontSize:"10px",fontWeight:700,display:"inline-block"}}>Auto-detected</div>}
                </div>
                <div style={{marginBottom:"12px"}}>
                  <label style={styles.label}>Send to</label>
                  <select style={styles.input} value={target} onChange={function(e){setTarget(e.target.value);}}>
                    <option value="ALL">All {deployedSoldiers.length} warriors</option>
                    {deployedSoldiers.map(function(s){return <option key={s.id} value={s.id}>{s.id} — {s.name}</option>;})}
                  </select>
                </div>
                <div style={{display:"flex",gap:"8px"}}>
                  <button style={styles.btn("success")} onClick={sendSignal}>Send Signal</button>
                  <button style={styles.btn("ghost")} onClick={function(){setSelectedGesture(null);setDetectedGesture(null);}}>Cancel</button>
                </div>
              </div>
            );
          })() : <div style={{textAlign:"center",padding:"30px",color:C.textFaint}}>Select a gesture to send</div>}
        </div>
        <div style={styles.card}>
          <div style={styles.cardTitle}>Signal History</div>
          <div style={{maxHeight:"300px",overflow:"auto"}}>
            {signalLog.length===0 && <div style={{color:C.textFaint,fontSize:"12px",textAlign:"center",padding:"20px"}}>No signals sent.</div>}
            {signalLog.map(function(entry,i){ return (
              <div key={i} style={{display:"flex",gap:"8px",alignItems:"center",padding:"8px 10px",marginBottom:"6px",borderRadius:"8px",background:C.surfaceMuted}}>
                <span style={{fontSize:"18px"}}>{entry.gesture.icon}</span>
                <div style={{flex:1}}><div style={{fontSize:"12px",fontWeight:600}}>{entry.gesture.label}</div><div style={{fontSize:"10px",color:C.textFaint}}>{entry.target}</div></div>
                <span style={{fontSize:"10px",color:C.textFaint}}>{entry.time}</span>
                <span style={styles.badge(entry.type==="broadcast"?"critical":"info")}>{entry.type==="broadcast"?"BCAST":"1:1"}</span>
              </div>
            ); })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ThreatModule(props) {
  var deployedSoldiers = props.deployedSoldiers;
  var [alerts, setAlerts] = useState([]);
  var [activeTab, setActiveTab] = useState("dashboard");
  var [reminderTarget, setReminderTarget] = useState("");
  var [reminderMsg, setReminderMsg] = useState("");
  var [reminderLog, setReminderLog] = useState([]);
  var [broadcastMsg, setBroadcastMsg] = useState("");

  useEffect(function(){
    var types = ["Perimeter Breach","Suspicious Movement","Drone Detected","Sniper Position","IED Suspected","Enemy Vehicle"];
    setAlerts(Array.from({length:8}, function(_,i){ return {id:"T"+(i+1), type:randItem(types), zone:deployedSoldiers.length>0 ? randItem(deployedSoldiers).zoneName : "Unknown", level:randItem(["Critical","Critical","High","High","Medium","Low"]), confidence:randBetween(55,99), time:new Date().toLocaleTimeString(), acked:false, assignedTo:deployedSoldiers.length>0 ? randItem(deployedSoldiers).id : "—"}; }));
  }, [deployedSoldiers.length]);

  useEffect(function(){
    var iv = setInterval(function(){
      if (deployedSoldiers.length===0) return;
      var types = ["Perimeter Breach","Drone Detected","Sniper Position","IED Suspected"];
      setAlerts(function(prev){ return [{id:"T"+Date.now(), type:randItem(types), zone:randItem(deployedSoldiers).zoneName, level:randItem(["Critical","High","High","Medium"]), confidence:randBetween(60,99), time:new Date().toLocaleTimeString(), acked:false, assignedTo:randItem(deployedSoldiers).id}].concat(prev.slice(0,19)); });
    }, 8000);
    return function(){ clearInterval(iv); };
  }, [deployedSoldiers]);

  if (deployedSoldiers.length===0) return <div style={Object.assign({},styles.card,{textAlign:"center",padding:"60px"})}><div style={{fontSize:"40px",marginBottom:"16px"}}>⚔</div><div style={{fontSize:"16px",fontWeight:700,color:C.textMuted}}>No Warriors Deployed</div><div style={{fontSize:"13px",color:C.textFaint}}>Deploy soldiers first</div></div>;

  var levels = ["Critical","High","Medium","Low"];

  return (
    <div>
      <div style={{display:"flex",gap:"4px",marginBottom:"16px",borderBottom:"1px solid "+C.border}}>
        {["dashboard","alerts","reminders"].map(function(t){ return <button key={t} style={styles.navBtn(activeTab===t)} onClick={function(){setActiveTab(t);}}>{t==="dashboard"?"Dashboard":t==="alerts"?"Live Alerts":"Reminders"}</button>; })}
      </div>
      {activeTab==="dashboard" && (
        <div>
          <div style={styles.grid4}>
            {levels.map(function(level){ var m=threatMeta(level); return <div key={level} style={styles.statCard()}><div style={styles.statAccent(m.color)} /><div style={Object.assign({},styles.statValue,{color:m.color})}>{alerts.filter(function(a){return a.level===level;}).length}</div><div style={styles.statLabel}>{level}</div></div>; })}
          </div>
          <div style={Object.assign({},styles.card,{marginTop:"16px"})}>
            <div style={styles.cardTitle}>Zone Summary</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"12px"}}>
              {[...new Set(deployedSoldiers.map(function(s){return s.zoneName;}))].map(function(zone){ var m=threatMeta("High"); return <div key={zone} style={{background:C.surfaceMuted,borderRadius:"10px",padding:"14px"}}><div style={{fontSize:"11.5px",color:m.color,fontWeight:700,marginBottom:"6px"}}>{zone}</div><div style={{fontSize:"22px",fontWeight:800}}>{alerts.filter(function(a){return a.zone===zone;}).length}</div><div style={{fontSize:"10px",color:C.textFaint}}>Threats</div></div>; })}
            </div>
          </div>
        </div>
      )}
      {activeTab==="alerts" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>Live Alerts</div>
          <div style={{maxHeight:"500px",overflow:"auto"}}>
            {alerts.map(function(a){ var m=threatMeta(a.level); return (
              <div key={a.id} style={{display:"flex",alignItems:"center",gap:"12px",padding:"12px 14px",marginBottom:"8px",borderRadius:"10px",background:a.acked?C.surfaceMuted:m.bg,opacity:a.acked?0.55:1}}>
                <span style={styles.badge(a.level==="Critical"?"critical":a.level==="High"?"warn":a.level==="Medium"?"info":"healthy")}>{a.level}</span>
                <div style={{flex:1}}><div style={{fontWeight:700}}>{a.type}</div><div style={{fontSize:"11px",color:C.textMuted}}>{a.zone} · {a.time}</div></div>
                <div style={{textAlign:"right",minWidth:"80px"}}><div style={{fontSize:"12px",fontFamily:mono}}>{a.confidence}%</div><div style={styles.progressOuter}><div style={styles.progressInner(a.confidence,m.color)} /></div></div>
                {!a.acked && <button style={styles.btn("success")} onClick={function(){ setAlerts(function(prev){return prev.map(function(x){return x.id===a.id?Object.assign({},x,{acked:true}):x;}); }); }}>Ack</button>}
              </div>
            ); })}
          </div>
        </div>
      )}
      {activeTab==="reminders" && (
        <div style={styles.grid2}>
          <div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Send Reminder</div>
              <div style={{marginBottom:"12px"}}><label style={styles.label}>Warrior</label><select style={styles.input} value={reminderTarget} onChange={function(e){setReminderTarget(e.target.value);}}><option value="">Select warrior</option>{deployedSoldiers.map(function(s){return <option key={s.id} value={s.id}>{s.id} — {s.name}</option>;})}</select></div>
              <div style={{marginBottom:"12px"}}><label style={styles.label}>Message</label><textarea style={Object.assign({},styles.input,{height:"80px",resize:"vertical"})} value={reminderMsg} onChange={function(e){setReminderMsg(e.target.value);}} /></div>
              <button style={styles.btn("warn")} onClick={function(){ if(!reminderTarget||!reminderMsg)return; var sol=deployedSoldiers.find(function(s){return s.id===reminderTarget;}); setReminderLog(function(prev){return [{time:new Date().toLocaleTimeString(),target:sol?sol.name:reminderTarget,msg:reminderMsg,type:"individual"}].concat(prev.slice(0,19));});setReminderTarget("");setReminderMsg(""); }}>Send</button>
            </div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Broadcast</div>
              <textarea style={Object.assign({},styles.input,{height:"80px",resize:"vertical",marginBottom:"12px"})} value={broadcastMsg} onChange={function(e){setBroadcastMsg(e.target.value);}} />
              <button style={styles.btn("danger")} onClick={function(){ if(!broadcastMsg)return; setReminderLog(function(prev){return [{time:new Date().toLocaleTimeString(),target:"All warriors",msg:broadcastMsg,type:"broadcast"}].concat(prev.slice(0,19));});setBroadcastMsg(""); }}>Broadcast</button>
            </div>
          </div>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Message Log</div>
            {reminderLog.map(function(r,i){ return <div key={i} style={{padding:"10px 12px",marginBottom:"8px",borderRadius:"8px",background:r.type==="broadcast"?C.criticalBg:C.infoBg}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"3px"}}><span style={{fontSize:"10px",color:r.type==="broadcast"?C.critical:C.info,fontWeight:700}}>{r.type==="broadcast"?"BROADCAST":"INDIVIDUAL"}</span><span style={{fontSize:"10px",color:C.textFaint}}>{r.time}</span></div><div style={{fontSize:"11px",color:C.warn,fontWeight:600,marginBottom:"2px"}}>{r.target}</div><div style={{fontSize:"12px"}}>{r.msg}</div></div>; })}
          </div>
        </div>
      )}
    </div>
  );
}

function MapModule(props) {
  var deployedSoldiers = props.deployedSoldiers; var soldiers = props.soldiers;
  var [filter, setFilter] = useState("ALL");
  var [selectedZone, setSelectedZone] = useState(null);
  var filteredZones = ZONES.filter(function(z){ return filter==="ALL"||z.threat===filter; });
  function zoneColor(threat){ return {Critical:"#FCA5A5",High:"#FCD34D",Medium:"#7DD3FC",Low:"#BBF7D0"}[threat]||"#E2E8F0"; }

  return (
    <div>
      <div style={Object.assign({},styles.card,{display:"flex",gap:"8px",flexWrap:"wrap",alignItems:"center"})}>
        {["ALL","Critical","High","Medium","Low"].map(function(l){ return <button key={l} style={styles.filterBtn(filter===l,l==="ALL"?C.primary:threatMeta(l).color)} onClick={function(){setFilter(l);}}>{l}</button>; })}
      </div>
      {deployedSoldiers.length>0 && <div style={Object.assign({},styles.card,{background:C.war+"06",border:"1px solid "+C.war+"22"})}><span style={{fontSize:"12px",color:C.war,fontWeight:700}}>{deployedSoldiers.length} warriors deployed</span></div>}
      <div style={styles.grid2}>
        <div style={styles.card}>
          <svg viewBox="0 0 100 100" style={{width:"100%",border:"1px solid "+C.border,borderRadius:"10px",background:C.surfaceMuted}}>
            <path d="M20,8 L50,5 L75,8 L88,20 L90,35 L85,50 L80,60 L70,75 L60,85 L50,95 L40,88 L30,78 L18,62 L10,48 L8,32 L12,18 Z" fill="#E2E8F0" stroke={C.borderStrong} strokeWidth="0.5" />
            {filteredZones.map(function(z){ var deployed=deployedSoldiers.filter(function(s){return s.zone===z.id;}).length; var m=threatMeta(z.threat); var isSelected=selectedZone===z.id;
              return <g key={z.id} onClick={function(){setSelectedZone(isSelected?null:z.id);}} style={{cursor:"pointer"}}><circle cx={z.x} cy={z.y} r={isSelected?4.5:3.5} fill={zoneColor(z.threat)} fillOpacity="0.7" stroke={m.color} strokeWidth={isSelected?1.5:0.8} />{deployed>0&&<circle cx={z.x+3} cy={z.y-3} r="1.8" fill={C.war} />}<text x={z.x+5} y={z.y+1} fill={m.color} fontSize="3.2" fontWeight="700">{z.name.split(" ")[0]}</text></g>;
            })}
          </svg>
        </div>
        <div>
          {filteredZones.map(function(z){ var deployed=deployedSoldiers.filter(function(s){return s.zone===z.id;}).length; var total=soldiers.filter(function(s){return s.zone===z.id;}).length; var m=threatMeta(z.threat); var isSelected=selectedZone===z.id;
            return <div key={z.id} onClick={function(){setSelectedZone(isSelected?null:z.id);}} style={{padding:"12px 14px",marginBottom:"8px",borderRadius:"10px",border:"1px solid "+(isSelected?m.color:C.border),background:isSelected?m.bg:C.surface,cursor:"pointer"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontWeight:700,fontSize:"13px"}}>{z.name}</div><div style={{fontSize:"11px",color:C.textFaint,marginTop:"2px"}}>{total} total · <span style={{color:C.war,fontWeight:600}}>{deployed} deployed</span></div></div><span style={styles.badge(z.threat==="Critical"?"critical":z.threat==="High"?"warn":z.threat==="Medium"?"info":"healthy")}>{z.threat}</span></div></div>;
          })}
        </div>
      </div>
    </div>
  );
}

function FriendlyFireModule(props) {
  var deployedSoldiers = props.deployedSoldiers;
  var [ffSoldiers, setFfSoldiers] = useState([]);
  var [incidents, setIncidents] = useState([]);
  var [activeTab, setActiveTab] = useState("map");
  var [ceasefireAll, setCeasefireAll] = useState(false);
  var PROX = 12;

  useEffect(function(){
    setFfSoldiers(deployedSoldiers.map(function(s){ return Object.assign({},s,{iff:"FRIEND",engageState:"SAFE",px:parseFloat((Math.random()*90+5).toFixed(1)),py:parseFloat((Math.random()*80+10).toFixed(1)),ceasefireActive:false}); }));
  }, [deployedSoldiers.length]);

  useEffect(function(){
    if (ffSoldiers.length===0) return;
    var iv = setInterval(function(){
      setFfSoldiers(function(prev){
        var updated = prev.map(function(s){ return Object.assign({},s,{px:parseFloat(Math.min(95,Math.max(5,s.px+(Math.random()-0.5)*4)).toFixed(1)),py:parseFloat(Math.min(92,Math.max(8,s.py+(Math.random()-0.5)*4)).toFixed(1)),engageState:ceasefireAll?"SAFE":s.ceasefireActive?"SAFE":randItem(["SAFE","SAFE","SAFE","TRACKING","AIMED"]),iff:randItem(["FRIEND","FRIEND","FRIEND","UNKNOWN","HOSTILE"])}); });
        var newInc = [];
        for (var i=0;i<updated.length;i++) for (var j=i+1;j<updated.length;j++) {
          var a=updated[i],b=updated[j];
          var dist = Math.sqrt(Math.pow(a.px-b.px,2)+Math.pow(a.py-b.py,2));
          if (a.iff==="FRIEND"&&b.iff==="FRIEND"&&(a.engageState==="AIMED"||b.engageState==="AIMED")&&dist<PROX) {
            newInc.push({id:"INC-"+Date.now()+"-"+i+"-"+j,time:new Date().toLocaleTimeString(),soldierA:{id:a.id,name:a.name,color:a.regimentColor},soldierB:{id:b.id,name:b.name,color:b.regimentColor},dist:dist.toFixed(1),severity:dist<5?"CRITICAL":"WARNING",ceasefireTriggered:true});
            updated[i]=Object.assign({},updated[i],{engageState:"SAFE",ceasefireActive:true});
            updated[j]=Object.assign({},updated[j],{engageState:"SAFE",ceasefireActive:true});
          }
        }
        if (newInc.length>0) setIncidents(function(prev){ return newInc.concat(prev).slice(0,30); });
        return updated;
      });
    }, 3000);
    return function(){ clearInterval(iv); };
  }, [ceasefireAll, ffSoldiers.length]);

  if (deployedSoldiers.length===0) return <div style={Object.assign({},styles.card,{textAlign:"center",padding:"60px"})}><div style={{fontSize:"40px",marginBottom:"16px"}}>🛡️</div><div style={{fontSize:"16px",fontWeight:700,color:C.textMuted}}>No Warriors Deployed</div></div>;

  var aimed=ffSoldiers.filter(function(s){return s.engageState==="AIMED";}).length;
  var tracking=ffSoldiers.filter(function(s){return s.engageState==="TRACKING";}).length;
  var safe=ffSoldiers.filter(function(s){return s.engageState==="SAFE";}).length;

  function engC(st){ return {SAFE:C.healthy,TRACKING:C.warn,AIMED:C.critical}[st]||C.textMuted; }
  function iffC(iff){ return {FRIEND:C.healthy,UNKNOWN:C.warn,HOSTILE:C.critical}[iff]||C.textMuted; }

  return (
    <div>
      {ceasefireAll && <div style={{background:C.criticalBg,borderRadius:"10px",padding:"12px 20px",marginBottom:"16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}><span style={{color:C.critical,fontWeight:700}}>Global ceasefire active</span><button style={styles.btn("warn")} onClick={function(){setCeasefireAll(false);setFfSoldiers(function(prev){return prev.map(function(s){return Object.assign({},s,{ceasefireActive:false});});});}}>Lift Ceasefire</button></div>}
      <div style={styles.grid4}>
        <div style={styles.statCard()}><div style={styles.statAccent(C.critical)} /><div style={Object.assign({},styles.statValue,{color:C.critical})}>{aimed}</div><div style={styles.statLabel}>Aimed</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.warn)} /><div style={Object.assign({},styles.statValue,{color:C.warn})}>{tracking}</div><div style={styles.statLabel}>Tracking</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.healthy)} /><div style={Object.assign({},styles.statValue,{color:C.healthy})}>{safe}</div><div style={styles.statLabel}>Safe</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.critical)} /><div style={Object.assign({},styles.statValue,{color:C.critical})}>{incidents.length}</div><div style={styles.statLabel}>Incidents</div></div>
      </div>
      <div style={Object.assign({},styles.card,{display:"flex",gap:"8px",alignItems:"center",marginTop:"16px"})}>
        {["map","incidents"].map(function(t){ return <button key={t} style={styles.navBtn(activeTab===t)} onClick={function(){setActiveTab(t);}}>{t==="map"?"Position Map":"Incident Log"}</button>; })}
        {!ceasefireAll && <button style={Object.assign({},styles.btn("danger"),{marginLeft:"auto"})} onClick={function(){setCeasefireAll(true);setFfSoldiers(function(prev){return prev.map(function(s){return Object.assign({},s,{engageState:"SAFE",ceasefireActive:true});});});}}>Ceasefire All</button>}
      </div>
      {activeTab==="map" && (
        <div style={styles.grid2}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Warrior Positions</div>
            <svg viewBox="0 0 100 100" style={{width:"100%",background:C.surfaceMuted,borderRadius:"10px",border:"1px solid "+C.border}}>
              {ffSoldiers.map(function(s){ return <g key={s.id}>{s.engageState==="AIMED"&&<circle cx={s.px} cy={s.py} r="4" fill="none" stroke={C.critical} strokeWidth="0.6" opacity="0.5" />}<circle cx={s.px} cy={s.py} r="2.2" fill={s.regimentColor} fillOpacity="0.85" stroke={engC(s.engageState)} strokeWidth="0.8" /><circle cx={s.px} cy={s.py} r="0.8" fill={iffC(s.iff)} /></g>; })}
            </svg>
          </div>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Proximity Alerts</div>
            <div style={{maxHeight:"400px",overflow:"auto"}}>
              {incidents.length===0 && <div style={{color:C.textFaint,fontSize:"12px",textAlign:"center",padding:"30px"}}>No incidents.</div>}
              {incidents.slice(0,15).map(function(inc){ return <div key={inc.id} style={{padding:"12px",marginBottom:"8px",borderRadius:"10px",background:inc.severity==="CRITICAL"?C.criticalBg:C.warnBg}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}><span style={styles.badge(inc.severity==="CRITICAL"?"critical":"warn")}>{inc.severity}</span><span style={{fontSize:"10px",color:C.textFaint}}>{inc.time}</span></div><div style={{display:"flex",gap:"8px",alignItems:"center",marginBottom:"4px"}}><span style={{color:inc.soldierA.color,fontWeight:700}}>{inc.soldierA.id}</span><span style={{color:C.textFaint}}>↔</span><span style={{color:inc.soldierB.color,fontWeight:700}}>{inc.soldierB.id}</span><span style={{fontSize:"11px",color:C.critical,marginLeft:"auto"}}>{inc.dist} units</span></div><div style={{fontSize:"11px",color:C.textMuted}}>{inc.soldierA.name} & {inc.soldierB.name}</div>{inc.ceasefireTriggered&&<div style={{fontSize:"11px",color:C.healthy,fontWeight:600,marginTop:"4px"}}>Auto-ceasefire triggered</div>}</div>; })}
            </div>
          </div>
        </div>
      )}
      {activeTab==="incidents" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>Incident Log</div>
          {incidents.length===0 && <div style={{color:C.textFaint,textAlign:"center",padding:"30px"}}>No incidents yet.</div>}
          <div style={{overflowX:"auto"}}>
            <table style={styles.table}>
              <thead><tr>{["Time","Severity","Soldier A","Soldier B","Distance","Ceasefire"].map(function(h){ return <th key={h} style={styles.th}>{h}</th>; })}</tr></thead>
              <tbody>{incidents.map(function(inc,i){ return <tr key={i}><td style={Object.assign({},styles.td,{fontSize:"11px"})}>{inc.time}</td><td style={styles.td}><span style={styles.badge(inc.severity==="CRITICAL"?"critical":"warn")}>{inc.severity}</span></td><td style={Object.assign({},styles.td,{color:inc.soldierA&&inc.soldierA.color,fontWeight:600})}>{inc.soldierA&&inc.soldierA.id} — {inc.soldierA&&inc.soldierA.name}</td><td style={Object.assign({},styles.td,{color:inc.soldierB&&inc.soldierB.color,fontWeight:600})}>{inc.soldierB&&inc.soldierB.id} — {inc.soldierB&&inc.soldierB.name}</td><td style={Object.assign({},styles.td,{fontFamily:mono,color:C.warn})}>{inc.dist} units</td><td style={styles.td}>{inc.ceasefireTriggered ? "Yes" : "—"}</td></tr>; })}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  var [tab, setTab] = useState("health");
  var [soldiers, setSoldiers] = useState(function(){ return generateSoldiers(); });
  var [time, setTime] = useState(new Date());

  useEffect(function(){
    var iv = setInterval(function(){ setTime(new Date()); }, 1000);
    return function(){ clearInterval(iv); };
  }, []);

  var deployedSoldiers = soldiers.filter(function(s){ return s.deployed; });
  var criticalDeployed = deployedSoldiers.filter(function(s){ return overallHealth(s)==="CRITICAL"; }).length;

  return (
    <div style={styles.app}>
      <style>{"* { box-sizing:border-box; } body { margin:0; } ::-webkit-scrollbar { width:6px; } ::-webkit-scrollbar-thumb { background:"+C.borderStrong+"; border-radius:3px; } button:hover { filter:brightness(0.96); } button:disabled { opacity:0.6; cursor:not-allowed; }"}</style>
      <div style={styles.header}>
        <div>
          <div style={styles.headerTitle}>BattleShield AI</div>
          <div style={styles.headerSub}>TACTICAL MILITARY OPERATIONS DASHBOARD v4.0</div>
        </div>
        <div style={styles.headerStatus}>
          {deployedSoldiers.length > 0
            ? <span style={styles.pill(C.warBg, C.war)}><span style={styles.statusDot(C.war)} />{deployedSoldiers.length} Warriors Deployed</span>
            : <span style={styles.pill(C.surfaceMuted, C.textMuted)}><span style={styles.statusDot(C.textFaint)} />No Active Deployment</span>
          }
          {criticalDeployed > 0 && <span style={styles.pill(C.criticalBg, C.critical)}><span style={styles.statusDot(C.critical)} />{criticalDeployed} Critical</span>}
          <span style={{fontSize:"12px", color:C.textMuted, fontFamily:mono}}>{time.toLocaleTimeString()}</span>
          <span style={{fontSize:"11.5px", color:C.textFaint}}>100 Soldiers · 5 Regiments · 8 Zones</span>
        </div>
      </div>
      <div style={styles.nav}>
        {[{id:"health",label:"Health Monitor"},{id:"threat",label:"Threat Detection"},{id:"gesture",label:"Silent Gesture"},{id:"map",label:"Risk Zone Map"},{id:"ff",label:"Friendly Fire"}].map(function(n){ return <button key={n.id} style={styles.navBtn(tab===n.id)} onClick={function(){setTab(n.id);}}>{n.label}</button>; })}
      </div>
      <div style={styles.content}>
        {tab==="health" && <HealthModule soldiers={soldiers} setSoldiers={setSoldiers} />}
        {tab==="threat" && <ThreatModule deployedSoldiers={deployedSoldiers} />}
        {tab==="gesture" && <GestureModule deployedSoldiers={deployedSoldiers} />}
        {tab==="map" && <MapModule deployedSoldiers={deployedSoldiers} soldiers={soldiers} />}
        {tab==="ff" && <FriendlyFireModule deployedSoldiers={deployedSoldiers} />}
      </div>
    </div>
  );
}
