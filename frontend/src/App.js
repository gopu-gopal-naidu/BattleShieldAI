import { useState, useEffect, useRef } from "react";
import armyLogo from "./asset/army-logo.webp";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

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
app: { minHeight:"100vh", backgroundColor:C.bg, fontFamily:font, color:C.text, position:"relative" },
  header: { background:C.surface, borderBottom:"1px solid "+C.border, padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, flexWrap:"wrap", gap:"12px" },
  headerTitle: { fontSize:"20px", fontWeight:800, color:C.text, letterSpacing:"-0.02em" },
  headerSub: { fontSize:"11px", color:C.textFaint, letterSpacing:"0.06em", marginTop:"1px", fontWeight:500 },
  headerStatus: { display:"flex", gap:"16px", alignItems:"center", flexWrap:"wrap" },
  pill: function(bg,fg){ return { display:"inline-flex", alignItems:"center", gap:"6px", padding:"5px 11px", borderRadius:"999px", background:bg, color:fg, fontSize:"12px", fontWeight:600 }; },
  statusDot: function(color){ return { width:"7px", height:"7px", borderRadius:"50%", background:color, display:"inline-block" }; },
  nav: { display:"flex", gap:"4px", padding:"0 28px", background:C.surface, borderBottom:"1px solid "+C.border, flexWrap:"wrap" },
  navBtn: function(active){ return { padding:"13px 16px", border:"none", borderBottom: active ? "2px solid "+C.primary : "2px solid transparent", background:"transparent", color: active ? C.primary : C.textMuted, cursor:"pointer", fontSize:"13px", fontWeight:600, fontFamily:font, transition:"all 0.15s", marginBottom:"-1px" }; },
  filterBtn: function(active, accent){ accent = accent || C.primary; return { padding:"7px 14px", border:"1px solid "+(active ? accent : C.border), borderRadius:"7px", background: active ? accent+"12" : C.surface, color: active ? accent : C.textMuted, cursor:"pointer", fontSize:"12px", fontWeight:600, fontFamily:font, transition:"all 0.15s" }; },
  content: { padding:"24px 28px", maxWidth:"1440px", margin:"0 auto", position:"relative", zIndex:1 },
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
    var zone = ZONES[i % ZONES.length]; // spread soldiers across ALL 8 zones, not just 5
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
  var selectedZone = props.sharedZone;
  var setSelectedZone = props.setSharedZone;
var [selectedSoldiers, setSelectedSoldiers] = useState([]);
  var [filterRisk, setFilterRisk] = useState("ALL");
  var [deployMsg, setDeployMsg] = useState(null);
  var [showMap, setShowMap] = useState(false);
  var [regFilter, setRegFilter] = useState("ALL");
  // Listen for zone clicks from Leaflet iframe via postMessage
  useEffect(function() {
    function handleMessage(e) {
      if (e.data && e.data.type === 'ZONE_SELECTED') {
        var zone = INDIA_BORDER_ZONES.find(function(z) { return z.id === e.data.zoneId; });
        if (zone) { setSelectedZone(zone); setSelectedSoldiers([]); }
      }
    }
    window.addEventListener('message', handleMessage);
    return function() { window.removeEventListener('message', handleMessage); };
  }, []);

