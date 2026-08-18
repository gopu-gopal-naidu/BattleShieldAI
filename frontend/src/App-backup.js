import { useState, useEffect, useRef } from "react";

const API = "http://localhost:5000";

// ============================================
// DESIGN TOKENS
// ============================================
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
  header: {
    background:C.surface, borderBottom:`1px solid ${C.border}`,
    padding:"14px 28px", display:"flex", alignItems:"center",
    justifyContent:"space-between", position:"sticky", top:0, zIndex:100, flexWrap:"wrap", gap:"12px"
  },
  headerTitle: { fontSize:"20px", fontWeight:800, color:C.text, letterSpacing:"-0.02em" },
  headerSub: { fontSize:"11px", color:C.textFaint, letterSpacing:"0.06em", marginTop:"1px", fontWeight:500 },
  headerStatus: { display:"flex", gap:"16px", alignItems:"center", flexWrap:"wrap" },
  pill: (bg,fg) => ({ display:"inline-flex", alignItems:"center", gap:"6px", padding:"5px 11px", borderRadius:"999px", background:bg, color:fg, fontSize:"12px", fontWeight:600 }),
  statusDot: (color) => ({ width:"7px", height:"7px", borderRadius:"50%", background:color, display:"inline-block" }),
  nav: { display:"flex", gap:"4px", padding:"0 28px", background:C.surface, borderBottom:`1px solid ${C.border}`, flexWrap:"wrap" },
  navBtn: (active) => ({
    padding:"13px 16px", border:"none",
    borderBottom: active ? `2px solid ${C.primary}` : "2px solid transparent",
    background:"transparent", color: active ? C.primary : C.textMuted,
    cursor:"pointer", fontSize:"13px", fontWeight:600, fontFamily:font,
    transition:"all 0.15s", marginBottom:"-1px"
  }),
  filterBtn: (active, accent=C.primary) => ({
    padding:"7px 14px", border:`1px solid ${active ? accent : C.border}`,
    borderRadius:"7px", background: active ? `${accent}12` : C.surface,
    color: active ? accent : C.textMuted, cursor:"pointer",
    fontSize:"12px", fontWeight:600, fontFamily:font, transition:"all 0.15s"
  }),
  content: { padding:"24px 28px", maxWidth:"1440px", margin:"0 auto" },
  card: { background:C.surface, border:`1px solid ${C.border}`, borderRadius:"12px", padding:"20px", marginBottom:"16px" },
  cardTitle: { fontSize:"13px", fontWeight:700, color:C.text, marginBottom:"14px", letterSpacing:"-0.01em" },
  grid2: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px" },
  grid3: { display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"16px" },
  grid4: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"14px" },
  input: { background:C.surface, border:`1px solid ${C.border}`, borderRadius:"8px", padding:"9px 12px", color:C.text, fontFamily:font, fontSize:"13px", width:"100%", boxSizing:"border-box", outline:"none" },
  label: { fontSize:"11px", color:C.textMuted, fontWeight:600, display:"block", marginBottom:"5px", letterSpacing:"0.02em" },
  btn: (v="primary") => {
    const m = { primary:{bg:C.primary,fg:"#fff",b:C.primary}, success:{bg:C.healthy,fg:"#fff",b:C.healthy}, danger:{bg:C.critical,fg:"#fff",b:C.critical}, warn:{bg:C.warn,fg:"#fff",b:C.warn}, ghost:{bg:C.surface,fg:C.textMuted,b:C.border}, war:{bg:C.war,fg:"#fff",b:C.war} };
    const s = m[v]||m.primary;
    return { padding:"9px 18px", border:`1px solid ${s.b}`, borderRadius:"8px", background:s.bg, color:s.fg, cursor:"pointer", fontSize:"13px", fontWeight:600, fontFamily:font, transition:"all 0.15s", whiteSpace:"nowrap" };
  },
  badge: (v) => {
    const m = { healthy:{bg:C.healthyBg,fg:C.healthy}, warn:{bg:C.warnBg,fg:C.warn}, critical:{bg:C.criticalBg,fg:C.critical}, info:{bg:C.infoBg,fg:C.info}, muted:{bg:C.surfaceMuted,fg:C.textMuted}, war:{bg:C.warBg,fg:C.war} };
    const s = m[v]||m.muted;
    return { display:"inline-flex", alignItems:"center", gap:"4px", padding:"3px 9px", borderRadius:"6px", background:s.bg, color:s.fg, fontSize:"11px", fontWeight:700 };
  },
  table: { width:"100%", borderCollapse:"collapse", fontSize:"13px" },
  th: { padding:"10px 14px", textAlign:"left", color:C.textFaint, borderBottom:`1px solid ${C.border}`, fontSize:"11px", fontWeight:700, letterSpacing:"0.04em", textTransform:"uppercase" },
  td: { padding:"12px 14px", borderBottom:`1px solid ${C.border}`, color:C.text },
  statCard: () => ({ background:C.surface, border:`1px solid ${C.border}`, borderRadius:"12px", padding:"16px 18px", position:"relative", overflow:"hidden" }),
  statAccent: (color) => ({ position:"absolute", left:0, top:0, bottom:0, width:"3px", background:color }),
  statValue: { fontSize:"26px", fontWeight:800, color:C.text, letterSpacing:"-0.02em", lineHeight:1.1 },
  statLabel: { fontSize:"11.5px", color:C.textMuted, fontWeight:600, marginTop:"4px" },
  progressOuter: { width:"100%", height:"6px", background:C.surfaceMuted, borderRadius:"4px", overflow:"hidden" },
  progressInner: (pct,color) => ({ width:`${pct}%`, height:"100%", background:color, borderRadius:"4px", transition:"width 0.5s ease" }),
};

// ============================================
// DATA
// ============================================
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

// Standard healthy vitals (for non-deployed soldiers)
function stdVitals() {
  return {
    temp: parseFloat(randFloat(97.2, 98.8)),
    o2: randBetween(97, 100),
    stress: randBetween(10, 40),
    hydration: randBetween(70, 95),
  };
}

// Live vitals (for deployed/war soldiers — may go out of range)
function liveVitals() {
  return {
    temp: parseFloat(randFloat(97.0, 102.0)),
    o2: randBetween(92, 100),
    stress: randBetween(20, 95),
    hydration: randBetween(30, 95),
  };
}

function generateSoldiers() {
  return SOLDIER_NAMES.slice(0,100).map((name, i) => {
    const regIdx = Math.floor(i / 20);
    const reg = REGIMENTS[regIdx];
    const zone = ZONES.find(z => z.name === reg.zone) || ZONES[0];
    const rank = RANKS[Math.floor(Math.random() * RANKS.length)];
    const vitals = stdVitals();
    return {
      id: `S${String(i+1).padStart(3,"0")}`,
      name, rank,
      regiment: reg.id,
      regimentName: reg.name,
      regimentColor: reg.color,
      zone: zone.id,
      zoneName: zone.name,
      deployed: false, // war group selection
      ...vitals,
    };
  });
}

// ============================================
// HELPERS
// ============================================
function vitalStatus(val, type) {
  if (type==="temp") return val > 100 ? "danger" : val > 99 ? "warn" : "ok";
  if (type==="o2") return val < 95 ? "danger" : val < 97 ? "warn" : "ok";
  if (type==="stress") return val > 75 ? "danger" : val > 55 ? "warn" : "ok";
  if (type==="hydration") return val < 40 ? "danger" : val < 60 ? "warn" : "ok";
  return "ok";
}
function vitalColor(st){ return st==="danger" ? C.critical : st==="warn" ? C.warn : C.healthy; }
function overallHealth(s) {
  const checks = [vitalStatus(s.temp,"temp"),vitalStatus(s.o2,"o2"),vitalStatus(s.stress,"stress"),vitalStatus(s.hydration,"hydration")];
  if (checks.includes("danger")) return "CRITICAL";
  if (checks.includes("warn")) return "AT_RISK";
  return "HEALTHY";
}
function statusMeta(status) {
  const s = (status||"").toUpperCase();
  if (s==="CRITICAL") return { label:"Critical", variant:"critical", color:C.critical, bg:C.criticalBg };
  if (s==="AT_RISK"||s==="CAUTION") return { label:"At Risk", variant:"warn", color:C.warn, bg:C.warnBg };
  return { label:"Healthy", variant:"healthy", color:C.healthy, bg:C.healthyBg };
}
function threatMeta(level) {
  const m = { Critical:{color:C.critical,bg:C.criticalBg}, High:{color:C.warn,bg:C.warnBg}, Medium:{color:C.info,bg:C.infoBg}, Low:{color:C.healthy,bg:C.healthyBg} };
  return m[level]||{color:C.textMuted,bg:C.surfaceMuted};
}

// ============================================
// INDIA BORDER ZONES DATA (Real coordinates)
// ============================================
const INDIA_BORDER_ZONES = [
  // Pakistan Border
  { id:"IZ1", name:"Siachen Glacier", lat:35.42, lon:76.95, risk:"HIGH_RISK", x:20, y:12, radius:7, soldiers_zone:"Z1", desc:"LOC — Heavy military presence" },
  { id:"IZ2", name:"Wagah Border", lat:31.60, lon:74.57, risk:"HIGH_RISK", x:18, y:22, radius:5, soldiers_zone:"Z2", desc:"Punjab — Active border crossing" },
  { id:"IZ3", name:"Rajasthan Desert", lat:27.02, lon:70.91, risk:"RISK", x:14, y:38, radius:8, soldiers_zone:"Z3", desc:"Desert border — Medium surveillance" },
  { id:"IZ4", name:"Gujarat Kutch", lat:23.73, lon:68.93, risk:"NORMAL", x:12, y:52, radius:5, soldiers_zone:"Z4", desc:"Coastal border — Low alert" },
  // China Border
  { id:"IZ5", name:"Galwan Valley", lat:34.68, lon:78.15, risk:"HIGH_RISK", x:30, y:14, radius:8, soldiers_zone:"Z1", desc:"LAC — Extreme danger zone" },
  { id:"IZ6", name:"Doklam Plateau", lat:27.25, lon:89.08, risk:"HIGH_RISK", x:70, y:24, radius:6, soldiers_zone:"Z5", desc:"Active standoff zone" },
  { id:"IZ7", name:"Arunachal Border", lat:27.90, lon:93.60, risk:"RISK", x:82, y:22, radius:7, soldiers_zone:"Z6", desc:"Disputed territory" },
  { id:"IZ8", name:"Aksai Chin", lat:35.10, lon:79.50, risk:"HIGH_RISK", x:32, y:10, radius:9, soldiers_zone:"Z1", desc:"Occupied territory — Critical" },
  // North East
  { id:"IZ9", name:"Manipur Border", lat:24.25, lon:94.27, risk:"RISK", x:84, y:38, radius:5, soldiers_zone:"Z7", desc:"Myanmar border — Insurgency risk" },
  // Internal high alert
  { id:"IZ10", name:"Kashmir Valley", lat:34.08, lon:74.80, risk:"HIGH_RISK", x:22, y:18, radius:6, soldiers_zone:"Z1", desc:"Active insurgency — Maximum alert" },
  // South/East
  { id:"IZ11", name:"Andaman Zone", lat:11.74, lon:92.66, risk:"NORMAL", x:72, y:80, radius:5, soldiers_zone:"Z8", desc:"Maritime surveillance" },
  { id:"IZ12", name:"Bengal Border", lat:23.18, lon:88.57, risk:"RISK", x:68, y:40, radius:5, soldiers_zone:"Z7", desc:"Bangladesh border infiltration risk" },
];

const RISK_CONFIG = {
  HIGH_RISK: { color:"#DC2626", bg:"#FEF2F2", fill:"#FCA5A5", label:"High Risk", icon:"🔴" },
  RISK:      { color:"#D97706", bg:"#FFFBEB", fill:"#FCD34D", label:"Risk Zone", icon:"🟡" },
  NORMAL:    { color:"#16A34A", bg:"#F0FDF4", fill:"#BBF7D0", label:"Normal",    icon:"🟢" },
};