var zoneSoldiers = selectedZone ? soldiers.filter(function(s){ return !s.deployed && (regFilter==="ALL" || s.regiment===regFilter); }) : [];
  function toggleSoldierSelect(id) {    setSelectedSoldiers(function(prev){ return prev.indexOf(id) >= 0 ? prev.filter(function(x){ return x!==id; }) : prev.concat([id]); });
  }
  function selectAll() { setSelectedSoldiers(zoneSoldiers.map(function(s){ return s.id; })); }
  function clearSelection() { setSelectedSoldiers([]); }
  function deploySelected() {
    if (selectedSoldiers.length===0) { setDeployMsg({type:"error",text:"Select at least one soldier!"}); return; }
    var zoneName = selectedZone ? selectedZone.name : "";
    var zoneId = selectedZone ? selectedZone.soldiers_zone : null;
    setSoldiers(function(prev){ return prev.map(function(s){ return selectedSoldiers.indexOf(s.id) >= 0 ? Object.assign({}, s, { deployed:true, zone:zoneId, zoneName:zoneName, deployedZone:zoneName }, liveVitals()) : s; }); });
    setDeployMsg({type:"success", text:"Deployed "+selectedSoldiers.length+" soldiers to "+zoneName+"!"});
    setSelectedSoldiers([]);
    setTimeout(function(){ setDeployMsg(null); }, 3000);
  }

  var zonesJson = JSON.stringify(INDIA_BORDER_ZONES);
  var mapScript = [
    "var map=L.map('map',{zoomControl:true}).setView([22.5937,78.9629],5);",
    "L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'OpenStreetMap',maxZoom:18}).addTo(map);",
    "var zones="+zonesJson+";",
    "var colors={HIGH_RISK:'#DC2626',RISK:'#D97706',NORMAL:'#16A34A'};",
    "var fills={HIGH_RISK:'#FEE2E2',RISK:'#FEF3C7',NORMAL:'#DCFCE7'};",
    "var selectedId=null;",
    "var circles={};",
    "zones.forEach(function(z){",
    "  var circle=L.circle([z.lat,z.lon],{color:colors[z.risk],fillColor:fills[z.risk],fillOpacity:0.5,radius:z.radius*15000,weight:2}).addTo(map);",
    "  var marker=L.marker([z.lat,z.lon]).addTo(map);",
    "  marker.bindTooltip('<b>'+z.name+'</b><br>'+z.desc+'<br>Risk: '+z.risk,{permanent:false});",
    "  circles[z.id]={circle:circle,marker:marker,zone:z};",
    "  function clickHandler(e){",
    "    if(selectedId && circles[selectedId]){",
    "      circles[selectedId].circle.setStyle({weight:2,color:colors[circles[selectedId].zone.risk]});",
    "    }",
    "    selectedId=z.id;",
    "    circle.setStyle({weight:4,color:'#2563EB',dashArray:'5,5'});",
    "    map.flyTo([z.lat,z.lon],7,{duration:1});",
    "    window.parent.postMessage({type:'ZONE_SELECTED',zoneId:z.id},'*');",
    "  }",
    "  circle.on('click',clickHandler);",
    "  marker.on('click',clickHandler);",
    "});",
    "L.polyline([[37,72],[35,74],[33,73],[32,72],[31,71],[30,70],[28,68],[25,68],[24,69],[23,68]],{color:'#F97316',weight:2.5,dashArray:'6,4',opacity:0.8}).addTo(map).bindTooltip('India-Pakistan Border');",
    "L.polyline([[35.5,74],[34,78],[32,79],[30,80],[28,82],[27,87],[27.3,89],[27,91],[26,93],[26.5,95]],{color:'#EF4444',weight:2.5,dashArray:'6,4',opacity:0.8}).addTo(map).bindTooltip('India-China LAC');",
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
                <div style={{display:"flex", gap:"6px", flexWrap:"wrap", marginBottom:"10px"}}>
                  <button style={styles.filterBtn(regFilter==="ALL")} onClick={function(){ setRegFilter("ALL"); }}>All Regiments</button>
                  {REGIMENTS.map(function(r){ return <button key={r.id} style={styles.filterBtn(regFilter===r.id, r.color)} onClick={function(){ setRegFilter(r.id); }}>{r.id} — {r.name}</button>; })}
                </div>
                <div style={{maxHeight:"240px", overflow:"auto", marginBottom:"12px"}}>                  {zoneSoldiers.length===0 ? (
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
  var sharedZone = props.sharedZone; var setSharedZone = props.setSharedZone;
  var [activeTab, setActiveTab] = useState("dashboard");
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
  function clearAll() { setSoldiers(function(prev){ return prev.map(function(s){ return Object.assign({}, s, { deployed:false, zone:null, zoneName:"Unassigned", deployedZone:null }, stdVitals()); }); }); }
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

      <div style={{display:"flex", gap:"4px", margin:"20px 0 16px", borderBottom:"1px solid "+C.border}}>
        {[{id:"dashboard",label:"Dashboard"},{id:"warriors",label:"Battlefield Warriors"},{id:"selectedmap",label:"Selected Map"},{id:"addsoldier",label:"Add Soldier"},{id:"vitals",label:"AI Health Predict"},{id:"history",label:"AI History ("+aiHistory.length+")"}].map(function(t){
          return <button key={t.id} style={styles.navBtn(activeTab===t.id)} onClick={function(){ setActiveTab(t.id); setFormMsg(null); }}>{t.label}</button>;
        })}
      </div>

        {activeTab==="dashboard" && (
        <div>
          <div style={styles.grid4}>
            <div style={styles.statCard()}><div style={styles.statAccent(C.war)} /><div style={Object.assign({}, styles.statValue, {color:C.war})}>{deployedSoldiers.length}</div><div style={styles.statLabel}>Deployed Warriors</div></div>
            <div style={styles.statCard()}><div style={styles.statAccent(C.healthy)} /><div style={Object.assign({}, styles.statValue, {color:C.healthy})}>{deployedHealthy}</div><div style={styles.statLabel}>Fit for Combat</div></div>
            <div style={styles.statCard()}><div style={styles.statAccent(C.warn)} /><div style={Object.assign({}, styles.statValue, {color:C.warn})}>{deployedAtRisk}</div><div style={styles.statLabel}>At Risk</div></div>
            <div style={styles.statCard()}><div style={styles.statAccent(C.critical)} /><div style={Object.assign({}, styles.statValue, {color:C.critical})}>{deployedCritical}</div><div style={styles.statLabel}>Critical</div></div>
          </div>

          <div style={Object.assign({}, styles.card, {background:C.war+"06", border:"1px solid "+C.war+"30", marginTop:"16px"})}>
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"14px"}}>
              <div style={{fontSize:"13px", fontWeight:700, color:C.war}}>Regiment Overview</div>
              <button style={styles.btn("ghost")} onClick={clearAll}>Clear All</button>
            </div>
            <div style={{display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:"10px"}}>
              {regiments.map(function(r){
                var allDep = r.soldiers.length > 0 && r.soldiers.every(function(s){ return s.deployed; });
                return (
<div key={r.id} style={{background: allDep ? r.color+"10" : C.surface, border:"1.5px solid "+(allDep ? r.color : C.border), borderRadius:"10px", padding:"12px"}}>                    <div style={{display:"flex", alignItems:"center", gap:"6px", marginBottom:"8px"}}>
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

          <div style={Object.assign({}, styles.card, {marginTop:"16px"})}>
            <div style={styles.cardTitle}>Quick Access — Selected Map</div>
            <div style={{fontSize:"12px", color:C.textMuted, marginBottom:"12px"}}>Deploy soldiers by selecting a zone on the India border map</div>
            <button style={styles.btn("primary")} onClick={function(){ setActiveTab("selectedmap"); }}>Open Selected Map</button>
          </div>
        </div>
      )}
{activeTab==="warriors" && (
        <div>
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

      {activeTab==="selectedmap" && <SelectedMapTab soldiers={soldiers} setSoldiers={setSoldiers} sharedZone={sharedZone} setSharedZone={setSharedZone} />}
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
              var zone = { id: null, name: "Unassigned" }; // no zone until admin deploys to one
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
  var deployedSoldiers = props.deployedSoldiers || [];
  var [activeTab, setActiveTab] = useState("gesture");

  // ── Gesture state ──
  var [cameraOn, setCameraOn] = useState(false);
  var [catFilter, setCatFilter] = useState("ALL");
  var [selectedGesture, setSelectedGesture] = useState(null);
  var [detectedGesture, setDetectedGesture] = useState(null);
  var [target, setTarget] = useState("ALL");
  var [signalLog, setSignalLog] = useState([]);
  var [cameraError, setCameraError] = useState("");
  var [detecting, setDetecting] = useState(false);
  var [modelReady, setModelReady] = useState(false);
  var videoRef = useRef(null);
  var streamRef = useRef(null);
  var detectRef = useRef(null);
  var loopRef = useRef(null);

  // ── Radio state ──
  var RADIO_FREQ = {R1:"145.500", R2:"146.250", R3:"147.000", R4:"148.750", R5:"149.500"};
  var [channel, setChannel] = useState("R1");
  var [transmitting, setTransmitting] = useState(false);
  var [radioLog, setRadioLog] = useState([]);
  var [radioMsg, setRadioMsg] = useState("");
  var [signalStrength, setSignalStrength] = useState({R1:4,R2:4,R3:4,R4:4,R5:4});
  var [jamming, setJamming] = useState(null);
  var [listening, setListening] = useState(false);
  var [voiceError, setVoiceError] = useState("");
  var recognitionRef = useRef(null);

  useEffect(function() {
    var iv = setInterval(function() {
      setSignalStrength(function(prev) {
        var next = {};
        Object.keys(prev).forEach(function(k) {
          var delta = randBetween(-1, 1);
          next[k] = Math.max(1, Math.min(5, prev[k] + delta));
        });
        return next;
      });
      if (Math.random() < 0.12) {
        var jChannel = randItem(Object.keys(RADIO_FREQ));
        setJamming({channel: jChannel, time: new Date().toLocaleTimeString()});
        setTimeout(function() { setJamming(null); }, 6000);
      }
    }, 4000);
    return function() { clearInterval(iv); };
  }, []);

  function transmitRadio() {
    if (!radioMsg.trim()) return;
    if (jamming && jamming.channel === channel) return;
    setTransmitting(true);
    setTimeout(function() {
      setRadioLog(function(prev) { return [{time:new Date().toLocaleTimeString(), channel:channel, freq:RADIO_FREQ[channel], text:radioMsg, signal:signalStrength[channel]}].concat(prev.slice(0,14)); });
      setRadioMsg("");
      setTransmitting(false);
    }, 900);
  }

  function startVoice() {
    setVoiceError("");
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceError("Voice input not supported in this browser."); return; }
    var recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.onresult = function(e) {
      var transcript = "";
      for (var i = 0; i < e.results.length; i++) transcript += e.results[i][0].transcript;
      setRadioMsg(transcript);
    };
    recognition.onerror = function(e) { setVoiceError("Voice error: " + e.error); setListening(false); };
    recognition.onend = function() { setListening(false); };
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }
  function stopVoice() {
    if (recognitionRef.current) recognitionRef.current.stop();
    setListening(false);
  }
  // ── Morse state ──
  var [morseInput, setMorseInput] = useState("");
  var [morseResult, setMorseResult] = useState(null);
  var [morseTarget, setMorseTarget] = useState("ALL");
  var [tapLog, setTapLog] = useState([]);
  var [morseLoading, setMorseLoading] = useState(false);
  var tapStartRef = useRef(null);
  var tapTimerRef = useRef(null);
  var [currentMorse, setCurrentMorse] = useState([]);
  var [tapStatus, setTapStatus] = useState("idle"); // idle, tapping, gap

  // ── Audio Stego state ──
  var [stegoMsg, setStegoMsg] = useState("");
  var [stegoEncoded, setStegoEncoded] = useState("");
  var [stegoDecodeInput, setStegoDecodeInput] = useState("");
  var [stegoDecoded, setStegoDecoded] = useState("");
  var [stegoTab, setStegoTab] = useState("encode");

  var catColors = {MOVEMENT:C.primary,COMBAT:C.critical,DANGER:C.warn,INFO:C.healthy};
  var REAL_GESTURES = {
  "HALT": GESTURES.find(function(g){return g.code==="CEASEFIRE";}),
  "ENEMY SPOTTED": GESTURES.find(function(g){return g.code==="ENEMY";}),
  "ADVANCE": GESTURES.find(function(g){return g.code==="MOVE-FWD";}),
  "TAKE COVER": GESTURES.find(function(g){return g.code==="COVER";}),
};
function fingersUp(lm) {
  return [lm[4].x < lm[3].x, lm[8].y < lm[6].y, lm[12].y < lm[10].y, lm[16].y < lm[14].y, lm[20].y < lm[18].y];
}
function classify(f) {
  if (f[0]&&f[1]&&f[2]&&f[3]&&f[4]) return "HALT";
  if (f[1] && !f[2] && !f[3] && !f[4]) return "ENEMY SPOTTED";
  if (f[1] && f[2] && !f[3] && !f[4]) return "ADVANCE";
  if (!f[1] && !f[2] && !f[3] && !f[4]) return "TAKE COVER";
  return null;
}

  // Camera functions
  function detectLoop(landmarker) {
  var video = videoRef.current;
  function tick() {
    if (!videoRef.current) return;
    if (video.readyState >= 2) {
      var result = landmarker.detectForVideo(video, performance.now());
      if (result.landmarks && result.landmarks.length>0) {
        var f = fingersUp(result.landmarks[0]);
        var cmd = classify(f);
        if (cmd && REAL_GESTURES[cmd]) {
          setDetectedGesture(REAL_GESTURES[cmd]);
          setSelectedGesture(REAL_GESTURES[cmd].id);
        }
      }
    }
    loopRef.current = requestAnimationFrame(tick);
  }
  tick();
}
function startCamera() {
  setCameraError("");
  if (!window.MediapipeTasksVision) { setCameraError("Detection library still loading — wait a moment and try again."); return; }
 navigator.mediaDevices.getUserMedia({video:true}).then(function(stream) {
    streamRef.current = stream;
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(function(err){ console.log("play error", err); });
    }
    setCameraOn(true); setDetecting(true);
    var vision = window.MediapipeTasksVision;
    vision.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm").then(function(filesetResolver){
      return vision.HandLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task" },
        runningMode: "VIDEO", numHands: 1,
      });
    }).then(function(landmarker){ setModelReady(true); detectLoop(landmarker); })
      .catch(function(){ setCameraError("Could not load hand-detection model."); });
  }).catch(function() { setCameraError("❌ Camera access denied. Allow camera permission."); });
}
function stopCamera() {
  if (streamRef.current) streamRef.current.getTracks().forEach(function(t){t.stop();});
  if (loopRef.current) cancelAnimationFrame(loopRef.current);
  if (videoRef.current) videoRef.current.srcObject = null;
  setCameraOn(false); setDetecting(false); setDetectedGesture(null); setModelReady(false);
}
useEffect(function() {
  return function() {
    if (streamRef.current) streamRef.current.getTracks().forEach(function(t){t.stop();});
    if (loopRef.current) cancelAnimationFrame(loopRef.current);
  };
  }, []);

  function sendSignal() {
    if (!selectedGesture) return;
    var g = GESTURES.find(function(x){return x.id===selectedGesture;});
    var t = target==="ALL" ? "All "+deployedSoldiers.length+" warriors" : (deployedSoldiers.find(function(s){return s.id===target;})||{name:target}).name;
    setSignalLog(function(prev){ return [{time:new Date().toLocaleTimeString(),gesture:g,target:t,type:target==="ALL"?"broadcast":"individual"}].concat(prev.slice(0,14)); });
    setSelectedGesture(null); setDetectedGesture(null);
  }

  // Morse tap functions
  var MORSE_MAP = {
    ".-":"A","-...":"B","-.-.":"C","-..":"D",".":"E","..-.":"F","--.":"G","....":"H","..":"I",
    ".---":"J","-.-":"K",".-..":"L","--":"M","-.":"N","---":"O",".--.":"P","--.-":"Q",
    ".-.":"R","...":"S","-":"T","..-":"U","...-":"V",".--":"W","-..-":"X","-.--":"Y","--..":"Z",
    "-----":"0",".----":"1","..---":"2","...--":"3","....-":"4","....":"5","-....":"6",
    "--...":"7","---..":"8","----.":"9"
 };

  var LETTER_TO_MORSE = {};
  Object.keys(MORSE_MAP).forEach(function(code) { LETTER_TO_MORSE[MORSE_MAP[code]] = code; });

  function textToMorse(text) {
    return text.toUpperCase().split("").map(function(ch) {
      if (ch === " ") return "/";
      return LETTER_TO_MORSE[ch] || "";
    }).filter(function(x){ return x !== ""; }).join(" ");
  }

  function loadTypedTextAsMorse() {
    if (!morseInput.trim()) return;
    var morse = textToMorse(morseInput);
    setMorseResult({ morse: morse.replace(/\//g, "|"), text: morseInput.toUpperCase() });
  }

  function tapDown() {
    tapStartRef.current = Date.now();
    setTapStatus("tapping");
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
  }
  function tapUp() {
    var dur = Date.now() - (tapStartRef.current || Date.now());
    var sym = dur < 300 ? "." : "-";
    setCurrentMorse(function(prev) { return prev.concat(sym); });
    setTapStatus("gap");
    tapTimerRef.current = setTimeout(function() {
      setTapStatus("idle");
    }, 1500);
  }
  function addLetterGap() {
    setCurrentMorse(function(prev) { return prev.concat(" "); });
  }
  function addWordGap() {
    setCurrentMorse(function(prev) { return prev.concat("  "); });
  }
  function decodeMorse() {
    var raw = currentMorse.join("");
    var words = raw.split("  ");
    var decoded = words.map(function(word) {
      return word.trim().split(" ").map(function(code) {
        return MORSE_MAP[code.trim()] || "?";
      }).join("");
    }).join(" ");
    setMorseResult({morse: raw.replace(/ /g, " | "), text: decoded});
  }
  function sendMorse() {
    if (!morseResult) return;
    var t = morseTarget==="ALL" ? "All "+deployedSoldiers.length+" warriors" : morseTarget;
    setTapLog(function(prev) { return [{time:new Date().toLocaleTimeString(),morse:morseResult.morse,text:morseResult.text,target:t}].concat(prev.slice(0,9)); });
    setCurrentMorse([]); setMorseResult(null);
  }
  function clearMorse() { setCurrentMorse([]); setMorseResult(null); }

  // Audio Stego functions (simulated)
  function encodeMessage() {
    if (!stegoMsg) return;
    var encoded = btoa(stegoMsg.split("").map(function(c){return String.fromCharCode(c.charCodeAt(0)^42);}).join(""));
    setStegoEncoded("STEGO:" + encoded);
  }
  function decodeMessage() {
    if (!stegoDecodeInput.startsWith("STEGO:")) { setStegoDecoded("❌ Invalid stego code"); return; }
    try {
      var decoded = atob(stegoDecodeInput.replace("STEGO:","")).split("").map(function(c){return String.fromCharCode(c.charCodeAt(0)^42);}).join("");
      setStegoDecoded(decoded);
    } catch(e) { setStegoDecoded("❌ Decode failed"); }
  }

  if (deployedSoldiers.length===0) return (
    <div style={Object.assign({},styles.card,{textAlign:"center",padding:"60px"})}>
      <div style={{fontSize:"40px",marginBottom:"16px"}}>✋</div>
      <div style={{fontSize:"16px",fontWeight:700,color:C.textMuted,marginBottom:"8px"}}>No Warriors Deployed</div>
      <div style={{fontSize:"13px",color:C.textFaint}}>Deploy soldiers first to use silent communication</div>
    </div>
  );

  var filtered = GESTURES.filter(function(g){ return catFilter==="ALL"||g.category===catFilter; });

  return (
    <div>
      {/* Module Header */}
      <div style={Object.assign({},styles.card,{background:C.warBg,border:"1px solid "+C.war+"33",marginBottom:"16px"})}>
        <div style={{display:"flex",alignItems:"center",gap:"16px"}}>
          <div style={{fontSize:"28px"}}>🤫</div>
          <div>
            <div style={{fontSize:"15px",fontWeight:800,color:C.war}}>Silent Communication Module</div>
            <div style={{fontSize:"11.5px",color:C.textMuted,marginTop:"2px"}}>
              3 channels: Hand Gesture · Morse Code · Audio Steganography · {deployedSoldiers.length} warriors active
            </div>
          </div>
          <div style={{marginLeft:"auto",display:"flex",gap:"8px"}}>
            <span style={styles.badge("healthy")}>✅ Gesture Engine</span>
            <span style={styles.badge("info")}>✅ Morse Decoder</span>
            <span style={styles.badge("warn")}>✅ Audio Stego</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:"4px",borderBottom:"1px solid "+C.border,marginBottom:"16px"}}>
        {[
          {id:"radio", label:"📻 Radio Comm"},
          {id:"morse", label:"📡 Morse Code"},
          {id:"stego", label:"🔊 Audio Stego"},
          {id:"log", label:"📋 Signal Log ("+signalLog.length+")"},
        ].map(function(t){ return (
          <button key={t.id} style={styles.navBtn(activeTab===t.id)} onClick={function(){setActiveTab(t.id);}}>{t.label}</button>
        ); })}
      </div>

      {/* ── RADIO TAB ── */}
      {activeTab==="radio" && (
        <div style={styles.grid2}>
          <div>
            <div style={Object.assign({},styles.card,{marginBottom:"16px"})}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px"}}>
                <div style={styles.cardTitle}>📻 Radio Transmitter</div>
                <div style={{fontFamily:mono,fontSize:"13px",fontWeight:700,color:C.primary}}>{RADIO_FREQ[channel]} MHz</div>
              </div>

              <div style={{marginBottom:"14px"}}>
                <label style={styles.label}>Channel</label>
                <select style={styles.input} value={channel} onChange={function(e){setChannel(e.target.value);}}>
                  {REGIMENTS.map(function(r){ return <option key={r.id} value={r.id}>Channel {r.id} — {r.name} ({RADIO_FREQ[r.id]} MHz)</option>; })}
                </select>
              </div>

              <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"16px",padding:"10px 14px",background:C.surfaceMuted,borderRadius:"8px"}}>
                <span style={{fontSize:"11px",color:C.textMuted,fontWeight:600}}>Signal Strength</span>
                <div style={{display:"flex",gap:"3px",alignItems:"flex-end"}}>
                  {[1,2,3,4,5].map(function(bar){
                    var active = bar <= signalStrength[channel];
                    var barColor = signalStrength[channel] <= 2 ? C.critical : signalStrength[channel] <= 3 ? C.warn : C.healthy;
                    return <div key={bar} style={{width:"5px",height:(bar*4)+"px",background:active?barColor:C.border,borderRadius:"2px"}} />;
                  })}
                </div>
                <span style={{fontSize:"11px",color:C.textFaint,marginLeft:"auto"}}>{signalStrength[channel]<=2?"Weak":signalStrength[channel]<=3?"Fair":"Strong"}</span>
              </div>

              {jamming && jamming.channel === channel && (
                <div style={{background:C.criticalBg,border:"1px solid "+C.critical+"55",borderRadius:"8px",padding:"12px",marginBottom:"14px"}}>
                  <div style={{fontSize:"12px",fontWeight:700,color:C.critical}}>⚠ ENEMY JAMMING DETECTED</div>
                  <div style={{fontSize:"11px",color:C.textMuted,marginTop:"3px"}}>Channel {channel} ({RADIO_FREQ[channel]} MHz) interference — transmission blocked</div>
                </div>
              )}

              <div style={{display:"flex",gap:"8px",marginBottom:"10px"}}>
                <textarea
                  style={Object.assign({}, styles.input, {height:"70px", resize:"vertical", flex:1})}
                  placeholder="Type message, or hold mic to speak..."
                  value={radioMsg}
                  onChange={function(e){ setRadioMsg(e.target.value); }}
                  disabled={jamming && jamming.channel === channel}
                />
                <button
                  onMouseDown={startVoice} onMouseUp={stopVoice}
                  onTouchStart={startVoice} onTouchEnd={stopVoice}
                  style={{
                    width:"56px", flexShrink:0, borderRadius:"8px", border:"none", cursor:"pointer",
                    background: listening ? C.critical : C.surfaceMuted,
                    color: listening ? "#fff" : C.textMuted, fontSize:"20px",
                  }}
                  title="Hold to speak">
                  🎤
                </button>
              </div>
              {voiceError && <div style={{fontSize:"11px", color:C.critical, marginBottom:"10px"}}>{voiceError}</div>}
              {listening && <div style={{fontSize:"11px", color:C.healthy, marginBottom:"10px"}}>🔴 Listening...</div>}

              <button
                style={Object.assign({}, styles.btn("primary"), {width:"100%", padding:"12px"})}
                onClick={transmitRadio}
                disabled={!radioMsg.trim() || transmitting || (jamming && jamming.channel === channel)}>
                {transmitting ? "📡 Transmitting..." : "📤 Transmit"}
              </button>
            </div>

            <div style={styles.card}>
              <div style={styles.cardTitle}>📖 How it works</div>
              <div style={{fontSize:"12px",color:C.textMuted,lineHeight:"1.6"}}>
                Each regiment operates on its own dedicated radio frequency. Signal strength fluctuates based on terrain and distance. Enemy jamming can randomly disrupt a channel. Type your message or hold the 🎤 button to speak (voice input requires Chrome/Edge and microphone permission).
              </div>
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardTitle}>📋 Radio Transmission Log</div>
            {radioLog.length===0 && <div style={{textAlign:"center",padding:"40px",color:C.textFaint,fontSize:"12px"}}>No transmissions yet.</div>}
            <div style={{maxHeight:"500px",overflow:"auto"}}>
              {radioLog.map(function(entry,i){
                var reg = REGIMENTS.find(function(r){return r.id===entry.channel;});
                return (
                  <div key={i} style={{padding:"12px",marginBottom:"8px",borderRadius:"10px",background:C.surfaceMuted,border:"1px solid "+C.border}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
                      <span style={Object.assign({},styles.badge("info"),{color:reg?reg.color:C.info})}>CH {entry.channel} — {entry.freq} MHz</span>
                      <span style={{fontSize:"10px",color:C.textFaint}}>{entry.time}</span>
                    </div>
                    <div style={{fontSize:"13px",color:C.text,marginBottom:"4px"}}>{entry.text}</div>
                    <div style={{fontSize:"10px",color:C.textFaint}}>Signal: {entry.signal}/5</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── MORSE TAB ── */}
      {activeTab==="morse" && (
        <div style={styles.grid2}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>📡 Morse Code Transmitter</div>
           <div style={{fontSize:"11.5px",color:C.textFaint,marginBottom:"16px"}}>
              Type letters to auto-convert to Morse, or tap the button below manually. Short tap = dot (·) · Long tap = dash (—)
            </div>

            {/* TYPE TO MORSE */}
            <div style={{marginBottom:"20px"}}>
              <label style={styles.label}>Type a message</label>
              <div style={{display:"flex",gap:"8px"}}>
                <input
                  style={styles.input}
                  placeholder="e.g. SOS"
                  value={morseInput}
                  onChange={function(e){ setMorseInput(e.target.value); }}
                  onKeyDown={function(e){ if (e.key==="Enter") loadTypedTextAsMorse(); }}
                />
                <button style={styles.btn("primary")} onClick={loadTypedTextAsMorse}>Convert</button>
              </div>
              {morseInput.trim() && (
                <div style={{marginTop:"8px",fontFamily:mono,fontSize:"16px",letterSpacing:"2px",color:C.primary,background:C.primaryMuted,borderRadius:"8px",padding:"10px 12px"}}>
                  {textToMorse(morseInput)}
                </div>
              )}
            </div>

            {/* TAP BUTTON */}
            <div style={{textAlign:"center",marginBottom:"20px"}}>
              <button
                onMouseDown={tapDown} onMouseUp={tapUp}
                onTouchStart={tapDown} onTouchEnd={tapUp}
                style={{
                  width:"120px",height:"120px",borderRadius:"50%",
                  background:tapStatus==="tapping"?C.critical:tapStatus==="gap"?C.warn:C.primary,
                  border:"4px solid "+(tapStatus==="tapping"?C.critical+"66":C.primary+"44"),
                  color:"#fff",fontSize:"14px",fontWeight:800,cursor:"pointer",
                  boxShadow:tapStatus==="tapping"?"0 0 30px "+C.critical+"88":"0 4px 20px "+C.primary+"44",
                  transition:"all 0.1s",transform:tapStatus==="tapping"?"scale(0.95)":"scale(1)",
                }}>
                {tapStatus==="tapping"?"●":"TAP"}
              </button>
              <div style={{fontSize:"11px",color:C.textMuted,marginTop:"8px"}}>
                Hold = dash (—) · Quick = dot (·)
              </div>
            </div>

            {/* Current morse display */}
            <div style={{background:C.surfaceMuted,borderRadius:"10px",padding:"14px",marginBottom:"16px",minHeight:"60px",fontFamily:mono,fontSize:"24px",letterSpacing:"4px",textAlign:"center",color:C.text}}>
              {currentMorse.length>0 ? currentMorse.join("") : <span style={{color:C.textFaint,fontSize:"13px",fontFamily:font}}>Tap to start...</span>}
            </div>

            {/* Action buttons */}
            <div style={{display:"flex",gap:"8px",marginBottom:"16px",flexWrap:"wrap"}}>
              <button style={styles.btn("ghost")} onClick={addLetterGap}>Letter Space</button>
              <button style={styles.btn("ghost")} onClick={addWordGap}>Word Space</button>
              <button style={styles.btn("primary")} onClick={decodeMorse}>🔓 Decode</button>
              <button style={styles.btn("ghost")} onClick={clearMorse}>Clear</button>
            </div>

            {/* Decode result */}
            {morseResult && (
              <div style={{background:C.healthyBg,border:"1px solid "+C.healthy+"44",borderRadius:"10px",padding:"14px",marginBottom:"16px"}}>
                <div style={{fontSize:"10px",color:C.textMuted,fontWeight:700,marginBottom:"6px"}}>DECODED MESSAGE</div>
                <div style={{fontFamily:mono,fontSize:"13px",color:C.textMuted,marginBottom:"4px"}}>{morseResult.morse}</div>
                <div style={{fontSize:"22px",fontWeight:800,color:C.healthy}}>{morseResult.text}</div>
                <div style={{display:"flex",gap:"8px",marginTop:"10px"}}>
                  <select style={{...styles.input,maxWidth:"200px"}} value={morseTarget} onChange={function(e){setMorseTarget(e.target.value);}}>
                    <option value="ALL">All warriors</option>
                    {deployedSoldiers.map(function(s){return <option key={s.id} value={s.id}>{s.id} — {s.name}</option>;})}
                  </select>
                  <button style={styles.btn("success")} onClick={sendMorse}>📤 Send</button>
                </div>
              </div>
            )}

            {/* Morse reference */}
            <div style={styles.card}>
              <div style={{fontSize:"11.5px",fontWeight:700,color:C.text,marginBottom:"8px"}}>Morse Reference</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:"4px"}}>
                {Object.entries({"A":".-","B":"-...","C":"-.-.","D":"-..","E":".","F":"..-.","G":"--.","H":"....","I":"..","J":".---","K":"-.-","L":".-..","M":"--","N":"-.","O":"---","P":".--.","R":".-.","S":"...","T":"-","U":"..-","V":"...-","W":".--","X":"-..-","Y":"-.--","Z":"--..","SOS":"...---..."}).map(function(pair){
                  return (
                    <div key={pair[0]} style={{padding:"3px 5px",borderRadius:"4px",background:C.surfaceMuted,textAlign:"center"}}>
                      <div style={{fontSize:"11px",fontWeight:700,color:C.text}}>{pair[0]}</div>
                      <div style={{fontSize:"9px",color:C.textMuted,fontFamily:mono}}>{pair[1]}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Morse log */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>📋 Morse Transmission Log</div>
            {tapLog.length===0 && <div style={{textAlign:"center",padding:"40px",color:C.textFaint,fontSize:"12px"}}>No transmissions yet.</div>}
            {tapLog.map(function(entry,i){ return (
              <div key={i} style={{padding:"12px",marginBottom:"8px",borderRadius:"10px",background:C.surfaceMuted,border:"1px solid "+C.border}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}>
                  <span style={styles.badge("info")}>MORSE</span>
                  <span style={{fontSize:"10px",color:C.textFaint}}>{entry.time}</span>
                </div>
                <div style={{fontFamily:mono,fontSize:"13px",color:C.textMuted,marginBottom:"4px"}}>{entry.morse}</div>
                <div style={{fontSize:"16px",fontWeight:700,color:C.text,marginBottom:"4px"}}>{entry.text}</div>
                <div style={{fontSize:"11px",color:C.warn}}>→ {entry.target}</div>
              </div>
            ); })}
          </div>
        </div>
      )}

      {/* ── AUDIO STEGO TAB ── */}
      {activeTab==="stego" && (
        <div style={styles.grid2}>
          <div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>🔊 Audio Steganography</div>
              <div style={{fontSize:"11.5px",color:C.textFaint,marginBottom:"16px"}}>
                Hide secret tactical messages inside audio noise using LSB steganography + XOR encryption
              </div>
              <div style={{display:"flex",gap:"8px",marginBottom:"16px"}}>
                <button style={styles.filterBtn(stegoTab==="encode")} onClick={function(){setStegoTab("encode");}}>🔒 Encode (Hide)</button>
                <button style={styles.filterBtn(stegoTab==="decode")} onClick={function(){setStegoTab("decode");}}>🔓 Decode (Reveal)</button>
              </div>

              {stegoTab==="encode" && (
                <div>
                  <div style={{marginBottom:"12px"}}>
                    <label style={styles.label}>Secret Tactical Message</label>
                    <textarea style={{...styles.input,height:"80px",resize:"vertical"}} placeholder="e.g. ENEMY AT NORTH RIDGE — HOLD POSITION" value={stegoMsg} onChange={function(e){setStegoMsg(e.target.value);}} />
                  </div>
                  <button style={styles.btn("primary")} onClick={encodeMessage}>🔒 Encode Message</button>
                  {stegoEncoded && (
                    <div style={{marginTop:"14px",background:C.surfaceMuted,borderRadius:"10px",padding:"14px"}}>
                      <div style={{fontSize:"10px",color:C.textMuted,fontWeight:700,marginBottom:"6px"}}>ENCODED OUTPUT (Send this via audio/radio):</div>
                      <div style={{fontFamily:mono,fontSize:"11px",color:C.text,wordBreak:"break-all",background:"#000",color:"#00ff00",padding:"10px",borderRadius:"6px"}}>{stegoEncoded}</div>
                      <button style={{...styles.btn("ghost"),marginTop:"8px",width:"100%"}} onClick={function(){navigator.clipboard.writeText(stegoEncoded);}}>📋 Copy Code</button>
                    </div>
                  )}
                </div>
              )}

              {stegoTab==="decode" && (
                <div>
                  <div style={{marginBottom:"12px"}}>
                    <label style={styles.label}>Paste Encoded Stego Code</label>
                    <textarea style={{...styles.input,height:"80px",resize:"vertical",fontFamily:mono,fontSize:"11px"}} placeholder="STEGO:..." value={stegoDecodeInput} onChange={function(e){setStegoDecodeInput(e.target.value);}} />
                  </div>
                  <button style={styles.btn("warn")} onClick={decodeMessage}>🔓 Decode Message</button>
                  {stegoDecoded && (
                    <div style={{marginTop:"14px",background:stegoDecoded.startsWith("❌")?C.criticalBg:C.healthyBg,borderRadius:"10px",padding:"14px"}}>
                      <div style={{fontSize:"10px",fontWeight:700,marginBottom:"6px",color:stegoDecoded.startsWith("❌")?C.critical:C.healthy}}>DECODED MESSAGE:</div>
                      <div style={{fontSize:"16px",fontWeight:700,color:C.text}}>{stegoDecoded}</div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div style={styles.card}>
              <div style={styles.cardTitle}>⚙️ How it works</div>
              {[
                {step:"1",title:"Message Encryption",desc:"Secret text is XOR encrypted with a 42-bit military key"},
                {step:"2",title:"Bit Encoding",desc:"Encrypted text is converted to binary bits"},
                {step:"3",title:"LSB Steganography",desc:"Each bit replaces the Least Significant Bit of audio samples — inaudible to human ear"},
                {step:"4",title:"Transmission",desc:"Encoded audio transmitted via radio. Enemy cannot detect hidden message"},
                {step:"5",title:"Decoding",desc:"Receiver extracts LSBs, reverses XOR encryption, recovers original message"},
              ].map(function(s){ return (
                <div key={s.step} style={{display:"flex",gap:"10px",alignItems:"flex-start",marginBottom:"10px"}}>
                  <div style={{width:"24px",height:"24px",borderRadius:"50%",background:C.primary,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",fontWeight:700,flexShrink:0}}>{s.step}</div>
                  <div>
                    <div style={{fontSize:"12px",fontWeight:700,color:C.text}}>{s.title}</div>
                    <div style={{fontSize:"11px",color:C.textMuted}}>{s.desc}</div>
                  </div>
                </div>
              ); })}
            </div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardTitle}>🔐 Encryption Details</div>
            <div style={{marginBottom:"16px"}}>
              {[
                {label:"Algorithm",value:"XOR Cipher + LSB Steganography"},
                {label:"Key",value:"42-bit Military Grade"},
                {label:"Host Medium",value:".wav audio file (ambient noise)"},
                {label:"Detection Risk",value:"Near Zero — inaudible changes"},
                {label:"Capacity",value:"~1 char per 8 audio samples"},
              ].map(function(item){ return (
                <div key={item.label} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid "+C.border}}>
                  <span style={{fontSize:"12px",color:C.textMuted,fontWeight:600}}>{item.label}</span>
                  <span style={{fontSize:"12px",color:C.text,fontWeight:700}}>{item.value}</span>
                </div>
              ); })}
            </div>
            <div style={{background:C.warnBg,borderRadius:"10px",padding:"12px",border:"1px solid "+C.warn+"44"}}>
              <div style={{fontSize:"11px",color:C.warn,fontWeight:700}}>⚠️ Classified Use Only</div>
              <div style={{fontSize:"11px",color:C.textMuted,marginTop:"4px"}}>Audio stego codes are single-use. Destroy after transmission.</div>
            </div>
          </div>
        </div>
      )}

      {/* ── LOG TAB ── */}
      {activeTab==="log" && (
        <div style={styles.card}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px"}}>
            <div style={styles.cardTitle}>📋 All Signal History</div>
            <button style={styles.btn("ghost")} onClick={function(){setSignalLog([]);}}>Clear</button>
          </div>
          {signalLog.length===0 && <div style={{textAlign:"center",padding:"40px",color:C.textFaint,fontSize:"13px"}}>No signals sent yet.</div>}
          {signalLog.map(function(entry,i){ return (
            <div key={i} style={{display:"flex",gap:"10px",alignItems:"center",padding:"10px",marginBottom:"8px",borderRadius:"10px",background:C.surfaceMuted,border:"1px solid "+C.border}}>
              <span style={{fontSize:"22px"}}>{entry.gesture.icon}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:"13px",fontWeight:700,color:C.text}}>{entry.gesture.label}</div>
                <div style={{fontSize:"11px",color:C.textFaint,marginTop:"1px"}}>{entry.gesture.desc}</div>
                <div style={{fontSize:"11px",color:C.warn,marginTop:"2px"}}>→ {entry.target}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:"10px",color:C.textFaint}}>{entry.time}</div>
                <span style={styles.badge(entry.type==="broadcast"?"critical":"info")}>{entry.type==="broadcast"?"BROADCAST":"1:1"}</span>
              </div>
            </div>
          ); })}
        </div>
      )}
    </div>
  );
}
function AIAnalysisTab(props) {
  var onUpdateSummary = props.onUpdateSummary || function(){};
  var [gprSignal, setGprSignal] = useState("2,3,2,4,3,2,15,3,2,4,3,2,3,20,2");
  var [gprResult, setGprResult] = useState(null);
  var [gprLoading, setGprLoading] = useState(false);

  var [ugvGrid, setUgvGrid] = useState("0,0,0,0,0\n0,1,1,0,0\n0,0,1,0,0\n0,0,0,0,0\n0,0,0,0,0");
  var [ugvStart, setUgvStart] = useState("0,0");
  var [ugvEnd, setUgvEnd] = useState("4,4");
  var [ugvResult, setUgvResult] = useState(null);
  var [ugvLoading, setUgvLoading] = useState(false);
  var [enemyVehicles, setEnemyVehicles] = useState("2,3\n3,0");
  var [vehicleWarning, setVehicleWarning] = useState(null);

  var [mineCoords, setMineCoords] = useState("1,1\n1.2,1.1\n1.1,1.3\n8,8\n8.2,8.1\n8.1,7.9");
  var [zoneResult, setZoneResult] = useState(null);
  var [zoneLoading, setZoneLoading] = useState(false);

  function runGprScan() {
    setGprLoading(true); setGprResult(null);
    var signal = gprSignal.split(",").map(function(s){ return parseFloat(s.trim()); }).filter(function(n){ return !isNaN(n); });
    fetch(API + "/api/gpr-scan", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ signal: signal }) })
      .then(function(r){ return r.json(); })
      .then(function(data){
        setGprResult(Object.assign({}, data, {signal: signal}));
        setGprLoading(false);
        if (data.success) onUpdateSummary(function(prev){ return Object.assign({}, prev, {gprAnomalies: data.anomaly_indices.length}); });
      })
      .catch(function(){ setGprResult({success:false, error:"Backend not reachable"}); setGprLoading(false); });
  }

  function runUgvRoute() {
    setUgvLoading(true); setUgvResult(null); setVehicleWarning(null);
    var grid = ugvGrid.split("\n").map(function(row){ return row.split(",").map(function(v){ return parseInt(v.trim(), 10); }); });
    var start = ugvStart.split(",").map(function(v){ return parseInt(v.trim(), 10); });
    var end = ugvEnd.split(",").map(function(v){ return parseInt(v.trim(), 10); });
    fetch(API + "/api/ugv-route", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ grid: grid, start: start, end: end }) })
      .then(function(r){ return r.json(); })
      .then(function(data){
        var resultWithGrid = Object.assign({}, data, {grid: grid});
        setUgvResult(resultWithGrid);
        onUpdateSummary(function(prev){ return Object.assign({}, prev, {ugvSafe: data.success}); });
        setUgvLoading(false);
        if (data.success && data.path) {
          var vehicles = enemyVehicles.split("\n").filter(function(l){ return l.trim(); }).map(function(row){
            return row.split(",").map(function(v){ return parseInt(v.trim(), 10); });
          });
          var PROX_THRESHOLD = 1.5;
          var hits = [];
          data.path.forEach(function(p){
            vehicles.forEach(function(v){
              var dist = Math.sqrt(Math.pow(p[0]-v[0],2) + Math.pow(p[1]-v[1],2));
              if (dist <= PROX_THRESHOLD) hits.push({pathCell: p, vehicle: v, dist: dist.toFixed(1)});
            });
          });
          if (hits.length > 0) {
            setVehicleWarning({level:"danger", hits: hits, vehicles: vehicles});
          } else if (vehicles.length > 0) {
            setVehicleWarning({level:"safe", vehicles: vehicles});
          }
        }
      })
      .catch(function(){ setUgvResult({success:false, error:"Backend not reachable"}); setUgvLoading(false); });
  }

  function runDangerZones() {
    setZoneLoading(true); setZoneResult(null);
    var coords = mineCoords.split("\n").map(function(row){ return row.split(",").map(function(v){ return parseFloat(v.trim()); }); });
    fetch(API + "/api/danger-zones", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ mine_coords: coords }) })
      .then(function(r){ return r.json(); })
.then(function(data){
    setZoneResult(Object.assign({}, data, {coords: coords}));
    setZoneLoading(false);
    if (data.success) onUpdateSummary(function(prev){ return Object.assign({}, prev, {dangerZones: data.danger_zones.length}); });
  })      .catch(function(){ setZoneResult({success:false, error:"Backend not reachable"}); setZoneLoading(false); });
  }
function GprChart(props) {
  var signal = props.signal || [];
  var anomalies = props.anomalies || [];
  var mountRef = useRef(null);

  useEffect(function() {
    if (!mountRef.current || signal.length === 0) return;
    var container = mountRef.current;
    var width = container.clientWidth;
    var height = 320;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xF1F5F9);

    var camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    var maxVal = Math.max.apply(null, signal.concat([5]));
    camera.position.set(signal.length * 0.6, maxVal * 1.6, signal.length * 1.3);
    camera.lookAt(signal.length / 2, 0, 0);

    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    var controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(signal.length / 2, maxVal / 4, 0);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    var dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    var floor = new THREE.Mesh(
      new THREE.PlaneGeometry(signal.length + 2, 4),
      new THREE.MeshBasicMaterial({ color: 0xE2E8F0, side: THREE.DoubleSide })
    );
    floor.rotation.x = Math.PI / 2;
    floor.position.set(signal.length / 2, 0, 0);
    scene.add(floor);

    signal.forEach(function(v, i) {
      var isAnomaly = anomalies.indexOf(i) >= 0;
      var h = Math.max(0.1, (v / maxVal) * 4);
      var geo = new THREE.BoxGeometry(0.6, h, 0.6);
      var mat = new THREE.MeshStandardMaterial({ color: isAnomaly ? 0xDC2626 : 0x2563EB });
      var bar = new THREE.Mesh(geo, mat);
      bar.position.set(i, h / 2, 0);
      scene.add(bar);
      if (isAnomaly) {
        var glow = new THREE.PointLight(0xDC2626, 1.2, 3);
        glow.position.set(i, h + 0.5, 0);
        scene.add(glow);
      }
    });

    var frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    function handleResize() {
      var w = container.clientWidth;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    }
    window.addEventListener("resize", handleResize);

    return function() {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      };
  }, [signal, anomalies]);

  if (signal.length === 0) return <div style={{color:C.textFaint, fontSize:"12px"}}>No data</div>;
  return <div ref={mountRef} style={{width:"100%", height:"320px", borderRadius:"10px", overflow:"hidden", cursor:"grab"}} />;
}
function LandmineViewer() {
  var mountRef = useRef(null);

  useEffect(function() {
    if (!mountRef.current) return;
    var container = mountRef.current;
    var width = container.clientWidth;
    var height = 320;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xF1F5F9);

    var camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(2.2, 1.8, 2.2);
    camera.lookAt(0, 0.2, 0);

    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    var controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.2, 0);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    var dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(3, 6, 4);
    scene.add(dirLight);

    // Ground
    var ground = new THREE.Mesh(
      new THREE.CircleGeometry(2, 32),
      new THREE.MeshStandardMaterial({ color: 0x8B7355 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // Mine body (main disc)
    var body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.65, 0.25, 32),
      new THREE.MeshStandardMaterial({ color: 0x4B5320, metalness: 0.4, roughness: 0.6 })
    );
    body.position.y = 0.12;
    scene.add(body);

    // Top ridge rings
    var ring1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.05, 32),
      new THREE.MeshStandardMaterial({ color: 0x5A6023, metalness: 0.4, roughness: 0.6 })
    );
    ring1.position.y = 0.27;
    scene.add(ring1);

    // Trigger cap (red danger indicator)
    var cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0xDC2626, metalness: 0.3, roughness: 0.4 })
    );
    cap.position.y = 0.34;
    scene.add(cap);