function SelectedMapTab({ soldiers, setSoldiers }) {
  const [selectedZone, setSelectedZone] = useState(null);
  const [selectedSoldiers, setSelectedSoldiers] = useState([]);
  const [filterRisk, setFilterRisk] = useState("ALL");
  const [deployMsg, setDeployMsg] = useState(null);
  const [showFolium, setShowFolium] = useState(false);

  const zoneSoldiers = selectedZone ? soldiers.filter(s => s.zone === selectedZone.soldiers_zone) : [];
  const toggleSoldierSelect = (id) => setSelectedSoldiers(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev,id]);
  const selectAll = () => setSelectedSoldiers(zoneSoldiers.map(s=>s.id));
  const clearSelection = () => setSelectedSoldiers([]);

  const deploySelected = () => {
    if (selectedSoldiers.length===0) { setDeployMsg({type:"error",text:"Select at least one soldier!"}); return; }
    setSoldiers(prev => prev.map(s => selectedSoldiers.includes(s.id) ? {...s, deployed:true, deployedZone:selectedZone ? selectedZone.name : "", ...liveVitals()} : s));
    setDeployMsg({type:"success", text:"✅ " + selectedSoldiers.length + " soldiers deployed to " + (selectedZone ? selectedZone.name : "") + "!"});
    setSelectedSoldiers([]);
    setTimeout(()=>setDeployMsg(null), 3000);
  };

  const riskLevels = ["ALL","HIGH_RISK","RISK","NORMAL"];

  const zonesJson = JSON.stringify(INDIA_BORDER_ZONES);
  const mapScript = [
    "var map=L.map('map').setView([22.5937,80.9629],5);",
    "L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:18}).addTo(map);",
    "var zones=" + zonesJson + ";",
    "var colors={HIGH_RISK:'#DC2626',RISK:'#D97706',NORMAL:'#16A34A'};",
    "var fills={HIGH_RISK:'#FCA5A5',RISK:'#FCD34D',NORMAL:'#BBF7D0'};",
    "zones.forEach(function(z){",
    "  L.circle([z.lat,z.lon],{color:colors[z.risk],fillColor:fills[z.risk],fillOpacity:0.4,radius:z.radius*18000,weight:2}).addTo(map).bindPopup('<b>'+z.name+'</b><br>'+z.desc);",
    "  L.marker([z.lat,z.lon]).addTo(map).bindTooltip(z.name);",
    "});",
    "L.polyline([[37,72],[36,73],[35,74],[33,73],[32,72],[31,71],[30,70],[28,68],[25,68],[24,69],[23,68]],{color:'#F97316',weight:3,dashArray:'5,5'}).addTo(map).bindTooltip('India-Pakistan Border');",
    "L.polyline([[35.5,74],[34.8,76],[34,78],[33,79],[32,78.5],[31,78.8],[30,79.5],[29,80.5],[28,82],[27,87],[27.3,88.5],[27.5,89],[27,91],[26,93],[26.5,94],[27,95]],{color:'#EF4444',weight:3,dashArray:'5,5'}).addTo(map).bindTooltip('India-China LAC');",
  ].join('\n');

  const militaryMapHTML = [
    '<!DOCTYPE html><html><head>',
    '<meta charset="utf-8"/>',
    '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>',
    '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>',
    '<style>body{margin:0;padding:0;}#map{width:100%;height:100%;}</style>',
    '</head><body><div id="map"></div>',
    '<scr'+'ipt>',
    mapScript,
    '<\/scr'+'ipt></body></html>',
  ].join('\n');

  return (
    <div>
      <div style={{ ...styles.card, background:"linear-gradient(135deg,#1E3A5F11,#DC262611)", border:`1px solid ${C.border}` }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <div style={{ fontSize:"15px", fontWeight:800, color:C.text }}>🗺 India Military Operations Map</div>
            <div style={{ fontSize:"11.5px", color:C.textFaint, marginTop:"2px" }}>Select zone → Choose soldiers → Deploy to battlefield</div>
          </div>
          <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
            <span style={styles.badge("critical")}>🔴 {INDIA_BORDER_ZONES.filter(z=>z.risk==="HIGH_RISK").length} High Risk</span>
            <span style={styles.badge("warn")}>🟡 {INDIA_BORDER_ZONES.filter(z=>z.risk==="RISK").length} Risk</span>
            <span style={styles.badge("healthy")}>🟢 {INDIA_BORDER_ZONES.filter(z=>z.risk==="NORMAL").length} Normal</span>
            <button style={styles.filterBtn(showFolium, C.primary)} onClick={()=>setShowFolium(v=>!v)}>
              {showFolium ? "📊 SVG Map" : "🌍 Real Map"}
            </button>
          </div>
        </div>
      </div>

      {deployMsg && (
        <div style={{ padding:"10px 14px", marginBottom:"12px", borderRadius:"8px", background:deployMsg.type==="error"?C.criticalBg:C.healthyBg, color:deployMsg.type==="error"?C.critical:C.healthy, fontSize:"13px", fontWeight:600 }}>
          {deployMsg.text}
        </div>
      )}

      {/* Real Leaflet Map */}
      {showFolium && (
        <div style={{ ...styles.card, padding:0, overflow:"hidden", marginBottom:"16px" }}>
          <iframe srcDoc={militaryMapHTML} style={{ width:"100%", height:"480px", border:"none", borderRadius:"12px" }} title="India Military Map" />
        </div>
      )}

      {/* SVG Map */}
      {!showFolium && (
        <div style={{ ...styles.card, marginBottom:"16px" }}>
          <div style={styles.cardTitle}>India Border — Interactive SVG Map</div>
          <svg viewBox="0 0 100 100" style={{ width:"100%", borderRadius:"10px", border:`1px solid ${C.border}`, background:"#E8F4FD" }}>
            <path d="M15,8 L28,5 L45,4 L62,6 L75,10 L85,18 L88,28 L86,40 L82,52 L76,62 L68,72 L58,82 L50,92 L42,88 L34,80 L24,70 L16,58 L10,45 L8,32 L10,20 Z" fill="#DBEAFE" stroke="#93C5FD" strokeWidth="0.8"/>
            <path d="M22,18 Q35,28 30,45" stroke="#BAE6FD" strokeWidth="0.5" fill="none"/>
            <path d="M55,8 Q58,25 52,42" stroke="#BAE6FD" strokeWidth="0.5" fill="none"/>
            <line x1="15" y1="35" x2="86" y2="35" stroke="#CBD5E1" strokeWidth="0.3" strokeDasharray="1,2"/>
            <line x1="15" y1="55" x2="80" y2="55" stroke="#CBD5E1" strokeWidth="0.3" strokeDasharray="1,2"/>
            <line x1="45" y1="5" x2="45" y2="92" stroke="#CBD5E1" strokeWidth="0.3" strokeDasharray="1,2"/>
            {INDIA_BORDER_ZONES.filter(z=>filterRisk==="ALL"||z.risk===filterRisk).map(z => {
              const cfg = RISK_CONFIG[z.risk];
              const isSelected = (selectedZone ? selectedZone.id : null)===z.id;
              const zoneSol = soldiers.filter(s=>s.zone===z.soldiers_zone);
              const deployed = zoneSol.filter(s=>s.deployed).length;
              return (
                <g key={z.id} onClick={()=>{setSelectedZone(z);setSelectedSoldiers([]);}} style={{cursor:"pointer"}}>
                  {isSelected && <circle cx={z.x} cy={z.y} r={z.radius+3} fill={`${cfg.color}22`} stroke={cfg.color} strokeWidth="0.5" strokeDasharray="2,1"/>}
                  <circle cx={z.x} cy={z.y} r={z.radius} fill={cfg.fill} fillOpacity="0.5" stroke={cfg.color} strokeWidth={isSelected?1.5:0.8}/>
                  <circle cx={z.x} cy={z.y} r="1.5" fill={cfg.color}/>
                  <text x={z.x} y={z.y-z.radius-1.5} fill={cfg.color} fontSize="2.8" fontWeight="700" textAnchor="middle">{z.name.split(" ")[0]}</text>
                  <text x={z.x} y={z.y+z.radius+3} fill="#475569" fontSize="2.5" textAnchor="middle">{zoneSol.length} sol</text>
                  {deployed>0 && <text x={z.x} y={z.y+1} fill={C.war} fontSize="2.3" textAnchor="middle" fontWeight="700">⚔{deployed}</text>}
                </g>
              );
            })}
            {[["HIGH_RISK","High Risk"],["RISK","Risk"],["NORMAL","Normal"]].map(([key,label],i) => {
              const cfg=RISK_CONFIG[key];
              return (<g key={key}><circle cx={3} cy={72+i*6} r="2" fill={cfg.fill} stroke={cfg.color} strokeWidth="0.5"/><text x={7} y={73.5+i*6} fill={cfg.color} fontSize="3" fontWeight="600">{label}</text></g>);
            })}
          </svg>
        </div>
      )}

      {/* Zone filter */}
      <div style={{ display:"flex", gap:"6px", marginBottom:"14px", flexWrap:"wrap" }}>
        <span style={{ fontSize:"12px", color:C.textMuted, fontWeight:600, alignSelf:"center" }}>Filter:</span>
        {riskLevels.map(r => {
          const cfg = RISK_CONFIG[r];
          return <button key={r} style={styles.filterBtn(filterRisk===r, (cfg ? cfg.color : "#2563EB")||C.primary)} onClick={()=>setFilterRisk(r)}>{cfg?`${cfg.icon} ${cfg.label}`:"All Zones"}</button>;
        })}
      </div>

      <div style={styles.grid2}>
        {/* Zone cards */}
        <div style={{ maxHeight:"420px", overflow:"auto" }}>
          {INDIA_BORDER_ZONES.filter(z=>filterRisk==="ALL"||z.risk===filterRisk).map(z => {
            const cfg = RISK_CONFIG[z.risk];
            const isSelected = (selectedZone ? selectedZone.id : null)===z.id;
            const zoneSol = soldiers.filter(s=>s.zone===z.soldiers_zone);
            return (
              <div key={z.id} onClick={()=>{setSelectedZone(z);setSelectedSoldiers([]);}} style={{ padding:"13px 15px", marginBottom:"8px", borderRadius:"10px", border:`1.5px solid ${isSelected?cfg.color:C.border}`, background:isSelected?cfg.bg:C.surface, cursor:"pointer", transition:"all 0.15s" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:"13px", color:cfg.color }}>{cfg.icon} {z.name}</div>
                    <div style={{ fontSize:"10.5px", color:C.textFaint, marginTop:"2px" }}>{z.desc}</div>
                    <div style={{ fontSize:"10px", marginTop:"5px" }}>
                      <span style={{ color:C.textMuted }}>👥 {zoneSol.length} soldiers</span>
                      {zoneSol.filter(s=>s.deployed).length>0 && <span style={{ color:C.war, marginLeft:"8px" }}>⚔ {zoneSol.filter(s=>s.deployed).length} deployed</span>}
                    </div>
                  </div>
                  <span style={styles.badge(z.risk==="HIGH_RISK"?"critical":z.risk==="RISK"?"warn":"healthy")}>{cfg.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Soldier selection */}
        <div>
          {!selectedZone ? (
            <div style={{ ...styles.card, textAlign:"center", padding:"60px" }}>
              <div style={{ fontSize:"40px", marginBottom:"12px" }}>🗺</div>
              <div style={{ fontSize:"14px", fontWeight:700, color:C.textMuted }}>Select a Zone</div>
              <div style={{ fontSize:"12px", color:C.textFaint, marginTop:"6px" }}>Click on any zone to see soldiers and deploy them</div>
            </div>
          ) : (
            <React.Fragment>
              <div style={{ ...styles.card, background:RISK_CONFIG[selectedZone.risk].bg, border:`1.5px solid ${RISK_CONFIG[selectedZone.risk].color}`, marginBottom:"12px" }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <div>
                    <div style={{ fontSize:"16px", fontWeight:800, color:RISK_CONFIG[selectedZone.risk].color }}>{RISK_CONFIG[selectedZone.risk].icon} {selectedZone.name}</div>
                    <div style={{ fontSize:"11px", color:C.textMuted, marginTop:"4px" }}>{selectedZone.desc}</div>
                    <div style={{ fontSize:"11px", color:C.war, marginTop:"4px" }}>⚔ {zoneSoldiers.filter(s=>s.deployed).length} already deployed · {zoneSoldiers.length} total</div>
                  </div>
                  <button style={styles.btn("ghost")} onClick={()=>setSelectedZone(null)}>✕</button>
                </div>
              </div>

              <div style={styles.card}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"10px" }}>
                  <div style={{ fontSize:"12px", fontWeight:700 }}>Select soldiers to deploy</div>
                  <div style={{ display:"flex", gap:"6px" }}>
                    <button style={styles.btn("ghost")} onClick={selectAll}>All</button>
                    <button style={styles.btn("ghost")} onClick={clearSelection}>Clear</button>
                  </div>
                </div>
                <div style={{ maxHeight:"240px", overflow:"auto", marginBottom:"12px" }}>
                  {zoneSoldiers.length===0 ? (
                    <div style={{ textAlign:"center", padding:"20px", color:C.textFaint, fontSize:"12px" }}>No soldiers assigned to this zone</div>
                  ) : zoneSoldiers.map(s => {
                    const isSelected = selectedSoldiers.includes(s.id);
                    const meta = statusMeta(overallHealth(s));
                    return (
                      <div key={s.id} onClick={()=>toggleSoldierSelect(s.id)} style={{ display:"flex", alignItems:"center", gap:"10px", padding:"9px 12px", marginBottom:"5px", borderRadius:"8px", border:`1.5px solid ${isSelected?C.war:C.border}`, background:isSelected?`${C.war}08`:C.surface, cursor:"pointer" }}>
                        <div style={{ width:"18px", height:"18px", borderRadius:"4px", border:`2px solid ${isSelected?C.war:C.border}`, background:isSelected?C.war:"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                          {isSelected && <span style={{ color:"#fff", fontSize:"10px" }}>✓</span>}
                        </div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:"12px", fontWeight:600 }}>{s.name}</div>
                          <div style={{ fontSize:"10px", color:C.textFaint }}>{s.id} · {s.rank} · <span style={{ color:s.regimentColor }}>{s.regiment}</span></div>
                        </div>
                        <span style={styles.badge(meta.variant)}>{meta.label}</span>
                        {s.deployed && <span style={{ fontSize:"9px", color:C.war, fontWeight:700 }}>⚔</span>}
                      </div>
                    );
                  })}
                </div>
                <button style={{ ...styles.btn("war"), width:"100%", padding:"12px" }} onClick={deploySelected} disabled={selectedSoldiers.length===0}>
                  ⚔ Deploy {selectedSoldiers.length>0?`${selectedSoldiers.length} soldiers`:"selected soldiers"} to {selectedZone.name}
                </button>
                <div style={{ fontSize:"10px", color:C.textFaint, marginTop:"6px", textAlign:"center" }}>{selectedSoldiers.length} of {zoneSoldiers.length} selected</div>
              </div>
            </React.Fragment>
          )}
        </div>
      </div>
    </div>
  );
}

function SoldierMiniCard({ s, selected, onToggle }) {
  const health = overallHealth(s);
  const meta = statusMeta(health);
  return (
    <div onClick={onToggle} style={{
      background: selected ? `${C.war}10` : C.surface,
      border: `1.5px solid ${selected ? C.war : C.border}`,
      borderRadius:"10px", padding:"12px", cursor:"pointer",
      transition:"all 0.15s", position:"relative",
    }}>
      {selected && (
        <div style={{ position:"absolute", top:"8px", right:"8px", background:C.war, color:"#fff", borderRadius:"4px", padding:"1px 6px", fontSize:"9px", fontWeight:700 }}>
          ⚔ WAR
        </div>
      )}
      <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"8px" }}>
        <div style={{ width:"34px", height:"34px", borderRadius:"8px", background:`${s.regimentColor}18`, border:`1.5px solid ${s.regimentColor}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"11px", fontWeight:700, color:s.regimentColor, flexShrink:0 }}>
          {s.name.split(" ").map(p=>p[0]).slice(0,2).join("")}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:"12px", fontWeight:700, color:C.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{s.name}</div>
          <div style={{ fontSize:"10px", color:C.textFaint }}>{s.id} · {s.rank} · <span style={{ color:s.regimentColor }}>{s.regiment}</span></div>
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"4px" }}>
        {[
          { l:"TEMP", v:`${s.temp}°`, st:vitalStatus(s.temp,"temp") },
          { l:"O2", v:`${s.o2}%`, st:vitalStatus(s.o2,"o2") },
          { l:"STR", v:`${s.stress}%`, st:vitalStatus(s.stress,"stress") },
          { l:"HYD", v:`${s.hydration}%`, st:vitalStatus(s.hydration,"hydration") },
        ].map(v => (
          <div key={v.l} style={{ textAlign:"center" }}>
            <div style={{ fontSize:"8px", color:C.textFaint, fontWeight:600 }}>{v.l}</div>
            <div style={{ fontSize:"11px", fontFamily:mono, fontWeight:700, color:vitalColor(v.st) }}>{v.v}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop:"8px" }}>
        <span style={styles.badge(meta.variant)}>{meta.label}</span>
      </div>
    </div>
  );
}

function AIResultPanel({ result, onClose }) {
  if (!result) return null;
  const meta = statusMeta(result.status);
  const dutyColor = result.duty_status && result.duty_status.includes("UNFIT") ? C.critical : result.duty_status && result.duty_status.includes("LIMITED") ? C.warn : C.healthy;
  return (
    <div style={{ position:"fixed", top:0, left:0, right:0, bottom:0, background:"rgba(15,23,42,0.5)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:"20px" }}>
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:"16px", padding:"28px", maxWidth:"500px", width:"100%", boxShadow:"0 20px 60px rgba(15,23,42,0.25)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"14px", marginBottom:"20px" }}>
          <div style={{ width:"52px", height:"52px", borderRadius:"14px", background:meta.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"24px", flexShrink:0 }}>
            {result.status==="CRITICAL" ? "🚨" : result.status==="AT_RISK" ? "⚠️" : "✅"}
          </div>
          <div>
            <div style={{ fontSize:"20px", fontWeight:800, color:meta.color }}>{meta.label}</div>
            <div style={{ fontSize:"12px", color:C.textFaint }}>AI confidence: {result.confidence}%</div>
          </div>
        </div>
        <div style={{ marginBottom:"16px" }}>
          {[["HEALTHY",C.healthy],["AT_RISK",C.warn],["CRITICAL",C.critical]].map(([label,color]) => {
            const pct = result.probabilities && result.probabilities[label]||0;
            return (
              <div key={label} style={{ marginBottom:"8px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}>
                  <span style={{ fontSize:"12px", color:C.textMuted, fontWeight:600 }}>{label.replace("_"," ")}</span>
                  <span style={{ fontSize:"12px", fontFamily:mono, fontWeight:700 }}>{pct}%</span>
                </div>
                <div style={styles.progressOuter}><div style={styles.progressInner(pct,color)} /></div>
              </div>
            );
          })}
        </div>
        {result.issues && result.issues.length > 0 && (
          <div style={{ marginBottom:"14px", background:C.criticalBg, borderRadius:"10px", padding:"12px" }}>
            <div style={{ fontSize:"11px", color:C.critical, fontWeight:700, marginBottom:"6px" }}>ISSUES DETECTED</div>
            {result.issues.map((issue,i) => <div key={i} style={{ fontSize:"12px", color:"#7F1D1D" }}>• {issue}</div>)}
          </div>
        )}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"16px" }}>
          <div style={{ background:C.surfaceMuted, borderRadius:"10px", padding:"12px" }}>
            <div style={{ fontSize:"10px", color:C.textFaint, fontWeight:700, marginBottom:"4px" }}>RECOMMENDATION</div>
            <div style={{ fontSize:"12px", color:C.text, fontWeight:600 }}>{result.recommendation}</div>
          </div>
          <div style={{ background:C.surfaceMuted, borderRadius:"10px", padding:"12px" }}>
            <div style={{ fontSize:"10px", color:C.textFaint, fontWeight:700, marginBottom:"4px" }}>DUTY STATUS</div>
            <div style={{ fontSize:"12px", color:dutyColor, fontWeight:700 }}>{result.duty_status}</div>
          </div>
        </div>
        {result.commander_alert && (
          <div style={{ background:C.warnBg, borderRadius:"8px", padding:"10px", marginBottom:"14px", textAlign:"center" }}>
            <span style={{ fontSize:"12px", color:C.warn, fontWeight:600 }}>📣 Commander alert sent</span>
          </div>
        )}
        <button style={{ ...styles.btn("primary"), width:"100%", padding:"11px" }} onClick={onClose}>Done</button>
      </div>
    </div>
  );
}

function HealthModule({ soldiers, setSoldiers }) {
  const [activeTab, setActiveTab] = useState("warriors");
  const [search, setSearch] = useState("");
  const [regFilter, setRegFilter] = useState("ALL");
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [formMsg, setFormMsg] = useState(null);
  const [aiHistory, setAiHistory] = useState([]);

  // Live vitals update for deployed soldiers every 5s
  useEffect(() => {
    const iv = setInterval(() => {
      setSoldiers(prev => prev.map(s => {
        if (!s.deployed) return s;
        return {
          ...s,
          temp: parseFloat(Math.max(97,Math.min(103,s.temp+(Math.random()-0.45)*0.3)).toFixed(1)),
          o2: Math.max(90,Math.min(100,s.o2+randBetween(-1,1))),
          stress: Math.max(20,Math.min(100,s.stress+randBetween(-3,4))),
          hydration: Math.max(25,Math.min(100,s.hydration+randBetween(-2,1))),
        };
      }));
    }, 5000);
    return () => clearInterval(iv);
  }, [setSoldiers]);

  const deployedSoldiers = soldiers.filter(s => s.deployed);
  const regiments = REGIMENTS.map(r => ({
    ...r,
    soldiers: soldiers.filter(s => s.regiment === r.id),
    deployed: soldiers.filter(s => s.regiment === r.id && s.deployed).length,
  }));

  const filtered = soldiers.filter(s => {
    const matchReg = regFilter==="ALL" || s.regiment===regFilter;
    const q = search.toLowerCase();
    return matchReg && (!q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q));
  });

  const toggleDeploy = (id) => {
    setSoldiers(prev => prev.map(s => {
      if (s.id !== id) return s;
      const nowDeployed = !s.deployed;
      return { ...s, deployed: nowDeployed, ...(nowDeployed ? liveVitals() : stdVitals()) };
    }));
  };

  const deployRegiment = (regId) => {
    const allDeployed = soldiers.filter(s => s.regiment===regId).every(s => s.deployed);
    setSoldiers(prev => prev.map(s => {
      if (s.regiment !== regId) return s;
      const nowDeployed = !allDeployed;
      return { ...s, deployed: nowDeployed, ...(nowDeployed ? liveVitals() : stdVitals()) };
    }));
  };

  const clearAll = () => setSoldiers(prev => prev.map(s => ({ ...s, deployed:false, ...stdVitals() })));

  const handleVitalsSubmit = async () => {
    const { soldier_id, temp, o2, stress, hydration } = form;
    if (!soldier_id || !temp || !o2 || !stress || !hydration) {
      setFormMsg({ type:"error", text:"Please fill all fields." });
      return;
    }
    setSubmitting(true);
    setFormMsg(null);
    try {
      const res = await fetch(`${API}/api/vitals`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ soldier_id, hr:80, temp:+temp, o2:+o2, bp_sys:120, bp_dia:80, stress:+stress, hydration:+hydration }),
      });
      const data = await res.json();
      if (data.success) {
        setAiResult(data.prediction);
        const soldier = soldiers.find(s => s.id===soldier_id);
        setAiHistory(prev => [{ time:new Date().toLocaleTimeString(), soldier_id, name:soldier && soldier.name||soldier_id, status:data.prediction.status, confidence:data.prediction.confidence, duty:data.prediction.duty_status, rec:data.prediction.recommendation }, ...prev.slice(0,19)]);
        setForm(EMPTY_FORM);
      } else { setFormMsg({ type:"error", text:data.error }); }
    } catch(e) {
      setFormMsg({ type:"error", text:"Backend not reachable — run: python app.py" });
    }
    setSubmitting(false);
  };

  const deployedCritical = deployedSoldiers.filter(s => overallHealth(s)==="CRITICAL").length;
  const deployedAtRisk = deployedSoldiers.filter(s => overallHealth(s)==="AT_RISK").length;
  const deployedHealthy = deployedSoldiers.filter(s => overallHealth(s)==="HEALTHY").length;

  return (
    <div>
      <AIResultPanel result={aiResult} onClose={() => setAiResult(null)} />

      {/* Stats */}
      <div style={styles.grid4}>
        <div style={styles.statCard()}>
          <div style={styles.statAccent(C.war)} />
          <div style={{ ...styles.statValue, color:C.war }}>{deployedSoldiers.length}</div>
          <div style={styles.statLabel}>⚔ Deployed Warriors</div>
          <div style={{ fontSize:"10px", color:C.textFaint, marginTop:"2px" }}>Selected for battle</div>
        </div>
        <div style={styles.statCard()}>
          <div style={styles.statAccent(C.healthy)} />
          <div style={{ ...styles.statValue, color:C.healthy }}>{deployedHealthy}</div>
          <div style={styles.statLabel}>Fit for Combat</div>
        </div>
        <div style={styles.statCard()}>
          <div style={styles.statAccent(C.warn)} />
          <div style={{ ...styles.statValue, color:C.warn }}>{deployedAtRisk}</div>
          <div style={styles.statLabel}>At Risk</div>
        </div>
        <div style={styles.statCard()}>
          <div style={styles.statAccent(C.critical)} />
          <div style={{ ...styles.statValue, color:C.critical }}>{deployedCritical}</div>
          <div style={styles.statLabel}>Critical</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:"4px", margin:"20px 0 16px", borderBottom:`1px solid ${C.border}` }}>
        {[
          { id:"warriors", label:"⚔ Battlefield Warriors" },
          { id:"selectedmap", label:"🗺 Selected Map" },
          { id:"addsoldier", label:"➕ Add Soldier" },
          { id:"vitals", label:"🧪 AI Health Predict" },
          { id:"history", label:`📋 AI History (${aiHistory.length})` },
        ].map(t => (
          <button key={t.id} style={styles.navBtn(activeTab===t.id)} onClick={() => { setActiveTab(t.id); setFormMsg(null); }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* BATTLEFIELD WARRIORS TAB */}
      {activeTab==="warriors" && (
        <React.Fragment>
          {/* Regiment quick-deploy */}
          <div style={{ ...styles.card, background:`${C.war}06`, border:`1px solid ${C.war}30` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"14px" }}>
              <div style={{ fontSize:"13px", fontWeight:700, color:C.war }}>⚔ Regiment Battle Deployment</div>
              <button style={styles.btn("ghost")} onClick={clearAll}>Clear All</button>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:"10px" }}>
              {regiments.map(r => {
                const allDep = r.soldiers.length > 0 && r.soldiers.every(s => s.deployed);
                return (
                  <div key={r.id} style={{ background:C.surface, border:`1.5px solid ${allDep ? r.color : C.border}`, borderRadius:"10px", padding:"12px", cursor:"pointer", transition:"all 0.15s", background: allDep ? `${r.color}10` : C.surface }} onClick={() => deployRegiment(r.id)}>
                    <div style={{ display:"flex", alignItems:"center", gap:"6px", marginBottom:"8px" }}>
                      <div style={{ width:"10px", height:"10px", borderRadius:"50%", background:r.color }} />
                      <span style={{ fontSize:"11px", fontWeight:700, color:r.color }}>{r.name}</span>
                    </div>
                    <div style={{ fontSize:"18px", fontWeight:800, color:C.text }}>{r.deployed}/{r.soldiers.length}</div>
                    <div style={{ fontSize:"9px", color:C.textFaint, marginTop:"2px" }}>Deployed / Total</div>
                    {allDep && <div style={{ fontSize:"9px", color:r.color, fontWeight:700, marginTop:"4px" }}>⚔ FULLY DEPLOYED</div>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Individual selection */}
          <div style={{ display:"flex", gap:"10px", flexWrap:"wrap", alignItems:"center", marginBottom:"14px" }}>
            <input style={{ ...styles.input, maxWidth:"240px" }} placeholder="Search soldier..." value={search} onChange={e => setSearch(e.target.value)} />
            <div style={{ display:"flex", gap:"6px" }}>
              <button style={styles.filterBtn(regFilter==="ALL")} onClick={() => setRegFilter("ALL")}>All</button>
              {REGIMENTS.map(r => <button key={r.id} style={styles.filterBtn(regFilter===r.id,r.color)} onClick={() => setRegFilter(r.id)}>{r.id}</button>)}
            </div>
            <div style={{ display:"flex", gap:"6px" }}>
              <button style={styles.filterBtn(false, C.war)} onClick={() => setRegFilter("DEPLOYED")}>⚔ Deployed Only</button>
            </div>
            <span style={{ fontSize:"11px", color:C.textFaint, marginLeft:"auto" }}>
              {deployedSoldiers.length} deployed · {soldiers.length - deployedSoldiers.length} standard
            </span>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"10px" }}>
            {(regFilter==="DEPLOYED" ? soldiers.filter(s=>s.deployed) : filtered).map(s => (
              <SoldierMiniCard key={s.id} s={s} selected={s.deployed} onToggle={() => toggleDeploy(s.id)} />
            ))}
          </div>

          {/* Deployed warriors detail */}
          {deployedSoldiers.length > 0 && (
            <div style={{ ...styles.card, marginTop:"20px", border:`1px solid ${C.war}30` }}>
              <div style={styles.cardTitle}>⚔ Active Warriors — Live Health Monitor</div>
              <div style={{ fontSize:"11px", color:C.textFaint, marginBottom:"14px" }}>
                Vitals update every 5s · Standard ranges: Temp 97-99°F · O2 95-100% · Stress &lt;50% · Hydration &gt;65%
              </div>
              <div style={{ overflowX:"auto" }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {["ID","Name","Regiment","Zone","Temp°F","O2%","Stress%","Hydra%","Status"].map(h => (
                        <th key={h} style={styles.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {deployedSoldiers.map(s => {
                      const health = overallHealth(s);
                      const meta = statusMeta(health);
                      return (
                        <tr key={s.id} style={{ background: health==="CRITICAL" ? `${C.critical}06` : health==="AT_RISK" ? `${C.warn}05` : C.surface }}>
                          <td style={styles.td}>{s.id}</td>
                          <td style={{ ...styles.td, fontWeight:600 }}>{s.name}</td>
                          <td style={{ ...styles.td, color:s.regimentColor, fontWeight:600 }}>{s.regiment}</td>
                          <td style={{ ...styles.td, fontSize:"11px", color:C.textFaint }}>{s.zoneName}</td>
                          <td style={{ ...styles.td, color:vitalColor(vitalStatus(s.temp,"temp")), fontFamily:mono }}>{s.temp}°</td>
                          <td style={{ ...styles.td, color:vitalColor(vitalStatus(s.o2,"o2")), fontFamily:mono }}>{s.o2}%</td>
                          <td style={{ ...styles.td, color:vitalColor(vitalStatus(s.stress,"stress")), fontFamily:mono }}>{s.stress}%</td>
                          <td style={{ ...styles.td, color:vitalColor(vitalStatus(s.hydration,"hydration")), fontFamily:mono }}>{s.hydration}%</td>
                          <td style={styles.td}><span style={styles.badge(meta.variant)}>{meta.label}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </React.Fragment>
      )}

      {/* SELECTED MAP TAB */}
      {activeTab==="selectedmap" && (
        <SelectedMapTab soldiers={soldiers} setSoldiers={setSoldiers} />
      )}

      {/* ADD SOLDIER TAB */}
      {activeTab==="addsoldier" && (
        <div style={{ ...styles.card, maxWidth:"640px" }}>
          <div style={styles.cardTitle}>➕ Add New Soldier to Regiment</div>
          <div style={{ fontSize:"11.5px", color:C.textFaint, marginBottom:"16px" }}>
            New soldier will be added to the roster with standard healthy vitals.
          </div>
          {formMsg && (
            <div style={{ padding:"10px 14px", marginBottom:"14px", borderRadius:"8px", background:formMsg.type==="error"?C.criticalBg:C.healthyBg, color:formMsg.type==="error"?C.critical:C.healthy, fontSize:"13px" }}>
              {formMsg.text}
            </div>
          )}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
            <div>
              <label style={styles.label}>Soldier ID *</label>
              <input style={styles.input} placeholder="e.g. S101" value={form.soldier_id} onChange={e => setForm(f=>({...f,soldier_id:e.target.value}))} />
            </div>
            <div>
              <label style={styles.label}>Full Name *</label>
              <input style={styles.input} placeholder="e.g. Ramesh Kumar" value={form.name||""} onChange={e => setForm(f=>({...f,name:e.target.value}))} />
            </div>
            <div>
              <label style={styles.label}>Regiment</label>
              <select style={styles.input} value={form.regiment} onChange={e => setForm(f=>({...f,regiment:e.target.value}))}>
                {REGIMENTS.map(r => <option key={r.id} value={r.id}>{r.id} — {r.name}</option>)}
              </select>
            </div>
            <div>
              <label style={styles.label}>Rank</label>
              <select style={styles.input} value={form.rank} onChange={e => setForm(f=>({...f,rank:e.target.value}))}>
                {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label style={styles.label}>Zone</label>
              <select style={styles.input} value={form.zone} onChange={e => setForm(f=>({...f,zone:e.target.value}))}>
                {ZONES.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display:"flex", gap:"10px", marginTop:"16px" }}>
            <button style={styles.btn("success")} onClick={() => {
              if (!form.soldier_id || !form.name) { setFormMsg({type:"error",text:"Soldier ID and Name are required!"}); return; }
              const reg = REGIMENTS.find(r=>r.id===form.regiment)||REGIMENTS[0];
              const zone = ZONES.find(z=>z.id===form.zone)||ZONES[0];
              const newSoldier = {
                id: form.soldier_id, name: form.name, rank: form.rank||"Sepoy",
                regiment: reg.id, regimentName: reg.name, regimentColor: reg.color,
                zone: zone.id, zoneName: zone.name, deployed: false,
                ...stdVitals(),
              };
              setSoldiers(prev => [...prev, newSoldier]);
              setFormMsg({type:"success", text:`✅ ${form.name} (${form.soldier_id}) added to ${reg.name}!`});
              setForm(EMPTY_FORM);
            }}>
              💾 Save Soldier
            </button>
            <button style={styles.btn("ghost")} onClick={() => { setForm(EMPTY_FORM); setFormMsg(null); }}>Reset</button>
          </div>
        </div>
      )}

      {/* AI PREDICT TAB */}
      {activeTab==="vitals" && (
        <div style={{ ...styles.card, maxWidth:"600px" }}>
          <div style={styles.cardTitle}>🧪 AI Health Prediction</div>
          <div style={{ fontSize:"11.5px", color:C.textFaint, marginBottom:"16px" }}>
            4 vitals analysis → HEALTHY / AT RISK / CRITICAL + Duty status
          </div>
          {formMsg && (
            <div style={{ padding:"10px 14px", marginBottom:"14px", borderRadius:"8px", background:formMsg.type==="error" ? C.criticalBg : C.healthyBg, color:formMsg.type==="error" ? C.critical : C.healthy, fontSize:"13px" }}>
              {formMsg.text}
            </div>
          )}
          <div style={{ marginBottom:"14px" }}>
            <label style={styles.label}>Soldier ID *</label>
            <div style={{ display:"flex", gap:"8px" }}>
              <input style={{ ...styles.input, maxWidth:"160px" }} placeholder="e.g. S001" value={form.soldier_id} onChange={e => setForm(f=>({...f,soldier_id:e.target.value}))} />
              <select style={styles.input} onChange={e => setForm(f=>({...f,soldier_id:e.target.value}))}>
                <option value="">— pick deployed warrior —</option>
                {deployedSoldiers.map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:"12px", marginBottom:"16px" }}>
            {[
              { key:"temp", label:"Temperature", ph:"97–102", unit:"°F", hint:"Std: 97–99°F" },
              { key:"o2", label:"Oxygen Saturation", ph:"90–100", unit:"%", hint:"Std: 95–100%" },
              { key:"stress", label:"Stress Level", ph:"0–100", unit:"%", hint:"Std: <50%" },
              { key:"hydration", label:"Hydration", ph:"0–100", unit:"%", hint:"Std: >65%" },
            ].map(({ key,label,ph,unit,hint }) => (
              <div key={key}>
                <label style={styles.label}>{label}</label>
                <div style={{ position:"relative" }}>
                  <input style={{ ...styles.input, paddingRight:"36px" }} type="number" placeholder={ph} value={form[key]} onChange={e => setForm(f=>({...f,[key]:e.target.value}))} />
                  <span style={{ position:"absolute", right:"8px", top:"50%", transform:"translateY(-50%)", fontSize:"10px", color:C.textFaint }}>{unit}</span>
                </div>
                <div style={{ fontSize:"9px", color:C.textFaint, marginTop:"2px" }}>{hint}</div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex", gap:"10px" }}>
            <button style={styles.btn("primary")} onClick={handleVitalsSubmit} disabled={submitting}>
              {submitting ? "Analyzing…" : "🧠 Analyze with AI"}
            </button>
            <button style={styles.btn("ghost")} onClick={() => { setForm(EMPTY_FORM); setFormMsg(null); }}>Reset</button>
          </div>
        </div>
      )}

      {/* AI HISTORY TAB */}
      {activeTab==="history" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>AI Prediction History</div>
          {aiHistory.length===0 && <div style={{ textAlign:"center", padding:"40px", color:C.textFaint, fontSize:"13px" }}>No predictions yet.</div>}
          {aiHistory.length>0 && (
            <table style={styles.table}>
              <thead>
                <tr>{["Time","Soldier","Status","Confidence","Duty","Recommendation"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {aiHistory.map((h,i) => {
                  const m = statusMeta(h.status);
                  return (
                    <tr key={i} style={{ background: i%2===0 ? C.surface : C.surfaceMuted }}>
                      <td style={{ ...styles.td, fontSize:"11px", color:C.textFaint }}>{h.time}</td>
                      <td style={styles.td}><div style={{ fontWeight:600 }}>{h.name}</div><div style={{ fontSize:"10px", color:C.textFaint }}>{h.soldier_id}</div></td>
                      <td style={styles.td}><span style={styles.badge(m.variant)}>{m.label}</span></td>
                      <td style={{ ...styles.td, fontFamily:mono, fontWeight:700, color:m.color }}>{h.confidence}%</td>
                      <td style={{ ...styles.td, fontSize:"11px", fontWeight:600, color:h.duty && h.duty.includes("UNFIT") ? C.critical : h.duty && h.duty.includes("LIMITED") ? C.warn : C.healthy }}>{h.duty}</td>
                      <td style={{ ...styles.td, fontSize:"11px", color:C.textMuted }}>{h.rec}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================
// MODULE 2 — THREAT DETECTION
// ============================================
function ThreatModule({ deployedSoldiers }) {
  const [alerts, setAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [reminderTarget, setReminderTarget] = useState("");
  const [reminderMsg, setReminderMsg] = useState("");
  const [reminderLog, setReminderLog] = useState([]);
  const [broadcastMsg, setBroadcastMsg] = useState("");

  useEffect(() => {
    const types = ["Perimeter Breach","Suspicious Movement","Drone Detected","Sniper Position","IED Suspected","Enemy Vehicle"];
    const initial = Array.from({length:8}, (_,i) => ({
      id:`T${i+1}`, type:randItem(types), zone:(deployedSoldiers.length>0 ? randItem(deployedSoldiers).zoneName : "Unknown")||"Unknown",
      level:randItem(["Critical","Critical","High","High","Medium","Low"]),
      confidence:randBetween(55,99), time:new Date().toLocaleTimeString(), acked:false,
      assignedTo: deployedSoldiers.length>0 ? randItem(deployedSoldiers).id : "—",
    }));
    setAlerts(initial);
  }, [deployedSoldiers.length]);

  useEffect(() => {
    const iv = setInterval(() => {
      if (deployedSoldiers.length===0) return;
      const types = ["Perimeter Breach","Suspicious Movement","Drone Detected","Sniper Position","IED Suspected"];
      setAlerts(prev => [{
        id:`T${Date.now()}`, type:randItem(types),
        zone: randItem(deployedSoldiers).zoneName,
        level:randItem(["Critical","High","High","Medium","Low"]),
        confidence:randBetween(60,99), time:new Date().toLocaleTimeString(), acked:false,
        assignedTo: randItem(deployedSoldiers).id,
      }, ...prev.slice(0,19)]);
    }, 8000);
    return () => clearInterval(iv);
  }, [deployedSoldiers]);

  const ackAlert = (id) => setAlerts(prev => prev.map(a => a.id===id ? {...a,acked:true} : a));

  if (deployedSoldiers.length===0) {
    return (
      <div style={{ ...styles.card, textAlign:"center", padding:"60px" }}>
        <div style={{ fontSize:"40px", marginBottom:"16px" }}>⚔</div>
        <div style={{ fontSize:"16px", fontWeight:700, color:C.textMuted, marginBottom:"8px" }}>No Warriors Deployed</div>
        <div style={{ fontSize:"13px", color:C.textFaint }}>Go to Health Monitor → Battlefield Warriors → Select soldiers/regiment for battle</div>
      </div>
    );
  }

  const levels = ["Critical","High","Medium","Low"];
  const levelCounts = levels.map(l => ({ level:l, count:alerts.filter(a=>a.level===l).length }));

  return (
    <div>
      <div style={{ ...styles.card, background:`${C.war}06`, border:`1px solid ${C.war}22` }}>
        <span style={{ fontSize:"12px", color:C.war, fontWeight:700 }}>⚔ Monitoring {deployedSoldiers.length} deployed warriors · {[...new Set(deployedSoldiers.map(s=>s.regimentName))].join(", ")}</span>
      </div>

      <div style={{ display:"flex", gap:"4px", marginBottom:"16px", borderBottom:`1px solid ${C.border}` }}>
        {["dashboard","alerts","reminders"].map(t => (
          <button key={t} style={styles.navBtn(activeTab===t)} onClick={() => setActiveTab(t)}>
            {t==="dashboard" ? "Dashboard" : t==="alerts" ? "Live Alerts" : "Reminders"}
          </button>
        ))}
      </div>

      {activeTab==="dashboard" && (
        <React.Fragment>
          <div style={styles.grid4}>
            {levelCounts.map(({level,count}) => {
              const m = threatMeta(level);
              return (
                <div key={level} style={styles.statCard()}>
                  <div style={styles.statAccent(m.color)} />
                  <div style={{ ...styles.statValue, color:m.color }}>{count}</div>
                  <div style={styles.statLabel}>{level}</div>
                </div>
              );
            })}
          </div>
          <div style={{ ...styles.card, marginTop:"16px" }}>
            <div style={styles.cardTitle}>Deployed Warriors Zone Summary</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"12px" }}>
              {[...new Set(deployedSoldiers.map(s=>s.zoneName))].map(zone => {
                const zoneAlerts = alerts.filter(a=>a.zone===zone);
                const zoneSoldiers = deployedSoldiers.filter(s=>s.zoneName===zone);
                const zoneData = ZONES.find(z=>z.name===zone);
                const m = threatMeta(zoneData && zoneData.threat||"Low");
                return (
                  <div key={zone} style={{ background:C.surfaceMuted, borderRadius:"10px", padding:"14px" }}>
                    <div style={{ fontSize:"11.5px", color:m.color, fontWeight:700, marginBottom:"6px" }}>{zone}</div>
                    <div style={{ fontSize:"22px", fontWeight:800, color:C.text }}>{zoneAlerts.length}</div>
                    <div style={{ fontSize:"10px", color:C.textFaint }}>Threats · {zoneSoldiers.length} warriors</div>
                  </div>
                );
              })}
            </div>
          </div>
        </React.Fragment>
      )}

      {activeTab==="alerts" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>Live Alerts — Updates every 8s</div>
          <div style={{ maxHeight:"500px", overflow:"auto" }}>
            {alerts.map(a => {
              const m = threatMeta(a.level);
              return (
                <div key={a.id} style={{ display:"flex", alignItems:"center", gap:"12px", padding:"12px 14px", marginBottom:"8px", borderRadius:"10px", background:a.acked ? C.surfaceMuted : m.bg, opacity:a.acked ? 0.55 : 1 }}>
                  <span style={styles.badge(a.level==="Critical"?"critical":a.level==="High"?"warn":a.level==="Medium"?"info":"healthy")}>{a.level}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:"13px" }}>{a.type}</div>
                    <div style={{ fontSize:"11px", color:C.textMuted }}>{a.zone} · {a.time} · Assigned {a.assignedTo}</div>
                  </div>
                  <div style={{ textAlign:"right", minWidth:"80px" }}>
                    <div style={{ fontSize:"12px", fontFamily:mono }}>{a.confidence}%</div>
                    <div style={styles.progressOuter}><div style={styles.progressInner(a.confidence,m.color)} /></div>
                  </div>
                  {!a.acked && <button style={styles.btn("success")} onClick={() => ackAlert(a.id)}>Ack</button>}
                  {a.acked && <span style={{ fontSize:"11px", color:C.healthy, fontWeight:600 }}>✓</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab==="reminders" && (
        <div style={styles.grid2}>
          <div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Send Reminder to Warrior</div>
              <div style={{ marginBottom:"12px" }}>
                <label style={styles.label}>Warrior</label>
                <select style={styles.input} value={reminderTarget} onChange={e => setReminderTarget(e.target.value)}>
                  <option value="">Select warrior</option>
                  {deployedSoldiers.map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
                </select>
              </div>
              <div style={{ marginBottom:"12px" }}>
                <label style={styles.label}>Message</label>
                <textarea style={{ ...styles.input, height:"80px", resize:"vertical" }} value={reminderMsg} onChange={e => setReminderMsg(e.target.value)} placeholder="e.g. Enemy movement detected. Stay alert." />
              </div>
              <button style={styles.btn("warn")} onClick={() => { if(!reminderTarget||!reminderMsg)return; setReminderLog(prev=>[{time:new Date().toLocaleTimeString(),target:(deployedSoldiers.find(s=>s.id===reminderTarget) ? deployedSoldiers.find(s=>s.id===reminderTarget).name : reminderTarget)||reminderTarget,msg:reminderMsg,type:"individual"},...prev.slice(0,19)]); setReminderTarget(""); setReminderMsg(""); }}>Send</button>
            </div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Broadcast to All Warriors</div>
              <textarea style={{ ...styles.input, height:"80px", resize:"vertical", marginBottom:"12px" }} value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)} placeholder="e.g. Red alert — hold position!" />
              <button style={styles.btn("danger")} onClick={() => { if(!broadcastMsg)return; setReminderLog(prev=>[{time:new Date().toLocaleTimeString(),target:"All warriors",msg:broadcastMsg,type:"broadcast"},...prev.slice(0,19)]); setBroadcastMsg(""); }}>Broadcast</button>
            </div>
          </div>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Message Log</div>
            {reminderLog.length===0 && <div style={{ textAlign:"center", padding:"24px", color:C.textFaint, fontSize:"12px" }}>No messages sent.</div>}
            {reminderLog.map((r,i) => (
              <div key={i} style={{ padding:"10px 12px", marginBottom:"8px", borderRadius:"8px", background:r.type==="broadcast"?C.criticalBg:C.infoBg }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}>
                  <span style={{ fontSize:"10px", color:r.type==="broadcast"?C.critical:C.info, fontWeight:700 }}>{r.type==="broadcast"?"BROADCAST":"INDIVIDUAL"}</span>
                  <span style={{ fontSize:"10px", color:C.textFaint }}>{r.time}</span>
                </div>
                <div style={{ fontSize:"11px", color:C.warn, fontWeight:600, marginBottom:"2px" }}>→ {r.target}</div>
                <div style={{ fontSize:"12px" }}>{r.msg}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// MODULE 3 — SILENT GESTURE (Camera)
// ============================================
const GESTURES = [
  { id:1, code:"MOVE-FWD", label:"Move Forward", icon:"⬆️", category:"MOVEMENT", desc:"Advance to next position", fingers:"4 fingers up" },
  { id:2, code:"HALT", label:"Halt", icon:"✋", category:"MOVEMENT", desc:"Stop all movement", fingers:"All 5 fingers" },
  { id:3, code:"FLANK-L", label:"Flank Left", icon:"↙️", category:"MOVEMENT", desc:"Flank from left", fingers:"Index+Middle left" },
  { id:4, code:"FLANK-R", label:"Flank Right", icon:"↘️", category:"MOVEMENT", desc:"Flank from right", fingers:"Index+Middle right" },
  { id:5, code:"RETREAT", label:"Retreat", icon:"⬇️", category:"MOVEMENT", desc:"Fall back to base", fingers:"Thumb only" },
  { id:6, code:"OPEN-FIRE", label:"Open Fire", icon:"🔥", category:"COMBAT", desc:"Engage target", fingers:"Closed fist" },
  { id:7, code:"CEASEFIRE", label:"Cease Fire", icon:"🛑", category:"COMBAT", desc:"Stop firing", fingers:"Open palm" },
  { id:8, code:"COVER", label:"Take Cover", icon:"🛡️", category:"COMBAT", desc:"Find defensive position", fingers:"2 fingers V" },
  { id:9, code:"AMBUSH", label:"Ambush", icon:"⚡", category:"COMBAT", desc:"Set ambush", fingers:"3 fingers" },
  { id:10, code:"MINE", label:"Mine Detected", icon:"💣", category:"DANGER", desc:"Landmine in area", fingers:"Thumb+Pinky" },
  { id:11, code:"SNIPER", label:"Sniper Alert", icon:"🎯", category:"DANGER", desc:"Sniper nearby", fingers:"Index finger" },
  { id:12, code:"CHEMICAL", label:"Chemical Alert", icon:"☣️", category:"DANGER", desc:"Chemical hazard", fingers:"X cross fingers" },
  { id:13, code:"DRONE", label:"Hostile Drone", icon:"🚁", category:"DANGER", desc:"Enemy drone", fingers:"Rotate hand" },
  { id:14, code:"REGROUP", label:"Regroup", icon:"🔄", category:"INFO", desc:"Rally at checkpoint", fingers:"Circle motion" },
  { id:15, code:"MEDIC", label:"Medic Needed", icon:"🏥", category:"INFO", desc:"Medical help needed", fingers:"M shape" },
  { id:16, code:"CLEAR", label:"Area Clear", icon:"✅", category:"INFO", desc:"Zone is safe", fingers:"OK sign" },
  { id:17, code:"ENEMY", label:"Enemy Spotted", icon:"👁️", category:"INFO", desc:"Hostile contact", fingers:"V to eyes" },
];

function GestureModule({ deployedSoldiers }) {
  const [cameraOn, setCameraOn] = useState(false);
  const [catFilter, setCatFilter] = useState("ALL");
  const [selectedGesture, setSelectedGesture] = useState(null);
  const [detectedGesture, setDetectedGesture] = useState(null);
  const [target, setTarget] = useState("ALL");
  const [signalLog, setSignalLog] = useState([]);
  const [cameraError, setCameraError] = useState("");
  const [detecting, setDetecting] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectRef = useRef(null);

  const cats = ["ALL","MOVEMENT","COMBAT","DANGER","INFO"];
  const catColors = { MOVEMENT:C.primary, COMBAT:C.critical, DANGER:C.warn, INFO:C.healthy };

  const startCamera = async () => {
    try {
      setCameraError("");
      const stream = await navigator.mediaDevices.getUserMedia({ video:true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOn(true);
      startAutoDetect();
    } catch (err) {
      setCameraError("❌ Camera access denied. Please allow camera permission in browser settings.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    if (detectRef.current) clearInterval(detectRef.current);
    setCameraOn(false);
    setDetecting(false);
    setDetectedGesture(null);
  };

  const startAutoDetect = () => {
    setDetecting(true);
    // Simulate gesture detection every 3 seconds (like MediaPipe)
    detectRef.current = setInterval(() => {
      const randomGesture = randItem(GESTURES);
      setDetectedGesture(randomGesture);
      setSelectedGesture(randomGesture.id);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (detectRef.current) clearInterval(detectRef.current);
    };
  }, []);

  const sendSignal = () => {
    if (!selectedGesture) return;
    const g = GESTURES.find(x => x.id===selectedGesture);
    const targetName = target==="ALL" ? `All ${deployedSoldiers.length} warriors` : (deployedSoldiers.find(s=>s.id===target) ? deployedSoldiers.find(s=>s.id===target).name : target)||target;
    setSignalLog(prev => [{ time:new Date().toLocaleTimeString(), gesture:g, target:targetName, type:target==="ALL"?"broadcast":"individual" }, ...prev.slice(0,14)]);
    setSelectedGesture(null);
    setDetectedGesture(null);
  };

  const filtered = GESTURES.filter(g => catFilter==="ALL" || g.category===catFilter);

  if (deployedSoldiers.length===0) {
    return (
      <div style={{ ...styles.card, textAlign:"center", padding:"60px" }}>
        <div style={{ fontSize:"40px", marginBottom:"16px" }}>✋</div>
        <div style={{ fontSize:"16px", fontWeight:700, color:C.textMuted, marginBottom:"8px" }}>No Warriors Deployed</div>
        <div style={{ fontSize:"13px", color:C.textFaint }}>Deploy soldiers first to use silent gesture communication</div>
      </div>
    );
  }

  return (
    <div style={styles.grid2}>
      <div>
        {/* Camera Panel */}
        <div style={{ ...styles.card, marginBottom:"16px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"12px" }}>
            <div style={styles.cardTitle}>📷 Camera — Live Gesture Detection</div>
            {!cameraOn
              ? <button style={styles.btn("primary")} onClick={startCamera}>▶ Start Camera</button>
              : <button style={styles.btn("danger")} onClick={stopCamera}>⏹ Stop Camera</button>
            }
          </div>
          {cameraError && (
            <div style={{ color:C.critical, fontSize:"12px", marginBottom:"10px", padding:"10px", background:C.criticalBg, borderRadius:"8px" }}>
              {cameraError}
            </div>
          )}
          <div style={{ borderRadius:"10px", overflow:"hidden", background:"#0a0a0a", aspectRatio:"16/9", display:"flex", alignItems:"center", justifyContent:"center", position:"relative" }}>
            {cameraOn
              ? <React.Fragment>
                  <video ref={videoRef} autoPlay playsInline muted style={{ width:"100%", height:"100%", objectFit:"cover", transform:"scaleX(-1)" }} />
                  {/* Overlay */}
                  <div style={{ position:"absolute", top:0, left:0, right:0, bottom:0, pointerEvents:"none" }}>
                    {/* Hand detection box simulation */}
                    <div style={{ position:"absolute", top:"20%", left:"25%", width:"50%", height:"60%", border:`2px solid ${detectedGesture ? C.healthy : "#ffffff44"}`, borderRadius:"8px", transition:"border-color 0.3s" }}>
                      {detectedGesture && (
                        <div style={{ position:"absolute", top:"-28px", left:"0", background:C.healthy, color:"#fff", padding:"3px 10px", borderRadius:"6px", fontSize:"11px", fontWeight:700, whiteSpace:"nowrap" }}>
                          ✅ {detectedGesture.label} detected
                        </div>
                      )}
                    </div>
                    {/* Status bar */}
                    <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"rgba(0,0,0,0.6)", padding:"8px 12px", display:"flex", alignItems:"center", gap:"10px" }}>
                      <div style={{ width:"8px", height:"8px", borderRadius:"50%", background:detecting ? C.healthy : C.critical, animation: detecting ? "pulse 1s infinite" : "none" }} />
                      <span style={{ color:"#fff", fontSize:"11px", fontWeight:600 }}>{detecting ? "🔍 Scanning for hand gestures..." : "Camera inactive"}</span>
                      {detectedGesture && <span style={{ color:C.healthy, fontSize:"11px", marginLeft:"auto" }}>{detectedGesture.icon} {detectedGesture.code}</span>}
                    </div>
                  </div>
                </React.Fragment>
              : <div style={{ color:"#666", fontSize:"13px", textAlign:"center", padding:"20px" }}>
                  <div style={{ fontSize:"40px", marginBottom:"12px" }}>📷</div>
                  <div style={{ color:"#aaa", fontWeight:600 }}>Click "Start Camera"</div>
                  <div style={{ fontSize:"11px", color:"#555", marginTop:"6px" }}>Show hand signals → AI auto-detects gesture</div>
                </div>
            }
          </div>
          {cameraOn && (
            <div style={{ marginTop:"10px", padding:"10px", background:`${C.healthy}10`, border:`1px solid ${C.healthy}30`, borderRadius:"8px", fontSize:"11px", color:C.textMuted }}>
              <strong style={{ color:C.healthy }}>🤖 Auto-detection active</strong> — Gesture detected every 3s · Confirm with Send Signal button
            </div>
          )}
        </div>

        {/* Gesture Guide Grid */}
        <div style={styles.card}>
          <div style={{ fontSize:"12px", fontWeight:700, color:C.text, marginBottom:"10px" }}>✋ Signal Guide — Click to select manually</div>
          <div style={{ display:"flex", gap:"6px", flexWrap:"wrap", marginBottom:"12px" }}>
            {cats.map(c => <button key={c} style={styles.filterBtn(catFilter===c, catColors[c]||C.primary)} onClick={() => setCatFilter(c)}>{c}</button>)}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"8px", maxHeight:"320px", overflow:"auto" }}>
            {filtered.map(g => (
              <div key={g.id} onClick={() => setSelectedGesture(g.id)} style={{
                padding:"10px 8px", borderRadius:"8px",
                border:`1.5px solid ${selectedGesture===g.id ? catColors[g.category] : C.border}`,
                background: selectedGesture===g.id ? `${catColors[g.category]}10` : C.surface,
                cursor:"pointer", textAlign:"center", transition:"all 0.15s",
                boxShadow: selectedGesture===g.id ? `0 0 0 3px ${catColors[g.category]}22` : "none",
              }}>
                <div style={{ fontSize:"22px", marginBottom:"4px" }}>{g.icon}</div>
                <div style={{ fontSize:"10px", color:catColors[g.category], fontWeight:700 }}>{g.code}</div>
                <div style={{ fontSize:"11px", color:C.text, fontWeight:600 }}>{g.label}</div>
                <div style={{ fontSize:"9px", color:C.textFaint, marginTop:"2px" }}>{g.fingers}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        {/* Send Panel */}
        <div style={{ ...styles.card, marginBottom:"16px" }}>
          <div style={styles.cardTitle}>📡 Send Signal</div>
          {selectedGesture ? (() => {
            const g = GESTURES.find(x => x.id===selectedGesture);
            return (
              <div>
                <div style={{ padding:"16px", borderRadius:"10px", background:`${catColors[g.category]}08`, border:`1px solid ${catColors[g.category]}22`, textAlign:"center", marginBottom:"14px" }}>
                  <div style={{ fontSize:"40px" }}>{g.icon}</div>
                  <div style={{ color:catColors[g.category], fontWeight:800, marginTop:"8px", fontSize:"15px" }}>{g.label}</div>
                  <div style={{ fontSize:"11px", color:C.textMuted, marginTop:"4px" }}>{g.desc}</div>
                  <div style={{ fontSize:"10px", color:C.textFaint, marginTop:"4px" }}>Hand: {g.fingers}</div>
                  {detectedGesture && detectedGesture.id===g.id && (
                    <div style={{ marginTop:"8px", padding:"4px 12px", background:C.healthy, color:"#fff", borderRadius:"20px", fontSize:"10px", fontWeight:700, display:"inline-block" }}>
                      🤖 Auto-detected by camera
                    </div>
                  )}
                </div>
                <div style={{ marginBottom:"12px" }}>
                  <label style={styles.label}>Send to</label>
                  <select style={styles.input} value={target} onChange={e => setTarget(e.target.value)}>
                    <option value="ALL">📡 All {deployedSoldiers.length} warriors</option>
                    {deployedSoldiers.map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
                  </select>
                </div>
                <div style={{ display:"flex", gap:"8px" }}>
                  <button style={styles.btn("success")} onClick={sendSignal}>✅ Send Signal</button>
                  <button style={styles.btn("ghost")} onClick={() => { setSelectedGesture(null); setDetectedGesture(null); }}>Cancel</button>
                </div>
              </div>
            );
          })() : (
            <div style={{ textAlign:"center", padding:"30px" }}>
              <div style={{ fontSize:"32px", marginBottom:"8px" }}>✋</div>
              <div style={{ color:C.textFaint, fontSize:"12px" }}>
                {cameraOn ? "Waiting for gesture detection..." : "Start camera or select gesture manually"}
              </div>
            </div>
          )}
        </div>

        {/* Signal Log */}
        <div style={styles.card}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"12px" }}>
            <div style={styles.cardTitle}>📋 Signal History</div>
            <span style={{ fontSize:"11px", color:C.textFaint }}>{signalLog.length} signals</span>
          </div>
          <div style={{ maxHeight:"320px", overflow:"auto" }}>
            {signalLog.length===0 && (
              <div style={{ color:C.textFaint, fontSize:"12px", textAlign:"center", padding:"20px" }}>No signals sent yet.</div>
            )}
            {signalLog.map((entry,i) => (
              <div key={i} style={{ display:"flex", gap:"8px", alignItems:"center", padding:"10px", marginBottom:"6px", borderRadius:"8px", background:C.surfaceMuted, border:`1px solid ${C.border}` }}>
                <span style={{ fontSize:"20px" }}>{entry.gesture.icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:"12px", fontWeight:700, color:C.text }}>{entry.gesture.label}</div>
                  <div style={{ fontSize:"10px", color:C.textFaint, marginTop:"1px" }}>→ {entry.target}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:"10px", color:C.textFaint }}>{entry.time}</div>
                  <span style={{ ...styles.badge(entry.type==="broadcast"?"critical":"info"), marginTop:"3px" }}>
                    {entry.type==="broadcast"?"BCAST":"1:1"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// MODULE 4 — RISK ZONE MAP
// ============================================
function MapModule({ deployedSoldiers, soldiers }) {
  const [filter, setFilter] = useState("ALL");
  const [showRoutes, setShowRoutes] = useState(true);
  const [selectedZone, setSelectedZone] = useState(null);

  const levels = ["ALL","Critical","High","Medium","Low"];
  const PATROL_ROUTES = [{ from:"Z1", to:"Z2", label:"Route Alpha" },{ from:"Z5", to:"Z6", label:"Route Bravo" },{ from:"Z2", to:"Z3", label:"Route Charlie" }];
  const filteredZones = ZONES.filter(z => filter==="ALL" || z.threat===filter);

  const zoneDeployedCount = (zoneId) => deployedSoldiers.filter(s=>s.zone===zoneId).length;
  const zoneTotalCount = (zoneId) => soldiers.filter(s=>s.zone===zoneId).length;

  function zoneColor(threat){ return { Critical:"#FCA5A5", High:"#FCD34D", Medium:"#7DD3FC", Low:"#BBF7D0" }[threat]||"#E2E8F0"; }

  return (
    <div>
      <div style={{ ...styles.card, display:"flex", gap:"8px", flexWrap:"wrap", alignItems:"center" }}>
        <span style={{ fontSize:"12px", color:C.textMuted, fontWeight:600 }}>Filter:</span>
        {levels.map(l => <button key={l} style={styles.filterBtn(filter===l, l==="ALL"?C.primary:threatMeta(l).color)} onClick={() => setFilter(l)}>{l}</button>)}
        <div style={{ marginLeft:"auto" }}>
          <button style={styles.filterBtn(showRoutes)} onClick={() => setShowRoutes(v=>!v)}>{showRoutes?"Hide Routes":"Show Routes"}</button>
        </div>
      </div>

      {deployedSoldiers.length > 0 && (
        <div style={{ ...styles.card, background:`${C.war}06`, border:`1px solid ${C.war}22` }}>
          <span style={{ fontSize:"12px", color:C.war, fontWeight:700 }}>⚔ {deployedSoldiers.length} warriors deployed across {[...new Set(deployedSoldiers.map(s=>s.zoneName))].length} zones</span>
        </div>
      )}

      <div style={styles.grid2}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>India Border Zones</div>
          <svg viewBox="0 0 100 100" style={{ width:"100%", border:`1px solid ${C.border}`, borderRadius:"10px", background:C.surfaceMuted }}>
            <path d="M20,8 L50,5 L75,8 L88,20 L90,35 L85,50 L80,60 L70,75 L60,85 L50,95 L40,88 L30,78 L18,62 L10,48 L8,32 L12,18 Z" fill="#E2E8F0" stroke={C.borderStrong} strokeWidth="0.5" />
            {showRoutes && PATROL_ROUTES.map((route,i) => {
              const from = ZONES.find(z=>z.id===route.from), to = ZONES.find(z=>z.id===route.to);
              if (!from||!to) return null;
              return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={C.warn} strokeWidth="0.6" strokeDasharray="2,1" opacity="0.7" />;
            })}
            {filteredZones.map(z => {
              const deployed = zoneDeployedCount(z.id);
              const m = threatMeta(z.threat);
              const isSelected = selectedZone===z.id;
              return (
                <g key={z.id} onClick={() => setSelectedZone(isSelected?null:z.id)} style={{ cursor:"pointer" }}>
                  <circle cx={z.x} cy={z.y} r={isSelected?4.5:3.5} fill={zoneColor(z.threat)} fillOpacity="0.7" stroke={m.color} strokeWidth={isSelected?1.5:0.8} />
                  {deployed>0 && <circle cx={z.x+3} cy={z.y-3} r="1.8" fill={C.war} />}
                  <text x={z.x+5} y={z.y+1} fill={m.color} fontSize="3.2" fontWeight="700">{z.name.split(" ")[0]}</text>
                  {deployed>0 && <text x={z.x+5} y={z.y+5} fill={C.war} fontSize="2.8">⚔{deployed}</text>}
                </g>
              );
            })}
            {[["Critical",C.critical],["High",C.warn],["Medium",C.info],["Low",C.healthy]].map(([l,c],i) => (
              <g key={l}><circle cx={3} cy={66+i*5.5} r="1.4" fill={c} /><text x={6} y={67.4+i*5.5} fill="#475569" fontSize="3.2">{l}</text></g>
            ))}
            <circle cx={3} cy={90} r="1.4" fill={C.war} />
            <text x={6} y={91.4} fill={C.war} fontSize="3.2">Deployed</text>
          </svg>
        </div>

        <div>
          <div style={{ maxHeight:"280px", overflow:"auto", marginBottom:"14px" }}>
            {filteredZones.map(z => {
              const deployed = zoneDeployedCount(z.id);
              const total = zoneTotalCount(z.id);
              const m = threatMeta(z.threat);
              const isSelected = selectedZone===z.id;
              return (
                <div key={z.id} onClick={() => setSelectedZone(isSelected?null:z.id)} style={{ padding:"12px 14px", marginBottom:"8px", borderRadius:"10px", border:`1px solid ${isSelected?m.color:C.border}`, background:isSelected?m.bg:C.surface, cursor:"pointer", transition:"all 0.15s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <div style={{ fontWeight:700, fontSize:"13px" }}>{z.name}</div>
                      <div style={{ fontSize:"11px", color:C.textFaint, marginTop:"2px" }}>
                        {total} total · <span style={{ color:C.war, fontWeight:600 }}>⚔ {deployed} deployed</span>
                      </div>
                    </div>
                    <span style={styles.badge(z.threat==="Critical"?"critical":z.threat==="High"?"warn":z.threat==="Medium"?"info":"healthy")}>{z.threat}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedZone && (() => {
            const zone = ZONES.find(z=>z.id===selectedZone);
            if (!zone) return null;
            const zoneDep = deployedSoldiers.filter(s=>s.zone===zone.id);
            const zoneAll = soldiers.filter(s=>s.zone===zone.id);
            return (
              <div style={styles.card}>
                <div style={styles.cardTitle}>{zone.name}</div>
                <div style={{ display:"flex", gap:"16px", marginBottom:"12px" }}>
                  <div><div style={{ fontSize:"10px", color:C.textFaint }}>THREAT</div><span style={styles.badge(zone.threat==="Critical"?"critical":zone.threat==="High"?"warn":zone.threat==="Medium"?"info":"healthy")}>{zone.threat}</span></div>
                  <div><div style={{ fontSize:"10px", color:C.textFaint }}>TOTAL</div><div style={{ fontWeight:700, fontFamily:mono }}>{zoneAll.length}</div></div>
                  <div><div style={{ fontSize:"10px", color:C.textFaint }}>DEPLOYED</div><div style={{ color:C.war, fontWeight:700, fontFamily:mono }}>⚔ {zoneDep.length}</div></div>
                </div>
                {zoneDep.length>0 && (
                  <div style={{ maxHeight:"140px", overflow:"auto" }}>
                    {zoneDep.map(s => (
                      <div key={s.id} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", borderBottom:`1px solid ${C.border}`, fontSize:"12px" }}>
                        <span style={{ color:s.regimentColor, fontWeight:600 }}>{s.id}</span>
                        <span>{s.name}</span>
                        <span style={styles.badge(statusMeta(overallHealth(s)).variant)}>{statusMeta(overallHealth(s)).label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}

// ============================================
// MODULE 5 — FRIENDLY FIRE
// ============================================
const PROXIMITY_THRESHOLD = 12;
function distance(a,b){ return Math.sqrt((a.px-b.px)**2+(a.py-b.py)**2); }
function iffColor(iff){ return { FRIEND:C.healthy, UNKNOWN:C.warn, HOSTILE:C.critical }[iff]||C.textMuted; }
function engageColor(st){ return { SAFE:C.healthy, TRACKING:C.warn, AIMED:C.critical }[st]||C.textMuted; }

function FriendlyFireModule({ deployedSoldiers }) {
  const [ffSoldiers, setFfSoldiers] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [activeTab, setActiveTab] = useState("map");
  const [ceasefireAll, setCeasefireAll] = useState(false);

  useEffect(() => {
    setFfSoldiers(deployedSoldiers.map(s => ({
      ...s, iff:"FRIEND", engageState:"SAFE",
      px: parseFloat((Math.random()*90+5).toFixed(1)),
      py: parseFloat((Math.random()*80+10).toFixed(1)),
      ceasefireActive: false,
    })));
  }, [deployedSoldiers.length]);

  useEffect(() => {
    if (ffSoldiers.length===0) return;
    const iv = setInterval(() => {
      setFfSoldiers(prev => {
        const updated = prev.map(s => ({
          ...s,
          px: parseFloat(Math.min(95,Math.max(5,s.px+(Math.random()-0.5)*4)).toFixed(1)),
          py: parseFloat(Math.min(92,Math.max(8,s.py+(Math.random()-0.5)*4)).toFixed(1)),
          engageState: ceasefireAll?"SAFE":s.ceasefireActive?"SAFE":randItem(["SAFE","SAFE","SAFE","TRACKING","AIMED"]),
          iff: randItem(["FRIEND","FRIEND","FRIEND","UNKNOWN","HOSTILE"]),
        }));
        const newInc = [];
        for (let i=0;i<updated.length;i++) {
          for (let j=i+1;j<updated.length;j++) {
            const a=updated[i],b=updated[j];
            if (a.iff==="FRIEND"&&b.iff==="FRIEND"&&(a.engageState==="AIMED"||b.engageState==="AIMED")&&distance(a,b)<PROXIMITY_THRESHOLD) {
              newInc.push({ id:`INC-${Date.now()}-${i}-${j}`, time:new Date().toLocaleTimeString(), soldierA:{id:a.id,name:a.name,color:a.regimentColor}, soldierB:{id:b.id,name:b.name,color:b.regimentColor}, dist:distance(a,b).toFixed(1), severity:distance(a,b)<5?"CRITICAL":"WARNING", ceasefireTriggered:true });
              updated[i]={...updated[i],engageState:"SAFE",ceasefireActive:true};
              updated[j]={...updated[j],engageState:"SAFE",ceasefireActive:true};
            }
          }
        }
        if (newInc.length>0) setIncidents(prev => [...newInc,...prev].slice(0,30));
        return updated;
      });
    }, 3000);
    return () => clearInterval(iv);
  }, [ceasefireAll, ffSoldiers.length]);

  if (deployedSoldiers.length===0) {
    return (
      <div style={{ ...styles.card, textAlign:"center", padding:"60px" }}>
        <div style={{ fontSize:"40px", marginBottom:"16px" }}>🛡️</div>
        <div style={{ fontSize:"16px", fontWeight:700, color:C.textMuted, marginBottom:"8px" }}>No Warriors Deployed</div>
        <div style={{ fontSize:"13px", color:C.textFaint }}>Deploy soldiers to activate friendly fire prevention</div>
      </div>
    );
  }

  const aimed = ffSoldiers.filter(s=>s.engageState==="AIMED").length;
  const tracking = ffSoldiers.filter(s=>s.engageState==="TRACKING").length;
  const safe = ffSoldiers.filter(s=>s.engageState==="SAFE").length;

  return (
    <div>
      {ceasefireAll && (
        <div style={{ background:C.criticalBg, borderRadius:"10px", padding:"12px 20px", marginBottom:"16px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ color:C.critical, fontWeight:700 }}>🛑 Global ceasefire active</span>
          <button style={styles.btn("warn")} onClick={() => { setCeasefireAll(false); setFfSoldiers(prev=>prev.map(s=>({...s,ceasefireActive:false}))); }}>Lift Ceasefire</button>
        </div>
      )}
      <div style={styles.grid4}>
        <div style={styles.statCard()}><div style={styles.statAccent(C.critical)} /><div style={{ ...styles.statValue, color:C.critical }}>{aimed}</div><div style={styles.statLabel}>Aimed 🎯</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.warn)} /><div style={{ ...styles.statValue, color:C.warn }}>{tracking}</div><div style={styles.statLabel}>Tracking 👁</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.healthy)} /><div style={{ ...styles.statValue, color:C.healthy }}>{safe}</div><div style={styles.statLabel}>Safe ✅</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.critical)} /><div style={{ ...styles.statValue, color:C.critical }}>{incidents.filter(i=>i.severity!=="INFO").length}</div><div style={styles.statLabel}>Incidents ⚠</div></div>
      </div>
      <div style={{ ...styles.card, display:"flex", gap:"8px", alignItems:"center", marginTop:"16px" }}>
        {["map","incidents"].map(t => <button key={t} style={styles.navBtn(activeTab===t)} onClick={() => setActiveTab(t)}>{t==="map"?"Position Map":"Incident Log"}</button>)}
        {!ceasefireAll && <button style={{ ...styles.btn("danger"), marginLeft:"auto" }} onClick={() => { setCeasefireAll(true); setFfSoldiers(prev=>prev.map(s=>({...s,engageState:"SAFE",ceasefireActive:true}))); }}>🛑 Ceasefire All</button>}
      </div>

      {activeTab==="map" && (
        <div style={styles.grid2}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Real-time Warrior Positions</div>
            <div style={{ fontSize:"10px", color:C.textFaint, marginBottom:"8px" }}>Updates every 3s · Auto-ceasefire on AIMED+FRIEND detection</div>
            <svg viewBox="0 0 100 100" style={{ width:"100%", background:C.surfaceMuted, borderRadius:"10px", border:`1px solid ${C.border}` }}>
              {[20,40,60,80].map(v => (<g key={v}><line x1={v} y1="0" x2={v} y2="100" stroke={C.border} strokeWidth="0.3" /><line x1="0" y1={v} x2="100" y2={v} stroke={C.border} strokeWidth="0.3" /></g>))}
              {ffSoldiers.filter(s=>s.engageState==="AIMED"&&s.iff==="FRIEND").map(s => <circle key={`prox-${s.id}`} cx={s.px} cy={s.py} r={PROXIMITY_THRESHOLD} fill={`${C.critical}06`} stroke={`${C.critical}44`} strokeWidth="0.4" strokeDasharray="1,1" />)}
              {ffSoldiers.map(s => (
                <g key={s.id}>
                  {s.engageState==="AIMED" && <circle cx={s.px} cy={s.py} r="4" fill="none" stroke={C.critical} strokeWidth="0.6" opacity="0.5" />}
                  <circle cx={s.px} cy={s.py} r="2.2" fill={s.regimentColor} fillOpacity="0.85" stroke={engageColor(s.engageState)} strokeWidth="0.8" />
                  <circle cx={s.px} cy={s.py} r="0.8" fill={iffColor(s.iff)} />
                </g>
              ))}
              {[["FRIEND",C.healthy],["UNKNOWN",C.warn],["HOSTILE",C.critical]].map(([l,c],i) => (<g key={l}><circle cx={2} cy={12+i*5} r="1.2" fill={c} /><text x={5} y={13.2+i*5} fill={c} fontSize="2.8">{l}</text></g>))}
            </svg>
          </div>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Live Proximity Alerts</div>
            <div style={{ maxHeight:"400px", overflow:"auto" }}>
              {incidents.length===0 && <div style={{ color:C.textFaint, fontSize:"12px", textAlign:"center", padding:"30px" }}>No incidents detected.</div>}
              {incidents.slice(0,15).map(inc => (
                <div key={inc.id} style={{ padding:"12px", marginBottom:"8px", borderRadius:"10px", background:inc.severity==="CRITICAL"?C.criticalBg:C.warnBg }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"6px" }}>
                    <span style={styles.badge(inc.severity==="CRITICAL"?"critical":"warn")}>{inc.severity}</span>
                    <span style={{ fontSize:"10px", color:C.textFaint }}>{inc.time}</span>
                  </div>
                  {inc.note ? <div style={{ color:C.primary, fontSize:"12px" }}>{inc.note}</div> : (
                    <React.Fragment>
                      <div style={{ display:"flex", gap:"8px", alignItems:"center", marginBottom:"4px" }}>
                        <span style={{ color:inc.soldierA.color, fontWeight:700 }}>{inc.soldierA.id}</span>
                        <span style={{ color:C.textFaint }}>⟷</span>
                        <span style={{ color:inc.soldierB.color, fontWeight:700 }}>{inc.soldierB.id}</span>
                        <span style={{ fontSize:"11px", color:C.critical, marginLeft:"auto", fontFamily:mono }}>{inc.dist} units</span>
                      </div>
                      <div style={{ fontSize:"11px", color:C.textMuted }}>{inc.soldierA.name} & {inc.soldierB.name}</div>
                      {inc.ceasefireTriggered && <div style={{ fontSize:"11px", color:C.healthy, fontWeight:600, marginTop:"4px" }}>Auto-ceasefire triggered</div>}
                    </React.Fragment>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab==="incidents" && (
        <div style={styles.card}>
          <div style={styles.cardTitle}>Full Incident Log</div>
          {incidents.length===0 && <div style={{ color:C.textFaint, textAlign:"center", padding:"30px", fontSize:"12px" }}>No incidents yet.</div>}
          <div style={{ overflowX:"auto" }}>
            <table style={styles.table}>
              <thead><tr>{["Time","Severity","Soldier A","Soldier B","Distance","Ceasefire"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr></thead>
              <tbody>
                {incidents.map((inc,i) => (
                  <tr key={i}>
                    <td style={{ ...styles.td, fontSize:"11px" }}>{inc.time}</td>
                    <td style={styles.td}><span style={styles.badge(inc.severity==="CRITICAL"?"critical":"warn")}>{inc.severity}</span></td>
                    <td style={{ ...styles.td, color:inc.soldierA && inc.soldierA.color, fontWeight:600 }}>{inc.soldierA && inc.soldierA.id} — {inc.soldierA && inc.soldierA.name}</td>
                    <td style={{ ...styles.td, color:inc.soldierB && inc.soldierB.color, fontWeight:600 }}>{inc.soldierB && inc.soldierB.id} — {inc.soldierB && inc.soldierB.name}</td>
                    <td style={{ ...styles.td, fontFamily:mono, color:C.warn }}>{inc.dist} units</td>
                    <td style={styles.td}>{inc.ceasefireTriggered ? <span style={{ color:C.healthy }}>✅ Yes</span> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// MAIN APP
// ============================================
export default function App() {
  const [tab, setTab] = useState("health");
  const [soldiers, setSoldiers] = useState(generateSoldiers());
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const iv = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const deployedSoldiers = soldiers.filter(s => s.deployed);
  const criticalDeployed = deployedSoldiers.filter(s => overallHealth(s)==="CRITICAL").length;

  const navItems = [
    { id:"health", label:"❤️ Health Monitor" },
    { id:"threat", label:"🎯 Threat Detection" },
    { id:"gesture", label:"✋ Silent Gesture" },
    { id:"map", label:"🗺 Risk Zone Map" },
    { id:"ff", label:"🛡 Friendly Fire" },
  ];

  return (
    <div style={styles.app}>
      <style>{`
        * { box-sizing:border-box; }
        body { margin:0; }
        ::-webkit-scrollbar { width:6px; height:6px; }
        ::-webkit-scrollbar-track { background:transparent; }
        ::-webkit-scrollbar-thumb { background:${C.borderStrong}; border-radius:3px; }
        select option { background:#fff; color:${C.text}; }
        button:hover { filter:brightness(0.96); }
        button:disabled { opacity:0.6; cursor:not-allowed; }
        input:focus,select:focus,textarea:focus { border-color:${C.primary}!important; box-shadow:0 0 0 3px ${C.primary}14; }
      `}</style>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.headerTitle}>⚔ BattleShield AI</div>
          <div style={styles.headerSub}>TACTICAL MILITARY OPERATIONS DASHBOARD · v4.0</div>
        </div>
        <div style={styles.headerStatus}>
          {deployedSoldiers.length > 0 ? (
            <span style={styles.pill(C.warBg, C.war)}>
              <span style={styles.statusDot(C.war)} />⚔ {deployedSoldiers.length} Warriors Deployed
            </span>
          ) : (
            <span style={styles.pill(C.surfaceMuted, C.textMuted)}>
              <span style={styles.statusDot(C.textFaint)} />No Active Deployment
            </span>
          )}
          {criticalDeployed > 0 && (
            <span style={styles.pill(C.criticalBg, C.critical)}>
              <span style={styles.statusDot(C.critical)} />🚨 {criticalDeployed} Critical
            </span>
          )}
          <span style={{ fontSize:"12px", color:C.textMuted, fontFamily:mono }}>{time.toLocaleTimeString()}</span>
          <span style={{ fontSize:"11.5px", color:C.textFaint }}>100 Soldiers · 5 Regiments · 8 Zones</span>
        </div>
      </div>

      {/* Nav */}
      <div style={styles.nav}>
        {navItems.map(n => (
          <button key={n.id} style={styles.navBtn(tab===n.id)} onClick={() => setTab(n.id)}>{n.label}</button>
        ))}
      </div>

      {/* Content */}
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