// Path from origin to mine position
    var minePos = new THREE.Vector3(1.2, 0, 1.2); // example detected position
    var pathCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0),
      minePos
    ]);
    var tubeGeo = new THREE.TubeGeometry(pathCurve, 20, 0.03, 8, false);
    var tubeMat = new THREE.MeshStandardMaterial({ color: 0xF97316 });
    var pathTube = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(pathTube);

    // Start marker
    var startMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.06),
      new THREE.MeshStandardMaterial({ color: 0x2563EB })
    );
    startMarker.position.set(0, 0.06, 0);
    scene.add(startMarker);
    var glow = new THREE.PointLight(0xDC2626, 1, 2);
    glow.position.set(0, 0.5, 0);
    scene.add(glow);

    var frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    function handleResize() {
      var w = container.clientWidth;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    }
    window.addEventListener("resize", handleResize);

    return function() {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{width:"100%", height:"320px", borderRadius:"10px", overflow:"hidden", cursor:"grab"}} />;
}
  function UgvGridViz(props) {
  var grid = props.grid; var path = props.path || []; var vehicles = props.vehicles || [];
  var mountRef = useRef(null);

  useEffect(function() {
    if (!mountRef.current || !grid) return;
    var container = mountRef.current;
    var rows = grid.length, cols = grid[0].length;
    var width = container.clientWidth;
    var height = 340;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xF1F5F9);

    var camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(cols * 0.75, Math.max(rows, cols) * 0.95, rows * 1.1);
    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    var controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(cols / 2, 0, rows / 2);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    var dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(5, 12, 8);
    scene.add(dirLight);

    var pathSet = {};
    path.forEach(function(p) { pathSet[p[0] + "," + p[1]] = true; });

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var isMine = grid[r][c] === 1;
        var isPath = pathSet[r + "," + c];
        var color = isMine ? 0xDC2626 : isPath ? 0x86EFAC : 0xFFFFFF;
        var tileH = isMine ? 0.6 : 0.15;
        var tile = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, tileH, 0.9),
          new THREE.MeshStandardMaterial({ color: color })
        );
        tile.position.set(c, tileH / 2, r);
        scene.add(tile);
      }
    }

    if (path.length > 1) {
      var pts = path.map(function(p) { return new THREE.Vector3(p[1], 0.4, p[0]); });
      var lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      var line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x16A34A, linewidth: 3 }));
      scene.add(line);

      var startSphere = new THREE.Mesh(new THREE.SphereGeometry(0.25), new THREE.MeshStandardMaterial({ color: 0x2563EB }));
      startSphere.position.set(path[0][1], 0.5, path[0][0]);
      scene.add(startSphere);

      var endSphere = new THREE.Mesh(new THREE.SphereGeometry(0.25), new THREE.MeshStandardMaterial({ color: 0x7C3AED }));
      endSphere.position.set(path[path.length-1][1], 0.5, path[path.length-1][0]);
      scene.add(endSphere);
    }

    vehicles.forEach(function(v) {
      if (v[0] < 0 || v[0] >= rows || v[1] < 0 || v[1] >= cols) return;
      var cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.3, 0.6, 4),
        new THREE.MeshStandardMaterial({ color: 0x7C3AED })
      );
      cone.position.set(v[1], 0.5, v[0]);
      scene.add(cone);
    });

    var frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    function handleResize() {
      var w = container.clientWidth;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    }
    window.addEventListener("resize", handleResize);

    return function() {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [grid, path, vehicles]);

return <div ref={mountRef} style={{width:"100%", maxWidth:"420px", height:"340px", borderRadius:"10px", overflow:"hidden", cursor:"grab"}} />;
}

  function ClusterScatter(props) {
    var coords = props.coords; var zones = props.zones;
    var w = 400, h = 300, pad = 30;
    var allX = coords.map(function(p){return p[0];});
    var allY = coords.map(function(p){return p[1];});
    var minX = Math.min.apply(null, allX), maxX = Math.max.apply(null, allX);
    var minY = Math.min.apply(null, allY), maxY = Math.max.apply(null, allY);
    var rangeX = (maxX-minX)||1, rangeY = (maxY-minY)||1;
    function sx(x){ return pad + ((x-minX)/rangeX) * (w-pad*2); }
    function sy(y){ return h-pad - ((y-minY)/rangeY) * (h-pad*2); }
    var palette = [C.primary, C.war, C.info, C.warn];
    return (
      <svg viewBox={"0 0 " + w + " " + h} style={{width:"100%", maxWidth:"420px", background:C.surfaceMuted, borderRadius:"10px"}}>
        {zones.map(function(z){
          var pts = z.boundary_points.map(function(p){ return sx(p[0])+","+sy(p[1]); }).join(" ");
          return <polygon key={z.cluster} points={pts} fill={palette[z.cluster % palette.length]+"22"} stroke={palette[z.cluster % palette.length]} strokeWidth="2" strokeDasharray="4,3" />;
        })}
        {coords.map(function(p, i){ return <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r="5" fill={C.critical} stroke="#fff" strokeWidth="1.5" />; })}
      </svg>
    );
  }

  return (
    <div>
      <div style={Object.assign({}, styles.card, {background:C.warBg, border:"1px solid "+C.war+"33", marginBottom:"16px"})}>
        <div style={{fontSize:"15px", fontWeight:800, color:C.war}}>AI Threat Analysis Engine</div>
        <div style={{fontSize:"11.5px", color:C.textMuted, marginTop:"2px"}}>GPR anomaly detection · UGV safe-route pathfinding · Digital minefield clustering</div>
      </div>

      <div style={styles.grid2}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>1. GPR Anomaly Detection (IsolationForest)</div>
          <div style={{fontSize:"11px", color:C.textFaint, marginBottom:"8px"}}>Ground-penetrating radar signal values, comma-separated. Spikes = possible buried mine.</div>
          <textarea style={Object.assign({}, styles.input, {height:"60px", resize:"vertical", fontFamily:mono, fontSize:"12px"})} value={gprSignal} onChange={function(e){ setGprSignal(e.target.value); }} />
          <button style={Object.assign({}, styles.btn("primary"), {marginTop:"10px"})} onClick={runGprScan} disabled={gprLoading}>{gprLoading ? "Scanning..." : "Run GPR Scan"}</button>
        {gprResult && gprResult.success && (
            <div style={{marginTop:"12px"}}>
              <GprChart signal={gprResult.signal} anomalies={gprResult.anomaly_indices} />
              <div style={{fontSize:"11px", color:C.critical, marginTop:"6px"}}>Red bar = anomaly (possible mine) at index {gprResult.anomaly_indices.join(", ")}</div>
              <div style={{marginTop:"16px"}}>
                <div style={{fontSize:"12px", fontWeight:700, marginBottom:"8px"}}>Detected Mine — 3D View</div>
                <LandmineViewer />
              </div>
            </div>
          )}
          {gprResult && !gprResult.success && <div style={{marginTop:"10px", color:C.critical, fontSize:"12px"}}>{gprResult.error}</div>}
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>2. UGV Safe Route (A*) + Enemy Vehicle Check</div>
          <div style={{fontSize:"11px", color:C.textFaint, marginBottom:"8px"}}>Grid rows comma-separated, one row per line. 0 = safe, 1 = mine/obstacle.</div>
          <textarea style={Object.assign({}, styles.input, {height:"90px", resize:"vertical", fontFamily:mono, fontSize:"12px"})} value={ugvGrid} onChange={function(e){ setUgvGrid(e.target.value); }} />
          <div style={{display:"flex", gap:"8px", marginTop:"8px"}}>
            <div style={{flex:1}}><label style={styles.label}>Start (row,col)</label><input style={styles.input} value={ugvStart} onChange={function(e){ setUgvStart(e.target.value); }} /></div>
            <div style={{flex:1}}><label style={styles.label}>End (row,col)</label><input style={styles.input} value={ugvEnd} onChange={function(e){ setUgvEnd(e.target.value); }} /></div>
          </div>
          <div style={{marginTop:"8px"}}>
            <label style={styles.label}>Enemy vehicle positions (row,col), one per line</label>
            <textarea style={Object.assign({}, styles.input, {height:"50px", resize:"vertical", fontFamily:mono, fontSize:"12px"})} value={enemyVehicles} onChange={function(e){ setEnemyVehicles(e.target.value); }} />
          </div>
          <button style={Object.assign({}, styles.btn("primary"), {marginTop:"10px"})} onClick={runUgvRoute} disabled={ugvLoading}>{ugvLoading ? "Computing..." : "Find Safe Route"}</button>
          {ugvResult && ugvResult.success && (
            <div style={{marginTop:"12px"}}>
              <UgvGridViz grid={ugvResult.grid} path={ugvResult.path} vehicles={vehicleWarning ? vehicleWarning.vehicles : []} />
              <div style={{fontSize:"11px", color:C.textMuted, marginTop:"6px"}}>Red = mine · 🚙 = enemy vehicle · Green line = safe path</div>
              {vehicleWarning && vehicleWarning.level === "danger" && (
                <div style={{marginTop:"10px", padding:"10px", borderRadius:"8px", background:C.criticalBg, border:"1px solid "+C.critical+"44"}}>
                  <div style={{fontSize:"12px", fontWeight:700, color:C.critical}}>⚠ Route passes near enemy vehicle!</div>
                  {vehicleWarning.hits.slice(0,3).map(function(h, i){ return <div key={i} style={{fontSize:"11px", color:C.textMuted}}>Path point ({h.pathCell[0]},{h.pathCell[1]}) is {h.dist} cells from vehicle at ({h.vehicle[0]},{h.vehicle[1]})</div>; })}
                </div>
              )}
             {vehicleWarning && vehicleWarning.level === "safe" && (
  <>
    <div style={{marginTop: "16px"}}>
      <div style={{fontSize: "12px", fontWeight:700, marginBottom: "8px"}}>Detected Mine - 3D View</div>
      <LandmineViewer />
    </div>
  </>

)}
        </div>
      )}
      {ugvResult && !ugvResult.success && (
        <div style={{marginTop:"10px", color:C.critical, fontSize:"12px"}}>{ugvResult.error}</div>
      )}
        </div>
      </div>

      

      
      <div style={styles.card}>
        <div style={styles.cardTitle}>3. Digital Minefield Marking (DBSCAN Clustering)</div>
        <div style={{fontSize:"11px", color:C.textFaint, marginBottom:"8px"}}>Detected mine coordinates (x,y), one point per line. Nearby points auto-group into danger zone boundaries.</div>
        <textarea style={Object.assign({}, styles.input, {height:"90px", resize:"vertical", fontFamily:mono, fontSize:"12px", maxWidth:"400px"})} value={mineCoords} onChange={function(e){ setMineCoords(e.target.value); }} />
        <div><button style={Object.assign({}, styles.btn("primary"), {marginTop:"10px"})} onClick={runDangerZones} disabled={zoneLoading}>{zoneLoading ? "Clustering..." : "Mark Danger Zones"}</button></div>
        {zoneResult && zoneResult.success && (
          <div style={{marginTop:"12px"}}>
            <ClusterScatter coords={zoneResult.coords} zones={zoneResult.danger_zones} />
            <div style={{fontSize:"11px", color:C.textMuted, marginTop:"6px"}}>Each dashed shape = one danger zone · red dots = individual mine detections</div>
          </div>
        )}
        {zoneResult && !zoneResult.success && <div style={{marginTop:"10px", color:C.critical, fontSize:"12px"}}>{zoneResult.error}</div>}
      </div>
    </div>
  );
}

function ThreatModule(props) {
  var deployedSoldiers = props.deployedSoldiers;
  var sharedZone = props.sharedZone;
  var soldiers = props.soldiers || [];
  var [alerts, setAlerts] = useState([]);
  var [activeTab, setActiveTab] = useState("dashboard");
  var [reminderTarget, setReminderTarget] = useState("");
  var [reminderMsg, setReminderMsg] = useState("");
  var [reminderLog, setReminderLog] = useState([]);
  var [broadcastMsg, setBroadcastMsg] = useState("");
  var [aiSummary, setAiSummary] = useState({ gprAnomalies: 0, ugvSafe: null, dangerZones: 0 });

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
{["dashboard","alerts","ai"].map(function(t){ return <button key={t} style={styles.navBtn(activeTab===t)} onClick={function(){setActiveTab(t);}}>{t==="dashboard"?"Dashboard":t==="alerts"?"Live Alerts":"AI Analysis"}</button>; })}      </div>
     {activeTab==="dashboard" && (
  <div>
    {sharedZone && (
      <div style={Object.assign({}, styles.card, {background:C.war+"08", border:"1.5px solid "+C.war+"33", marginBottom:"16px"})}>
        <div style={{fontSize:"13px", fontWeight:700, color:C.war, marginBottom:"6px"}}>📍 Selected Zone: {sharedZone.name}</div>
        <div style={{fontSize:"11px", color:C.textMuted, marginBottom:"10px"}}>{sharedZone.desc}</div>
        <div style={{fontSize:"22px", fontWeight:800, color:C.critical}}>
          {alerts.filter(function(a){ return soldiers.some(function(s){ return s.zone===sharedZone.soldiers_zone && s.zoneName===a.zone; }); }).length}
        </div>
        <div style={{fontSize:"10px", color:C.textFaint}}>Threats in this zone</div>
      </div>
    )}
    <div style={styles.card}>
      <div style={styles.cardTitle}>Zone Summary</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"12px"}}>
        {[...new Set(deployedSoldiers.map(function(s){return s.zoneName;}))].map(function(zone){ var m=threatMeta("High"); var isSelected = sharedZone && soldiers.some(function(s){ return s.zone===sharedZone.soldiers_zone && s.zoneName===zone; }); return <div key={zone} style={{background: isSelected ? C.war+"10" : C.surfaceMuted, border: isSelected ? "1.5px solid "+C.war : "1.5px solid transparent", borderRadius:"10px",padding:"14px"}}><div style={{fontSize:"11.5px",color:m.color,fontWeight:700,marginBottom:"6px"}}>{zone}</div><div style={{fontSize:"22px",fontWeight:800}}>{alerts.filter(function(a){return a.zone===zone;}).length}</div><div style={{fontSize:"10px",color:C.textFaint}}>Threats</div></div>; })}
      </div>
    </div>
    <div style={Object.assign({}, styles.card, {marginTop:"16px"})}>
      <div style={styles.cardTitle}>AI Threat Analysis Summary</div>
      <div style={styles.grid4}>
        <div style={styles.statCard()}><div style={styles.statAccent(C.critical)} /><div style={Object.assign({},styles.statValue,{color:C.critical})}>{aiSummary.gprAnomalies}</div><div style={styles.statLabel}>GPR Anomalies</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(aiSummary.ugvSafe===true?C.healthy:aiSummary.ugvSafe===false?C.critical:C.textFaint)} /><div style={Object.assign({},styles.statValue,{color:aiSummary.ugvSafe===true?C.healthy:aiSummary.ugvSafe===false?C.critical:C.textFaint})}>{aiSummary.ugvSafe===null?"—":aiSummary.ugvSafe?"Clear":"Blocked"}</div><div style={styles.statLabel}>UGV Route</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.war)} /><div style={Object.assign({},styles.statValue,{color:C.war})}>{aiSummary.dangerZones}</div><div style={styles.statLabel}>Danger Zones</div></div>
        <div style={styles.statCard()}><div style={styles.statAccent(C.info)} /><div style={Object.assign({},styles.statValue,{color:C.info})}>Live</div><div style={styles.statLabel}>AI Engine Status</div></div>
      </div>
    </div>
  </div>
)}
      {activeTab=="alerts" && (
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
     {activeTab==="ai" && <AIAnalysisTab onUpdateSummary={setAiSummary} />}
    </div>
  );
}

function MapModule(props) {
  var deployedSoldiers = props.deployedSoldiers; var soldiers = props.soldiers;
  var selectedZone = props.sharedZone;
  var setSelectedZone = props.setSharedZone;
  var [heatData, setHeatData] = useState([]);
  var [routeData, setRouteData] = useState([]);
  var [predictedAlerts, setPredictedAlerts] = useState([]);
  var [loading, setLoading] = useState(true);
  var [errorMsg, setErrorMsg] = useState("");
  var [threatMarkers, setThreatMarkers] = useState([]);

  useEffect(function() {
    if (deployedSoldiers.length === 0) { setThreatMarkers([]); return; }
    var types = ["Perimeter Breach","Drone Detected","Sniper Position","IED Suspected"];
    var levels = ["Critical","High","Medium"];
    function generate() {
      var zonesUsed = [...new Set(deployedSoldiers.map(function(s){ return s.zoneName; }))];
      var markers = [];
      zonesUsed.forEach(function(zoneName) {
        var izone = INDIA_BORDER_ZONES.find(function(z) { return z.soldiers_zone && ZONES.find(function(sz){return sz.id===z.soldiers_zone;}).name === zoneName; });
        if (!izone) return;
        var count = randBetween(1, 3);
        for (var i = 0; i < count; i++) {
          markers.push({
            id: zoneName + "-" + i,
            lat: izone.lat + (Math.random() - 0.5) * 0.3,
            lon: izone.lon + (Math.random() - 0.5) * 0.3,
            type: randItem(types),
            level: randItem(levels),
            zone: zoneName
          });
        }
      });
      setThreatMarkers(markers);
    }
    generate();
    var iv = setInterval(generate, 10000);
    return function() { clearInterval(iv); };
  }, [deployedSoldiers.length]);

  useEffect(function() {
    function handleMessage(e) {
      if (e.data && e.data.type === 'ZONE_SELECTED') {
        var zone = INDIA_BORDER_ZONES.find(function(z) { return z.id === e.data.zoneId; });
        if (zone) setSelectedZone(zone);
      }
    }
    window.addEventListener('message', handleMessage);
    return function() { window.removeEventListener('message', handleMessage); };
  }, []);

  useEffect(function() {
    setLoading(true); setErrorMsg("");
    Promise.all([
      fetch(API + "/api/risk-heatmap").then(function(r){ return r.json(); }),
      fetch(API + "/api/safe-route").then(function(r){ return r.json(); }),
      fetch(API + "/api/predicted-threats").then(function(r){ return r.json(); }),
    ]).then(function(results) {
      setHeatData(results[0].heatmap || []);
      setRouteData(results[1].route || []);
      setPredictedAlerts(results[2].alerts || []);
      setLoading(false);
    }).catch(function() {
      setErrorMsg("Backend not reachable — run: python app.py");
      setLoading(false);
    });
  }, []);

  var zoneSoldiers = selectedZone ? soldiers.filter(function(s){ return s.zone === selectedZone.soldiers_zone; }) : [];
  var zoneDeployed = zoneSoldiers.filter(function(s){ return s.deployed; });

  var zonesJson = JSON.stringify(INDIA_BORDER_ZONES);
  var heatJson = JSON.stringify(heatData);
  var routeJson = JSON.stringify(routeData);
  var predJson = JSON.stringify(predictedAlerts);

  var mapScript = [
    "var map=L.map('map',{zoomControl:true}).setView([22.5937,78.9629],5);",
    "L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'OpenStreetMap',maxZoom:18}).addTo(map);",
    "var zones=" + zonesJson + ";",
    "var heatPts=" + heatJson + ";",
    "var route=" + routeJson + ";",
    "var predicted=" + predJson + ";",
    "var colors={HIGH_RISK:'#DC2626',RISK:'#D97706',NORMAL:'#16A34A'};",
    "var fills={HIGH_RISK:'#FEE2E2',RISK:'#FEF3C7',NORMAL:'#DCFCE7'};",
    "var selectedId=" + (selectedZone ? JSON.stringify(selectedZone.id) : "null") + ";",
    "var circles={};",
    "zones.forEach(function(z){",
    "  var circle=L.circle([z.lat,z.lon],{color:colors[z.risk],fillColor:fills[z.risk],fillOpacity:0.5,radius:z.radius*15000,weight:2}).addTo(map);",
    "  var marker=L.marker([z.lat,z.lon]).addTo(map);",
    "  marker.bindTooltip('<b>'+z.name+'</b><br>'+z.desc+'<br>Risk: '+z.risk,{permanent:false});",
    "  circles[z.id]={circle:circle,marker:marker,zone:z};",
    "  function clickHandler(){",
    "    if(selectedId && circles[selectedId]) circles[selectedId].circle.setStyle({weight:2,color:colors[circles[selectedId].zone.risk]});",
    "    selectedId=z.id;",
    "    circle.setStyle({weight:4,color:'#2563EB',dashArray:'5,5'});",
    "    map.flyTo([z.lat,z.lon],7,{duration:1});",
    "    window.parent.postMessage({type:'ZONE_SELECTED',zoneId:z.id},'*');",
    "  }",
    "  circle.on('click',clickHandler); marker.on('click',clickHandler);",
    "});",
    "if(selectedId!==null && circles[selectedId]){",
    "  circles[selectedId].circle.setStyle({weight:4,color:'#2563EB',dashArray:'5,5'});",
    "  map.setView([circles[selectedId].zone.lat,circles[selectedId].zone.lon],7);",
    "}",
    "if(selectedId!==null && circles[selectedId]){",
"  var sz=circles[selectedId].zone;",
"  var szColor = sz.risk==='HIGH_RISK'?'#DC2626':sz.risk==='RISK'?'#F97316':'#FACC15';",
"  for(var i=0;i<15;i++){",
"    var jitterLat = sz.lat + (Math.random()-0.5)*0.15;",
"    var jitterLon = sz.lon + (Math.random()-0.5)*0.15;",
"    L.circleMarker([jitterLat,jitterLon],{radius:7,color:szColor,fillColor:szColor,fillOpacity:0.5,weight:1}).addTo(map);",
"  }",
"}",
    "heatPts.forEach(function(p){",
    "  var c = p.risk > 0.6 ? '#DC2626' : p.risk > 0.3 ? '#F97316' : '#FACC15';",
    "  L.circleMarker([p.lat,p.lon],{radius:7,color:c,fillColor:c,fillOpacity:0.55,weight:1}).addTo(map);",
    "});",
    "if(route.length>0){",
    "  var latlngs = route.map(function(p){return [p.lat,p.lon];});",
    "  L.polyline(latlngs,{color:'#22C55E',weight:4,dashArray:'0'}).addTo(map).bindTooltip('AI Safe Route (A*)');",
    "  L.marker(latlngs[0]).addTo(map).bindTooltip('Start');",
    "  L.marker(latlngs[latlngs.length-1]).addTo(map).bindTooltip('Objective');",
    "}",
    "var threats=" + JSON.stringify(threatMarkers) + ";",
    "var threatColors={Critical:'#DC2626',High:'#D97706',Medium:'#0891B2'};",
    "threats.forEach(function(t){",
    "  L.marker([t.lat,t.lon],{icon:L.divIcon({html:'<div style=\"background:'+threatColors[t.level]+';width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 6px '+threatColors[t.level]+';\"></div>',iconSize:[14,14],className:''})}).addTo(map)",
    "    .bindTooltip('<b>'+t.type+'</b><br>Zone: '+t.zone+'<br>Level: '+t.level,{permanent:false});",
    "});",
    "predicted.forEach(function(a){",
    "  L.circleMarker([a.lat,a.lon],{radius:6,color:'#7C3AED',fillColor:'#7C3AED',fillOpacity:0.5,weight:1,dashArray:'3,2'}).addTo(map)",
    "    .bindTooltip('Predicted HIGH RISK in 30 min<br>Confidence: '+a.predicted_risk,{permanent:false});",
    "});",
    "L.polyline([[37,72],[35,74],[33,73],[32,72],[31,71],[30,70],[28,68],[25,68],[24,69],[23,68]],{color:'#F97316',weight:2.5,dashArray:'6,4',opacity:0.8}).addTo(map).bindTooltip('India-Pakistan Border');",
    "L.polyline([[35.5,74],[34,78],[32,79],[30,80],[28,82],[27,87],[27.3,89],[27,91],[26,93],[26.5,95]],{color:'#EF4444',weight:2.5,dashArray:'6,4',opacity:0.8}).addTo(map).bindTooltip('India-China LAC');",
  ].join('\n');
  var mapHTML = '<!DOCTYPE html><html style="height:100%;"><head><meta charset="utf-8"/><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css"/><script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"><\/script><style>html,body{margin:0;padding:0;height:100%;width:100%;}#map{width:100%;height:100%;}<\/style><\/head><body><div id="map"><\/div><scr'+'ipt>'+mapScript+'<\/scr'+'ipt><\/body><\/html>';

  return (
    <div>
      <div style={Object.assign({}, styles.card, {background:"linear-gradient(135deg,#1E3A5F11,#7C3AED11)"})}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"10px"}}>
          <div>
            <div style={{fontSize:"15px", fontWeight:800, color:C.text}}>Risk Zone Mapping — AI Threat Intelligence</div>
            <div style={{fontSize:"11.5px", color:C.textFaint, marginTop:"2px"}}>Live risk heatmap · A* safe route · 30-min threat prediction · click a zone for deployed soldiers</div>
          </div>
          <div style={{display:"flex", gap:"8px", flexWrap:"wrap"}}>
            <span style={styles.badge("critical")}>Heatmap pts: {heatData.length}</span>
            <span style={styles.badge("healthy")}>Safe route: {routeData.length} steps</span>
            <span style={styles.badge("war")}>Predicted risk: {predictedAlerts.length} sectors</span>
            <span style={styles.badge("critical")}>Live threats: {threatMarkers.length}</span>
          </div>
        </div>
      </div>

      {loading && <div style={{padding:"10px 14px", marginBottom:"12px", borderRadius:"8px", background:C.infoBg, color:C.info, fontSize:"13px"}}>Loading AI risk data from backend...</div>}
      {errorMsg && <div style={{padding:"10px 14px", marginBottom:"12px", borderRadius:"8px", background:C.criticalBg, color:C.critical, fontSize:"13px"}}>{errorMsg}</div>}

      <div style={Object.assign({}, styles.card, {padding:0, overflow:"hidden", marginBottom:"16px"})}>
        <iframe srcDoc={mapHTML} style={{width:"100%", height:"520px", border:"none", borderRadius:"12px"}} title="Risk Zone Map" />
      </div>

      <div style={styles.grid2}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>Legend</div>
          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px", fontSize:"12px"}}>
            <div><span style={{color:"#DC2626", fontWeight:700}}>●</span> High risk heatmap</div>
            <div><span style={{color:"#F97316", fontWeight:700}}>●</span> Medium risk heatmap</div>
            <div><span style={{color:"#22C55E", fontWeight:700}}>—</span> AI safe route (A*)</div>
            <div><span style={{color:"#7C3AED", fontWeight:700}}>◆</span> Predicted risk (30 min)</div>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardTitle}>{selectedZone ? selectedZone.name + " — Deployed Soldiers" : "Select a zone on the map"}</div>
          {!selectedZone && <div style={{textAlign:"center", padding:"30px", color:C.textFaint, fontSize:"12px"}}>Click any zone marker to see soldiers</div>}
          {selectedZone && (
            <div>
              <div style={{fontSize:"11px", color:C.textMuted, marginBottom:"10px"}}>{selectedZone.desc}</div>
              <div style={{fontSize:"12px", marginBottom:"8px"}}>
                <span style={{color:C.text}}>Total soldiers: {zoneSoldiers.length}</span>
                <span style={{color:C.war, marginLeft:"10px"}}>Deployed: {zoneDeployed.length}</span>
              </div>
              <div style={{maxHeight:"260px", overflow:"auto"}}>
                {zoneDeployed.length === 0 ? (
                  <div style={{textAlign:"center", padding:"20px", color:C.textFaint, fontSize:"12px"}}>No soldiers deployed here yet</div>
                ) : zoneDeployed.map(function(s) {
                  var meta = statusMeta(overallHealth(s));
                  return (
                    <div key={s.id} style={{display:"flex", alignItems:"center", gap:"10px", padding:"8px 10px", marginBottom:"5px", borderRadius:"8px", border:"1px solid "+C.border, background:C.surface}}>
                      <div style={{flex:1}}>
                        <div style={{fontSize:"12px", fontWeight:600}}>{s.name}</div>
                        <div style={{fontSize:"10px", color:C.textFaint}}>{s.id} · {s.rank} · <span style={{color:s.regimentColor}}>{s.regiment}</span></div>
                      </div>
                      <span style={styles.badge(meta.variant)}>{meta.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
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
  var [selectedFf, setSelectedFf] = useState(null);
  var PROX = 12;

  useEffect(function(){
    setFfSoldiers(deployedSoldiers.map(function(s){
      var zone = ZONES.find(function(z){ return z.id===s.zone; }) || ZONES[0];
      return Object.assign({},s,{iff:"FRIEND",engageState:"SAFE",px:parseFloat(Math.max(3,Math.min(97,zone.x+(Math.random()-0.5)*10)).toFixed(1)),py:parseFloat(Math.max(3,Math.min(97,zone.y+(Math.random()-0.5)*10)).toFixed(1)),ceasefireActive:false});
    }));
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
     <div style={Object.assign({},styles.card,{marginTop:"16px"})}>
  <div style={styles.cardTitle}>Incidents by Zone</div>
  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"10px"}}>
    {(function(){
      var counts = {};
      incidents.forEach(function(inc){
        var sol = deployedSoldiers.find(function(s){return s.id===inc.soldierA.id;});
        var zone = sol ? sol.zoneName : "Unknown";
        counts[zone] = (counts[zone]||0)+1;
      });
      var zones = Object.keys(counts);
      if(zones.length===0) return <div style={{color:C.textFaint,fontSize:"12px"}}>No incidents yet.</div>;
      return zones.map(function(zone){
        return <div key={zone} style={{background:C.surfaceMuted,borderRadius:"10px",padding:"12px"}}>
          <div style={{fontSize:"11px",color:C.textMuted,fontWeight:700}}>{zone}</div>
          <div style={{fontSize:"20px",fontWeight:800,color:C.critical}}>{counts[zone]}</div>
        </div>;
      });
    })()}
  </div>
</div> 
      <div style={Object.assign({},styles.card,{display:"flex",gap:"8px",alignItems:"center",marginTop:"16px"})}>
        {["map","incidents"].map(function(t){ return <button key={t} style={styles.navBtn(activeTab===t)} onClick={function(){setActiveTab(t);}}>{t==="map"?"Position Map":"Incident Log"}</button>; })}
        {!ceasefireAll && <button style={Object.assign({},styles.btn("danger"),{marginLeft:"auto"})} onClick={function(){setCeasefireAll(true);setFfSoldiers(function(prev){return prev.map(function(s){return Object.assign({},s,{engageState:"SAFE",ceasefireActive:true});});});}}>Ceasefire All</button>}
        <button style={styles.btn("warn")} onClick={function(){
  if (ffSoldiers.length<2) return;
  var a = ffSoldiers[0], b = ffSoldiers[1];
  setFfSoldiers(function(prev){ return prev.map(function(s){
    if (s.id===a.id||s.id===b.id) return Object.assign({},s,{engageState:"AIMED"});
    return s;
  }); });
  setIncidents(function(prev){ return [{id:"INC-TEST-"+Date.now(),time:new Date().toLocaleTimeString(),soldierA:{id:a.id,name:a.name,color:a.regimentColor},soldierB:{id:b.id,name:b.name,color:b.regimentColor},dist:"3.0",severity:"CRITICAL",ceasefireTriggered:true}].concat(prev).slice(0,30); });
}}>Trigger Test Incident</button>
<button style={styles.btn("ghost")} onClick={function(){
  var lines = incidents.map(function(inc){
    return inc.time+" | "+inc.severity+" | "+inc.soldierA.id+" ("+inc.soldierA.name+") <-> "+inc.soldierB.id+" ("+inc.soldierB.name+") | "+inc.dist+" units | Ceasefire: "+(inc.ceasefireTriggered?"Yes":"No");
  }).join("\n");
  var blob = new Blob([lines||"No incidents."], {type:"text/plain"});
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url; a.download = "friendly_fire_incident_report.txt";
  a.click();
  URL.revokeObjectURL(url);
}}>Export Report</button>
      </div>
      {activeTab==="map" && (
        <div style={styles.grid2}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>Warrior Positions</div>
           <svg viewBox="0 0 100 100" style={{width:"100%",background:C.surfaceMuted,borderRadius:"10px",border:"1px solid "+C.border}}>
                    {ffSoldiers.map(function(a,i){ return ffSoldiers.slice(i+1).map(function(b){
                      if(a.engageState==="AIMED"&&b.engageState==="AIMED"){
                        var dist=Math.sqrt(Math.pow(a.px-b.px,2)+Math.pow(a.py-b.py,2));
                        if(dist<PROX) return <line key={a.id+"-"+b.id} x1={a.px} y1={a.py} x2={b.px} y2={b.py} stroke={C.critical} strokeWidth="0.8" strokeDasharray="1,1" />;
                      }
                      return null;
                    }); })}
                    {ffSoldiers.map(function(s){ return <g key={s.id} onClick={function(){setSelectedFf(s.id);}} style={{cursor:"pointer"}}><circle cx={s.px} cy={s.py} r="6" fill="transparent" />{s.engageState==="AIMED"&&<circle cx={s.px} cy={s.py} r="4" fill="none" stroke={C.critical} strokeWidth="0.6" opacity="0.5" />}<circle cx={s.px} cy={s.py} r="2.2" fill={s.regimentColor} fillOpacity="0.85" stroke={engC(s.engageState)} strokeWidth="0.8" /><circle cx={s.px} cy={s.py} r="0.8" fill={iffC(s.iff)} /></g>; })}
</svg>
 {selectedFf && (function(){
  var s = ffSoldiers.find(function(x){return x.id===selectedFf;});
  if (!s) return null;
  return (
    <div style={{marginTop:"10px",padding:"10px",borderRadius:"8px",background:C.surfaceMuted,fontSize:"12px"}}>
      <b>{s.name}</b> ({s.id}) — IFF: {s.iff} · State: {s.engageState}
      <select value={s.iff} onChange={function(e){ var val=e.target.value; setFfSoldiers(function(prev){return prev.map(function(x){return x.id===s.id?Object.assign({},x,{iff:val}):x;});}); }} style={{marginLeft:"10px",fontSize:"11px"}}>
        <option value="FRIEND">FRIEND</option>
        <option value="UNKNOWN">UNKNOWN</option>
        <option value="HOSTILE">HOSTILE</option>
      </select>
      <button style={Object.assign({},styles.btn("ghost"),{marginLeft:"10px",padding:"3px 8px"})} onClick={function(){setSelectedFf(null);}}>Close</button>
    </div>
  );
})()}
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

 var DEFAULT_CREDENTIALS = { username: "admin", password: "battleshield@2026" };

function getCredentials() {
  var stored = localStorage.getItem("bs_credentials");
  if (stored) { try { return JSON.parse(stored); } catch(e) { return DEFAULT_CREDENTIALS; } }
  return DEFAULT_CREDENTIALS;
}
function saveCredentials(creds) {
  localStorage.setItem("bs_credentials", JSON.stringify(creds));
}

function LoginScreen(props) {
  var onLogin = props.onLogin;
  var [step, setStep] = useState("creds"); // creds | otp | reset
  var [username, setUsername] = useState("");
  var [password, setPassword] = useState("");
  var [otp, setOtp] = useState("");
  var [newPassword, setNewPassword] = useState("");
  var [confirmPassword, setConfirmPassword] = useState("");
  var [error, setError] = useState("");
  var [info, setInfo] = useState("");
  var [loading, setLoading] = useState(false);

  function callApi(path, body) {
    return fetch(API + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(function(r){ return r.json(); });
  }

  function requestOtp(purpose, nextStep) {
    setLoading(true); setError(""); setInfo("");
    callApi("/api/send-otp", { purpose: purpose })
      .then(function(d){
        setLoading(false);
        if (d.ok) { setOtp(""); setStep(nextStep); setInfo("OTP sent to your registered phone."); }
        else setError(d.error || "Could not send OTP.");
      })
      .catch(function(){
        setLoading(false);
        setError("Backend not reachable — run: python app.py");
      });
  }

  // 1) username + password సరిచూసి, OTP పంపడం
  function handleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    var creds = getCredentials();
    if (username === creds.username && password === creds.password) {
      requestOtp("login", "otp");
    } else {
      setInfo("");
      setError("Invalid username or password.");
    }
  }

  // 2) లాగిన్ OTP వెరిఫై
  function handleVerifyLogin(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (otp.length !== 6) { setError("Enter the 6-digit OTP."); return; }
    setLoading(true); setError("");
    callApi("/api/verify-otp", { purpose: "login", otp: otp })
      .then(function(d){
        setLoading(false);
        if (d.ok) onLogin();
        else setError(d.error || "Wrong OTP.");
      })
      .catch(function(){ setLoading(false); setError("Backend not reachable."); });
  }

  // 3) Forgot password: OTP పంపడం
  function handleForgot() {
    requestOtp("reset", "reset");
  }

  // 4) Forgot password: OTP + కొత్త పాస్‌వర్డ్
  function handleReset(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (otp.length !== 6) { setError("Enter the 6-digit OTP."); return; }
    if (!newPassword.trim()) { setError("New password cannot be empty."); return; }
    if (newPassword !== confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true); setError("");
    callApi("/api/verify-otp", { purpose: "reset", otp: otp })
      .then(function(d){
        setLoading(false);
        if (d.ok) {
          var creds = getCredentials();
          saveCredentials({ username: creds.username, password: newPassword.trim() });
          setNewPassword(""); setConfirmPassword(""); setOtp(""); setPassword("");
          setStep("creds");
          setInfo("Password updated. Please login with your new password.");
        } else {
          setError(d.error || "Wrong OTP.");
        }
      })
      .catch(function(){ setLoading(false); setError("Backend not reachable."); });
  }

  function backToLogin() {
    setStep("creds"); setOtp(""); setError(""); setInfo("");
  }

  var linkBtn = { background:"none", border:"none", color:C.primary, cursor:"pointer", fontSize:"12px", fontFamily:font, padding:0, fontWeight:600 };

  return (
    <div style={{minHeight:"100vh", background:C.bg, fontFamily:font, display:"flex", alignItems:"center", justifyContent:"center"}}>
      <div style={{background:C.surface, border:"1px solid "+C.border, borderRadius:"16px", padding:"36px", width:"100%", maxWidth:"380px"}}>
        <div style={{textAlign:"center", marginBottom:"24px"}}>
          <div style={{fontSize:"22px", fontWeight:800, color:C.text}}>BattleShield AI</div>
          <div style={{fontSize:"11.5px", color:C.textFaint, marginTop:"4px", letterSpacing:"0.06em"}}>
            {step==="creds" ? "TACTICAL MILITARY OPERATIONS DASHBOARD" : step==="otp" ? "TWO-STEP VERIFICATION" : "RESET PASSWORD"}
          </div>
        </div>

        {info && <div style={{color:C.healthy, fontSize:"12px", marginBottom:"12px", background:C.healthyBg, padding:"8px 10px", borderRadius:"8px"}}>{info}</div>}

        {step==="creds" && (
          <form onSubmit={handleSubmit}>
            <div style={{marginBottom:"14px"}}>
              <label style={styles.label}>Username</label>
              <input style={styles.input} value={username} onChange={function(e){ setUsername(e.target.value); }} placeholder="Enter username" autoFocus />
            </div>
            <div style={{marginBottom:"14px"}}>
              <label style={styles.label}>Password</label>
              <input style={styles.input} type="password" value={password} onChange={function(e){ setPassword(e.target.value); }} placeholder="Enter password" />
            </div>
            {error && <div style={{color:C.critical, fontSize:"12px", marginBottom:"12px"}}>{error}</div>}
            <button type="submit" disabled={loading} style={Object.assign({}, styles.btn("primary"), {width:"100%", padding:"11px"})}>
              {loading ? "Sending OTP..." : "Login"}
            </button>
            <div style={{textAlign:"center", marginTop:"14px"}}>
              <button type="button" style={linkBtn} onClick={handleForgot}>Forgot password?</button>
            </div>
          </form>
        )}

        {step==="otp" && (
          <form onSubmit={handleVerifyLogin}>
            <div style={{marginBottom:"14px"}}>
              <label style={styles.label}>Enter 6-digit OTP</label>
              <input style={Object.assign({}, styles.input, {letterSpacing:"6px", textAlign:"center", fontSize:"18px", fontFamily:mono})}
                value={otp} maxLength={6} inputMode="numeric" autoFocus placeholder="••••••"
                onChange={function(e){ setOtp(e.target.value.replace(/\D/g, "")); }} />
            </div>
            {error && <div style={{color:C.critical, fontSize:"12px", marginBottom:"12px"}}>{error}</div>}
            <button type="submit" disabled={loading} style={Object.assign({}, styles.btn("primary"), {width:"100%", padding:"11px"})}>
              {loading ? "Verifying..." : "Verify & Login"}
            </button>
            <div style={{display:"flex", justifyContent:"space-between", marginTop:"14px"}}>
              <button type="button" style={linkBtn} onClick={function(){ requestOtp("login", "otp"); }}>Resend OTP</button>
              <button type="button" style={linkBtn} onClick={backToLogin}>Back</button>
            </div>
          </form>
        )}

        {step==="reset" && (
          <form onSubmit={handleReset}>
            <div style={{marginBottom:"12px"}}>
              <label style={styles.label}>Enter 6-digit OTP</label>
              <input style={Object.assign({}, styles.input, {letterSpacing:"6px", textAlign:"center", fontSize:"18px", fontFamily:mono})}
                value={otp} maxLength={6} inputMode="numeric" autoFocus placeholder="••••••"
                onChange={function(e){ setOtp(e.target.value.replace(/\D/g, "")); }} />
            </div>
            <div style={{marginBottom:"12px"}}>
              <label style={styles.label}>New Password</label>
              <input style={styles.input} type="password" value={newPassword} onChange={function(e){ setNewPassword(e.target.value); }} placeholder="Enter new password" />
            </div>
            <div style={{marginBottom:"14px"}}>
              <label style={styles.label}>Confirm New Password</label>
              <input style={styles.input} type="password" value={confirmPassword} onChange={function(e){ setConfirmPassword(e.target.value); }} placeholder="Re-enter new password" />
            </div>
            {error && <div style={{color:C.critical, fontSize:"12px", marginBottom:"12px"}}>{error}</div>}
            <button type="submit" disabled={loading} style={Object.assign({}, styles.btn("primary"), {width:"100%", padding:"11px"})}>
              {loading ? "Updating..." : "Reset Password"}
            </button>
            <div style={{display:"flex", justifyContent:"space-between", marginTop:"14px"}}>
              <button type="button" style={linkBtn} onClick={function(){ requestOtp("reset", "reset"); }}>Resend OTP</button>
              <button type="button" style={linkBtn} onClick={backToLogin}>Back to login</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function ChangePasswordModal(props) {
  var onClose = props.onClose;
  var [currentPassword, setCurrentPassword] = useState("");
  var [newUsername, setNewUsername] = useState("");
  var [newPassword, setNewPassword] = useState("");
  var [confirmPassword, setConfirmPassword] = useState("");
  var [error, setError] = useState("");
  var [success, setSuccess] = useState(false);

  function handleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    var creds = getCredentials();
    if (currentPassword !== creds.password) { setError("Current password is incorrect."); return; }
    if (!newUsername.trim() || !newPassword.trim()) { setError("Username and new password cannot be empty."); return; }
    if (newPassword !== confirmPassword) { setError("New passwords do not match."); return; }
    saveCredentials({ username: newUsername.trim(), password: newPassword.trim() });
    setError(""); setSuccess(true);
    setTimeout(function(){ onClose(); }, 1500);
  }

  return (
    <div style={{position:"fixed", top:0, left:0, right:0, bottom:0, background:"rgba(15,23,42,0.5)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:"20px"}}>
      <div style={{background:C.surface, border:"1px solid "+C.border, borderRadius:"16px", padding:"28px", maxWidth:"400px", width:"100%"}}>
        <div style={{fontSize:"16px", fontWeight:800, color:C.text, marginBottom:"18px"}}>Change Username &amp; Password</div>
        {success ? (
          <div style={{color:C.healthy, fontSize:"13px", fontWeight:600}}>Credentials updated successfully!</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{marginBottom:"12px"}}>
              <label style={styles.label}>Current Password</label>
              <input style={styles.input} type="password" value={currentPassword} onChange={function(e){ setCurrentPassword(e.target.value); }} placeholder="Enter current password" autoFocus />
            </div>
            <div style={{marginBottom:"12px"}}>
              <label style={styles.label}>New Username</label>
              <input style={styles.input} value={newUsername} onChange={function(e){ setNewUsername(e.target.value); }} placeholder="Enter new username" />
            </div>
            <div style={{marginBottom:"12px"}}>
              <label style={styles.label}>New Password</label>
              <input style={styles.input} type="password" value={newPassword} onChange={function(e){ setNewPassword(e.target.value); }} placeholder="Enter new password" />
            </div>
            <div style={{marginBottom:"14px"}}>
              <label style={styles.label}>Confirm New Password</label>
              <input style={styles.input} type="password" value={confirmPassword} onChange={function(e){ setConfirmPassword(e.target.value); }} placeholder="Re-enter new password" />
            </div>
            {error && <div style={{color:C.critical, fontSize:"12px", marginBottom:"12px"}}>{error}</div>}
            <div style={{display:"flex", gap:"10px"}}>
              <button type="submit" style={Object.assign({}, styles.btn("primary"), {flex:1, padding:"11px"})}>Update</button>
              <button type="button" style={Object.assign({}, styles.btn("ghost"), {flex:1, padding:"11px"})} onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

 export default function App() {
  var [isAuthenticated, setIsAuthenticated] = useState(function(){
    return localStorage.getItem("bs_auth") === "true";
  });
  var [showChangePassword, setShowChangePassword] = useState(false);
  var [tab, setTab] = useState("health");
  var [sharedZone, setSharedZone] = useState(null);
  var [soldiers, setSoldiers] = useState(function(){ return generateSoldiers(); });
  var [time, setTime] = useState(new Date());


  useEffect(function(){
    var iv = setInterval(function(){ setTime(new Date()); }, 1000);
    return function(){ clearInterval(iv); };
  }, []);

var deployedSoldiers = soldiers.filter(function(s){ return s.deployed; });
  var criticalDeployed = deployedSoldiers.filter(function(s){ return overallHealth(s)==="CRITICAL"; }).length;

  function handleLogin() {
    localStorage.setItem("bs_auth", "true");
    setIsAuthenticated(true);
  }
  function handleLogout() {
    localStorage.removeItem("bs_auth");
    setIsAuthenticated(false);
  }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (    <div style={styles.app}>
<style>{"* { box-sizing:border-box; } body { margin:0; } ::-webkit-scrollbar { width:6px; } ::-webkit-scrollbar-thumb { background:"+C.borderStrong+"; border-radius:3px; } button:hover { filter:brightness(0.96); } button:disabled { opacity:0.6; cursor:not-allowed; }"}</style>
<div style={{backgroundImage:"url("+armyLogo+")", backgroundRepeat:"no-repeat", backgroundPosition:"center center", backgroundSize:"380px", filter:"grayscale(60%)", opacity:0.10, position:"fixed", top:0, left:0, right:0, bottom:0, pointerEvents:"none", zIndex:0}}></div>
<div style={{background:"linear-gradient(135deg, #1A2F1E 0%, #24401F 60%, #1A2F1E 100%)", borderBottom:"3px solid #D4AF37", padding:"16px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, flexWrap:"wrap", gap:"12px"}}>
        <div style={{display:"flex", alignItems:"center", gap:"14px"}}>
<img src={armyLogo} alt="Indian Army" style={{width:"48px", height:"48px", objectFit:"contain", flexShrink:0, filter:"drop-shadow(0 0 4px rgba(212,175,55,0.5))"}} />
          <div>
            <div style={{fontSize:"21px", fontWeight:800, color:"#F3E5AB", letterSpacing:"0.02em"}}>BattleShield AI</div>
            <div style={{fontSize:"11px", color:"#C9D6BE", letterSpacing:"0.1em", marginTop:"1px", fontWeight:600}}>TACTICAL MILITARY OPERATIONS COMMAND</div>
          </div>
        </div>
        <div style={styles.headerStatus}>
          {deployedSoldiers.length > 0
            ? <span style={styles.pill("#3D5A34", "#F3E5AB")}><span style={styles.statusDot("#D4AF37")} />{deployedSoldiers.length} Warriors Deployed</span>
            : <span style={styles.pill("#2E4429", "#C9D6BE")}><span style={styles.statusDot("#8FA787")} />No Active Deployment</span>
          }
          {criticalDeployed > 0 && <span style={styles.pill(C.criticalBg, C.critical)}><span style={styles.statusDot(C.critical)} />{criticalDeployed} Critical</span>}
          <span style={{fontSize:"12px", color:"#C9D6BE", fontFamily:mono}}>{time.toLocaleTimeString()}</span>
<span style={{fontSize:"11.5px", color:"#9FB394"}}>100 Soldiers · 5 Regiments · 8 Zones</span>
          <button style={Object.assign({}, styles.btn("ghost"), {background:"#2E4429", color:"#F3E5AB", borderColor:"#4A6741"})} onClick={function(){ setShowChangePassword(true); }}>Change Password</button>
          <button style={Object.assign({}, styles.btn("ghost"), {background:"#2E4429", color:"#F3E5AB", borderColor:"#4A6741"})} onClick={handleLogout}>Logout</button>
          {showChangePassword && <ChangePasswordModal onClose={function(){ setShowChangePassword(false); }} />}
        </div>
      </div>
      <div style={Object.assign({}, styles.nav, {borderBottom:"1px solid #4A6741", background:"#F4F6F1"})}>
        {[{id:"health",label:"Health Monitor"},{id:"threat",label:"Threat Detection"},{id:"gesture",label:"Silent Gesture"},{id:"map",label:"Risk Zone Map"},{id:"ff",label:"Friendly Fire"}].map(function(n){ return <button key={n.id} style={styles.navBtn(tab===n.id)} onClick={function(){setTab(n.id);}}>{n.label}</button>; })}
      </div>
      <div style={styles.content}>
        {tab==="health" && <HealthModule soldiers={soldiers} setSoldiers={setSoldiers} sharedZone={sharedZone} setSharedZone={setSharedZone} />}
        {tab==="threat" && <ThreatModule deployedSoldiers={deployedSoldiers} sharedZone={sharedZone} soldiers={soldiers} />}
        {tab==="gesture" && <GestureModule deployedSoldiers={deployedSoldiers} />}
       {tab==="map" && <MapModule deployedSoldiers={deployedSoldiers} soldiers={soldiers} sharedZone={sharedZone} setSharedZone={setSharedZone} />}
        {tab==="ff" && <FriendlyFireModule deployedSoldiers={deployedSoldiers} />}

      </div>
    </div>

  );
}
