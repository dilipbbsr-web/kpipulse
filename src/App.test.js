import { useState, useEffect, useContext, createContext, useCallback } from "react";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// ══════════════════════════════════════════════════════════
//  DESIGN TOKENS  — "Precision Industrial" aesthetic
// ══════════════════════════════════════════════════════════
const C = {
  bg0:"#e0f2fe", bg1:"#f0f9ff", bg2:"#ffffff", bg3:"#bae6fd",
  bdr:"#7dd3fc", bdr2:"#38bdf8",
  cyan:"#0284c7", cyanD:"#0369a1",
  amber:"#d97706", green:"#059669", red:"#dc2626", purple:"#7c3aed",
  blue:"#2563eb", pink:"#db2777",
  txt:"#0c1a2e", mute:"#1e4976", dim:"#5b8db8",
};
const GLOW  = (c,s=14) => `0 0 ${s}px ${c}55`;
const CARD  = { background:"#ffffff", border:`1px solid #bae6fd`, borderRadius:12, boxShadow:"0 2px 10px #7dd3fc33" };
const FONT  = `'DM Mono','Fira Mono','Courier New',monospace`;
const SANS  = `'Outfit','Segoe UI',system-ui,sans-serif`;

// ══════════════════════════════════════════════════════════
//  MOCK DATA
// ══════════════════════════════════════════════════════════
const USERS = [
  {id:1,name:"Arjun Mehta",   email:"arjun@corp.in",  role:"agent",   team:"Alpha",dept:"Inbound",  mgr:4, score:88,rank:3 },
  {id:2,name:"Priya Sharma",  email:"priya@corp.in",  role:"agent",   team:"Alpha",dept:"Chat",     mgr:4, score:93,rank:1 },
  {id:3,name:"Ravi Kumar",    email:"ravi@corp.in",   role:"agent",   team:"Alpha",dept:"Inbound",  mgr:4, score:79,rank:8 },
  {id:7,name:"Meera Nair",    email:"meera@corp.in",  role:"agent",   team:"Alpha",dept:"Inbound",  mgr:4, score:91,rank:2 },
  {id:8,name:"Sanjay Patel",  email:"sanjay@corp.in", role:"agent",   team:"Alpha",dept:"Voice",    mgr:4, score:83,rank:5 },
  {id:4,name:"Karthik Raj",   email:"karthik@corp.in",role:"manager", team:"Alpha",dept:"Ops",      mgr:6, score:null,rank:null},
  {id:5,name:"Divya Krishnan",email:"divya@corp.in",  role:"manager", team:"Beta", dept:"Ops",      mgr:6, score:null,rank:null},
  {id:6,name:"Suresh Babu",   email:"suresh@corp.in", role:"admin",   team:"HQ",   dept:"Admin",    mgr:null,score:null,rank:null},
];
const KPIS = [
  {id:1,name:"AHT",       unit:"min",target:6.0, weight:20,desc:"Average Handle Time",     formula:"(Talk+Hold+ACW)/Calls"},
  {id:2,name:"CSAT",      unit:"%",  target:88,  weight:25,desc:"Customer Satisfaction",   formula:"(Satisfied/Total)×100"},
  {id:3,name:"FCR",       unit:"%",  target:80,  weight:20,desc:"First Call Resolution",   formula:"(Resolved/Total)×100"},
  {id:4,name:"QA Score",  unit:"%",  target:90,  weight:20,desc:"Quality Audit Score",     formula:"Audit Average"},
  {id:5,name:"Adherence", unit:"%",  target:92,  weight:15,desc:"Schedule Adherence",      formula:"OnSchedule/Scheduled×100"},
];
const AGENT_SCORES = {
  1:[{k:"AHT",v:5.8,t:6.0,s:"good"},{k:"CSAT",v:84,t:88,s:"warn"},{k:"FCR",v:81,t:80,s:"good"},{k:"QA Score",v:89,t:90,s:"warn"},{k:"Adherence",v:94,t:92,s:"good"}],
  2:[{k:"AHT",v:5.1,t:6.0,s:"good"},{k:"CSAT",v:94,t:88,s:"good"},{k:"FCR",v:87,t:80,s:"good"},{k:"QA Score",v:96,t:90,s:"good"},{k:"Adherence",v:98,t:92,s:"good"}],
  3:[{k:"AHT",v:7.2,t:6.0,s:"bad"}, {k:"CSAT",v:76,t:88,s:"bad"}, {k:"FCR",v:71,t:80,s:"bad"}, {k:"QA Score",v:82,t:90,s:"warn"},{k:"Adherence",v:88,t:92,s:"warn"}],
  7:[{k:"AHT",v:5.9,t:6.0,s:"good"},{k:"CSAT",v:90,t:88,s:"good"},{k:"FCR",v:85,t:80,s:"good"},{k:"QA Score",v:92,t:90,s:"good"},{k:"Adherence",v:96,t:92,s:"good"}],
  8:[{k:"AHT",v:6.3,t:6.0,s:"warn"},{k:"CSAT",v:81,t:88,s:"bad"}, {k:"FCR",v:76,t:80,s:"warn"},{k:"QA Score",v:85,t:90,s:"warn"},{k:"Adherence",v:90,t:92,s:"warn"}],
};
const TREND = [
  {day:"Mar 01",aht:6.2,csat:82,fcr:78,qa:87,adh:91},{day:"Mar 03",aht:6.0,csat:83,fcr:79,qa:88,adh:92},
  {day:"Mar 05",aht:5.9,csat:85,fcr:80,qa:89,adh:93},{day:"Mar 07",aht:5.8,csat:84,fcr:81,qa:89,adh:94},
  {day:"Mar 09",aht:5.7,csat:86,fcr:82,qa:90,adh:94},{day:"Mar 11",aht:5.8,csat:84,fcr:81,qa:89,adh:94},
  {day:"Mar 13",aht:5.6,csat:87,fcr:83,qa:91,adh:95},
];
const TEAM_AGENTS = [
  {id:1,name:"Arjun Mehta",  aht:5.8,csat:84,fcr:81,qa:89,adh:94,calls:87, score:88,trend:"up",  st:"active"},
  {id:2,name:"Priya Sharma", aht:5.1,csat:94,fcr:87,qa:96,adh:98,calls:102,score:93,trend:"up",  st:"active"},
  {id:3,name:"Ravi Kumar",   aht:7.2,csat:76,fcr:71,qa:82,adh:88,calls:64, score:79,trend:"down",st:"alert"},
  {id:7,name:"Meera Nair",   aht:5.9,csat:90,fcr:85,qa:92,adh:96,calls:94, score:91,trend:"up",  st:"active"},
  {id:8,name:"Sanjay Patel", aht:6.3,csat:81,fcr:76,qa:85,adh:90,calls:78, score:83,trend:"flat",st:"active"},
  {id:9,name:"Lakshmi Rao",  aht:6.8,csat:78,fcr:73,qa:80,adh:87,calls:71, score:80,trend:"down",st:"warn"},
];
const HOURLY = [
  {h:"08",calls:42,aht:5.9,ab:2},{h:"09",calls:68,aht:6.1,ab:4},{h:"10",calls:94,aht:6.3,ab:6},
  {h:"11",calls:102,aht:6.0,ab:5},{h:"12",calls:88,aht:5.8,ab:3},{h:"13",calls:76,aht:5.7,ab:2},
  {h:"14",calls:98,aht:6.2,ab:5},{h:"15",calls:112,aht:6.4,ab:7},{h:"16",calls:95,aht:6.1,ab:4},
];
const RADAR_D = [
  {kpi:"AHT",score:97},{kpi:"CSAT",score:95},{kpi:"FCR",score:101},{kpi:"QA",score:99},{kpi:"Adh.",score:102},
];
const COACHING = [
  {agent:"Ravi Kumar",  issue:"AHT 20% above target",   priority:"high",  action:"1-on-1 coaching"},
  {agent:"Ravi Kumar",  issue:"CSAT dropped 12pts MoM",  priority:"high",  action:"Empathy training"},
  {agent:"Lakshmi Rao", issue:"FCR below 75%",           priority:"medium",action:"Script review"},
  {agent:"Sanjay Patel",issue:"QA score declining",      priority:"medium",action:"Audit calibration"},
];
const SLA_ALERTS = [
  {type:"Queue Delay",   value:"4.2 min",threshold:"3 min",sev:"high",  time:"10:32 AM"},
  {type:"Abandon Rate",  value:"6.8%",   threshold:"5%",   sev:"high",  time:"10:28 AM"},
  {type:"AHT Spike",     value:"7.8 min",threshold:"7 min",sev:"medium",time:"09:55 AM"},
];
const LEADERBOARD = [
  {rank:1,name:"Priya Sharma",  score:93,dept:"Chat",   ch:"+2"},
  {rank:2,name:"Meera Nair",    score:91,dept:"Inbound",ch:"+1"},
  {rank:3,name:"Arjun Mehta",   score:88,dept:"Inbound",ch:"0"},
  {rank:4,name:"Sanjay Patel",  score:83,dept:"Inbound",ch:"-1"},
  {rank:5,name:"Lakshmi Rao",   score:80,dept:"Inbound",ch:"-1"},
];
const ACTIVITY = {callsHandled:87,talkTime:"4h 12m",ticketsClosed:34,queueTime:"28m",avgWait:"1.4 min",breaks:2};
const TEAM_SUM = {productivity:87,avgAHT:6.2,avgCSAT:84,qa:87,sla:91,totalCalls:1842,active:24};
const PIE_DATA = [{name:"On Target",value:3,color:C.green},{name:"Near Target",value:1,color:C.amber},{name:"Below Target",value:1,color:C.red}];

// ══════════════════════════════════════════════════════════
//  AUTH CONTEXT
// ══════════════════════════════════════════════════════════
const AuthCtx = createContext(null);
function AuthProvider({children}) {
  const [user,setUser] = useState(null);
  const login  = email => { const u=USERS.find(x=>x.email===email); if(u){setUser(u);return true;} return false; };
  const logout = () => setUser(null);
  return <AuthCtx.Provider value={{user,login,logout}}>{children}</AuthCtx.Provider>;
}
const useAuth = () => useContext(AuthCtx);

// ══════════════════════════════════════════════════════════
//  SHARED ATOMS
// ══════════════════════════════════════════════════════════
function Badge({c=C.cyan,children,sm,dot}) {
  return (
    <span style={{display:"inline-flex",alignItems:"center",gap:4,padding:sm?"2px 8px":"3px 11px",borderRadius:99,
      fontSize:sm?10:12,fontWeight:700,background:`${c}18`,color:c,border:`1px solid ${c}30`,whiteSpace:"nowrap"}}>
      {dot&&<span style={{width:5,height:5,borderRadius:"50%",background:c,display:"inline-block"}}/>}{children}
    </span>
  );
}

function KpiBar({label,value,target,unit,status}) {
  const pct = unit==="min" ? Math.max(0,Math.min(100,(target/value)*100)) : Math.min(100,(value/target)*100);
  const c   = status==="good"?C.green:status==="warn"?C.amber:C.red;
  return (
    <div style={{marginBottom:14}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:5,alignItems:"center"}}>
        <span style={{fontSize:13,fontWeight:600,color:C.txt,fontFamily:FONT}}>{label}</span>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <span style={{fontSize:14,fontWeight:800,color:c,fontFamily:FONT}}>{value}{unit}</span>
          <span style={{fontSize:11,color:C.dim}}>tgt {target}</span>
          <Badge c={c} sm dot>{status==="good"?"OK":status==="warn"?"NEAR":"LOW"}</Badge>
        </div>
      </div>
      <div style={{height:5,background:C.bg0,borderRadius:3,overflow:"hidden",border:`1px solid ${C.bdr}`}}>
        <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${c}55,${c})`,borderRadius:3,transition:"width .7s ease"}}/>
      </div>
    </div>
  );
}

function StatTile({label,value,sub,c=C.cyan,icon}) {
  return (
    <div style={{...CARD,padding:"16px 18px",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:0,left:0,width:3,height:"100%",background:`linear-gradient(180deg,${c},transparent)`}}/>
      <div style={{fontSize:11,color:C.mute,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px",marginBottom:8,fontFamily:SANS}}>{label}</div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
        <div style={{fontSize:26,fontWeight:900,color:c,fontFamily:FONT,lineHeight:1}}>{value}</div>
        {icon&&<div style={{fontSize:20,opacity:0.5}}>{icon}</div>}
      </div>
      {sub&&<div style={{fontSize:12,color:C.mute,marginTop:5,fontFamily:SANS}}>{sub}</div>}
    </div>
  );
}

function SectionHeader({title,sub,action}) {
  return (
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
      <div>
        <div style={{fontSize:15,fontWeight:800,color:C.txt,fontFamily:SANS,letterSpacing:"-0.3px"}}>{title}</div>
        {sub&&<div style={{fontSize:12,color:C.mute,marginTop:2,fontFamily:SANS}}>{sub}</div>}
      </div>
      {action}
    </div>
  );
}

const TTP = { contentStyle:{background:"#f0f9ff",border:`1px solid #7dd3fc`,borderRadius:8,fontFamily:FONT,fontSize:12,color:"#0c1a2e"},
               labelStyle:{color:"#1e4976"}, itemStyle:{color:"#0c1a2e"} };

// ══════════════════════════════════════════════════════════
//  SIDEBAR + LAYOUT
// ══════════════════════════════════════════════════════════
const NAV_AGENT   = [{id:"overview",label:"Overview",icon:"◈"},{id:"kpis",label:"My KPIs",icon:"◎"},{id:"trends",label:"Trends",icon:"◢"},{id:"leaderboard",label:"Leaderboard",icon:"◆"}];
const NAV_MANAGER = [{id:"overview",label:"Dashboard",icon:"◈"},{id:"team",label:"Team KPIs",icon:"◎"},{id:"sla",label:"SLA Monitor",icon:"◉"},{id:"coaching",label:"Coaching",icon:"◆"}];
const NAV_ADMIN   = [{id:"overview",label:"Overview",icon:"◈"},{id:"users",label:"Users",icon:"◎"},{id:"kpiconfig",label:"KPI Config",icon:"◉"},{id:"alerts",label:"Alert Rules",icon:"◆"}];

function Sidebar({activePage,setPage}) {
  const {user,logout} = useAuth();
  const nav = user?.role==="agent" ? NAV_AGENT : user?.role==="manager" ? NAV_MANAGER : NAV_ADMIN;
  const roleColor = user?.role==="agent"?C.cyan:user?.role==="manager"?C.amber:C.purple;
  return (
    <div style={{width:220,minHeight:"100vh",background:"#f0f9ff",borderRight:`1px solid #bae6fd`,
      display:"flex",flexDirection:"column",padding:"0",position:"fixed",top:0,left:0,zIndex:100,fontFamily:SANS}}>
      {/* Brand */}
      <div style={{padding:"20px 18px 16px",borderBottom:`1px solid ${C.bdr}`}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${C.cyan},${C.cyanD})`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:900,color:"#000",boxShadow:GLOW(C.cyan)}}>K</div>
          <div>
            <div style={{fontSize:15,fontWeight:900,color:C.txt,letterSpacing:"-0.5px"}}>KPI<span style={{color:C.cyan}}>Pulse</span></div>
            <div style={{fontSize:10,color:C.mute,textTransform:"uppercase",letterSpacing:"1px"}}>v2.4.1</div>
          </div>
        </div>
      </div>
      {/* User */}
      <div style={{padding:"14px 18px",borderBottom:`1px solid #bae6fd`,background:"#e0f2fe"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,borderRadius:8,background:`${roleColor}22`,border:`1px solid ${roleColor}44`,
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:roleColor}}>
            {user?.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
          </div>
          <div style={{minWidth:0}}>
            <div style={{fontSize:13,fontWeight:700,color:C.txt,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user?.name}</div>
            <Badge c={roleColor} sm dot>{user?.role?.toUpperCase()}</Badge>
          </div>
        </div>
      </div>
      {/* Nav */}
      <div style={{flex:1,padding:"12px 10px"}}>
        {nav.map(n=>{
          const active = activePage===n.id;
          return (
            <button key={n.id} onClick={()=>setPage(n.id)}
              style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 10px",borderRadius:8,border:"none",
                background:active?`${roleColor}18`:"transparent",color:active?roleColor:C.mute,cursor:"pointer",
                fontFamily:SANS,fontSize:13,fontWeight:active?700:500,marginBottom:2,textAlign:"left",transition:"all .15s"}}>
              <span style={{fontSize:16,lineHeight:1}}>{n.icon}</span>{n.label}
              {active&&<div style={{marginLeft:"auto",width:3,height:16,borderRadius:2,background:roleColor}}/>}
            </button>
          );
        })}
      </div>
      {/* Footer */}
      <div style={{padding:"12px 10px",borderTop:`1px solid ${C.bdr}`}}>
        <button onClick={logout}
          style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 10px",borderRadius:8,border:"none",
            background:"transparent",color:C.mute,cursor:"pointer",fontFamily:SANS,fontSize:13,fontWeight:500}}>
          ⊖ Sign Out
        </button>
      </div>
    </div>
  );
}

function Topbar({title,sub}) {
  const {user} = useAuth();
  const roleColor = user?.role==="agent"?C.cyan:user?.role==="manager"?C.amber:C.purple;
  const now = new Date().toLocaleString("en-IN",{weekday:"short",month:"short",day:"2-digit",hour:"2-digit",minute:"2-digit"});
  return (
    <div style={{position:"fixed",top:0,left:220,right:0,height:58,background:"#f0f9ffee",borderBottom:`1px solid #bae6fd`,
      backdropFilter:"blur(12px)",zIndex:99,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:SANS}}>
      <div style={{width:"100%",maxWidth:1280,padding:"0 32px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div>
          <div style={{fontSize:16,fontWeight:800,color:C.txt,letterSpacing:"-0.3px"}}>{title}</div>
          {sub&&<div style={{fontSize:12,color:C.mute}}>{sub}</div>}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{fontSize:12,color:C.dim,fontFamily:FONT}}>{now}</div>
          <div style={{display:"flex",alignItems:"center",gap:6,padding:"5px 12px",borderRadius:99,background:`${C.green}12`,border:`1px solid ${C.green}30`}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:C.green,boxShadow:GLOW(C.green,8)}}/>
            <span style={{fontSize:11,color:C.green,fontWeight:700}}>LIVE</span>
          </div>
          <Badge c={roleColor}>{user?.dept}</Badge>
        </div>
      </div>
    </div>
  );
}

function Layout({children,title,sub}) {
  return (
    <div style={{minHeight:"100vh",background:"#e0f2fe",fontFamily:SANS}}>
      <div style={{position:"fixed",inset:0,backgroundImage:`linear-gradient(#7dd3fc33 1px,transparent 1px),linear-gradient(90deg,#7dd3fc33 1px,transparent 1px)`,backgroundSize:"48px 48px",pointerEvents:"none",zIndex:0}}/>
      <Topbar title={title} sub={sub}/>
      <div style={{marginLeft:220,paddingTop:58,position:"relative",zIndex:1,display:"flex",justifyContent:"center"}}>
        <div style={{width:"100%",maxWidth:1280,padding:"24px 32px"}}>{children}</div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
//  AGENT DASHBOARD
// ══════════════════════════════════════════════════════════
function AgentDashboard() {
  const {user} = useAuth();
  const [page,setPage] = useState("overview");
  const scores  = AGENT_SCORES[user.id] || AGENT_SCORES[1];
  const overall = Math.round(scores.reduce((s,k)=>{
    const pct = k.k==="AHT"?(k.t/k.v)*100:(k.v/k.t)*100;
    return s+Math.min(100,pct);
  },0)/scores.length);

  return (
    <div style={{display:"flex"}}>
      <Sidebar activePage={page} setPage={setPage}/>
      <div style={{flex:1,minWidth:0}}>
        {page==="overview"   && <AgentOverview   user={user} scores={scores} overall={overall}/>}
        {page==="kpis"       && <AgentKpis        user={user} scores={scores}/>}
        {page==="trends"     && <AgentTrends/>}
        {page==="leaderboard"&& <AgentLeaderboard user={user}/>}
      </div>
    </div>
  );
}

function AgentOverview({user,scores,overall}) {
  const c = overall>=90?C.green:overall>=80?C.amber:C.red;
  return (
    <Layout title={`Welcome back, ${user.name.split(" ")[0]}`} sub="Your performance snapshot for today">
      {/* Score Hero */}
      <div style={{...CARD,padding:"24px 28px",marginBottom:20,background:`linear-gradient(135deg,${C.bg2},${C.bg3})`,
        display:"flex",gap:24,alignItems:"center"}}>
        <div style={{width:96,height:96,borderRadius:"50%",background:`conic-gradient(${c} ${overall*3.6}deg,${C.bg0} 0deg)`,
          display:"flex",alignItems:"center",justifyContent:"center",position:"relative",boxShadow:GLOW(c,24)}}>
          <div style={{width:74,height:74,borderRadius:"50%",background:C.bg2,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
            <div style={{fontSize:24,fontWeight:900,color:c,lineHeight:1,fontFamily:FONT}}>{overall}</div>
            <div style={{fontSize:9,color:C.mute}}>SCORE</div>
          </div>
        </div>
        <div style={{flex:1}}>
          <div style={{fontSize:20,fontWeight:900,color:C.txt,marginBottom:6}}>Overall Performance Score</div>
          <div style={{fontSize:14,color:C.mute,marginBottom:12}}>Team Alpha · {user.dept} · Q2 2026</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <Badge c={c}>{overall>=90?"TOP PERFORMER":overall>=80?"GOOD STANDING":"NEEDS IMPROVEMENT"}</Badge>
            {user.rank&&<Badge c={C.mute}>RANK #{user.rank} / 15</Badge>}
            <Badge c={C.cyan} dot>ACTIVE</Badge>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,minWidth:220}}>
          {[{l:"Calls Today",v:ACTIVITY.callsHandled,c:C.cyan},{l:"Talk Time",v:ACTIVITY.talkTime,c:C.green},
            {l:"Tickets Closed",v:ACTIVITY.ticketsClosed,c:C.amber},{l:"Avg Wait",v:ACTIVITY.avgWait,c:C.purple}].map((s,i)=>(
            <div key={i} style={{background:C.bg0,borderRadius:8,padding:"10px 12px",border:`1px solid ${C.bdr}`}}>
              <div style={{fontSize:11,color:C.mute,fontFamily:SANS,marginBottom:3}}>{s.l}</div>
              <div style={{fontSize:16,fontWeight:800,color:s.c,fontFamily:FONT}}>{s.v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Summary */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,marginBottom:20}}>
        {scores.map(k=>{
          const c = k.s==="good"?C.green:k.s==="warn"?C.amber:C.red;
          return (
            <div key={k.k} style={{...CARD,padding:"14px 16px",borderTop:`2px solid ${c}`}}>
              <div style={{fontSize:11,color:C.mute,marginBottom:8,fontFamily:SANS,fontWeight:600,textTransform:"uppercase",letterSpacing:"1px"}}>{k.k}</div>
              <div style={{fontSize:22,fontWeight:900,color:c,fontFamily:FONT,lineHeight:1}}>{k.v}{k.k==="AHT"?"m":"%"}</div>
              <div style={{fontSize:11,color:C.dim,marginTop:4}}>target {k.t}{k.k==="AHT"?"m":"%"}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
        <div style={CARD}>
          <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="CSAT & FCR — 2-Week Trend" sub="Daily performance trajectory"/>
          </div>
          <div style={{padding:"16px 18px"}}>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={TREND}>
                <defs>
                  <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.cyan} stopOpacity={0.15}/>
                    <stop offset="95%" stopColor={C.cyan} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.green} stopOpacity={0.15}/>
                    <stop offset="95%" stopColor={C.green} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.bdr} strokeOpacity={0.5}/>
                <XAxis dataKey="day" tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                <YAxis tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}} domain={[70,100]}/>
                <Tooltip {...TTP}/>
                <Area type="monotone" dataKey="csat" stroke={C.cyan}  fill="url(#gc)" strokeWidth={2} name="CSAT %"/>
                <Area type="monotone" dataKey="fcr"  stroke={C.green} fill="url(#gg)" strokeWidth={2} name="FCR %"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={CARD}>
          <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="Performance Radar" sub="vs. target benchmark"/>
          </div>
          <div style={{padding:"16px 18px"}}>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={RADAR_D}>
                <PolarGrid stroke={C.bdr}/>
                <PolarAngleAxis dataKey="kpi" tick={{fill:C.mute,fontSize:11,fontFamily:FONT}}/>
                <PolarRadiusAxis angle={30} domain={[0,110]} tick={false} axisLine={false}/>
                <Radar name="Score" dataKey="score" stroke={C.cyan} fill={C.cyan} fillOpacity={0.12} strokeWidth={2}/>
                <Tooltip {...TTP}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AHT Trend */}
      <div style={CARD}>
        <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.bdr}`}}>
          <SectionHeader title="AHT Trend" sub="Average Handle Time — lower is better"/>
        </div>
        <div style={{padding:"16px 18px"}}>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bdr} strokeOpacity={0.5}/>
              <XAxis dataKey="day" tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
              <YAxis tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}} domain={[4,8]}/>
              <Tooltip {...TTP}/>
              <Line type="monotone" dataKey="aht" stroke={C.amber} strokeWidth={2} dot={{fill:C.amber,r:3}} name="AHT (min)"/>
              <Line type="monotone" dataKey={()=>6} stroke={C.dim} strokeWidth={1} strokeDasharray="4 4" dot={false} name="Target (6 min)"/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Layout>
  );
}

function AgentKpis({user,scores}) {
  return (
    <Layout title="My KPI Scorecard" sub="Detailed breakdown of all performance metrics">
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={CARD}>
          <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="KPI Performance Bars" sub="Score vs. target for each metric"/>
          </div>
          <div style={{padding:"18px"}}>
            {scores.map(k=>(
              <KpiBar key={k.k} label={k.k} value={k.v} target={k.t} unit={k.k==="AHT"?"m":"%"} status={k.s}/>
            ))}
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {scores.map(k=>{
            const c   = k.s==="good"?C.green:k.s==="warn"?C.amber:C.red;
            const pct = k.k==="AHT"?Math.min(100,(k.t/k.v)*100):Math.min(100,(k.v/k.t)*100);
            const tips = {
              AHT:"Focus on concise greetings and using macros to reduce after-call work.",
              CSAT:"Improve active listening and first response quality.",
              FCR:"Verify resolution before closing — ask 'Is there anything else I can help you with?'",
              "QA Score":"Follow scripted opening/closing and compliance checklist.",
              Adherence:"Log in on time and minimize unscheduled breaks.",
            };
            return (
              <div key={k.k} style={{...CARD,padding:"16px 18px",borderLeft:`3px solid ${c}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:700,color:C.txt,fontFamily:SANS}}>{k.k}</div>
                    <div style={{fontSize:11,color:C.mute}}>{KPIS.find(x=>x.name===k.k)?.desc}</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:22,fontWeight:900,color:c,fontFamily:FONT}}>{k.v}{k.k==="AHT"?"m":"%"}</div>
                    <Badge c={c} sm>{pct.toFixed(0)}% of target</Badge>
                  </div>
                </div>
                <div style={{fontSize:12,color:C.mute,fontStyle:"italic",padding:"8px 10px",background:C.bg1,borderRadius:6}}>{tips[k.k]}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}

function AgentTrends() {
  return (
    <Layout title="Performance Trends" sub="Historical trajectory over the past 2 weeks">
      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          {[
            {key:"csat",label:"CSAT Score",c:C.cyan,   unit:"%", min:70},
            {key:"fcr", label:"FCR Rate",  c:C.green,  unit:"%", min:65},
            {key:"qa",  label:"QA Score",  c:C.purple, unit:"%", min:75},
            {key:"adh", label:"Adherence", c:C.amber,  unit:"%", min:80},
          ].map(({key,label,c,unit,min})=>(
            <div key={key} style={CARD}>
              <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{fontSize:13,fontWeight:700,color:C.txt,fontFamily:SANS}}>{label}</div>
                <Badge c={c} sm>7 DAYS</Badge>
              </div>
              <div style={{padding:"14px 16px"}}>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={TREND}>
                    <defs>
                      <linearGradient id={`g_${key}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={c} stopOpacity={0.2}/>
                        <stop offset="95%" stopColor={c} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.bdr} strokeOpacity={0.4}/>
                    <XAxis dataKey="day" tick={{fill:C.mute,fontSize:9,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                    <YAxis tick={{fill:C.mute,fontSize:9,fontFamily:FONT}} axisLine={{stroke:C.bdr}} domain={[min,100]}/>
                    <Tooltip {...TTP}/>
                    <Area type="monotone" dataKey={key} stroke={c} fill={`url(#g_${key})`} strokeWidth={2} name={label}/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>

        <div style={CARD}>
          <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="AHT Trend — 2 Weeks" sub="Lower is better. Target: 6.0 min"/>
          </div>
          <div style={{padding:"14px 16px"}}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={TREND}>
                <defs>
                  <linearGradient id="gaht" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.amber} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={C.amber} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={C.bdr} strokeOpacity={0.4}/>
                <XAxis dataKey="day" tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                <YAxis tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}} domain={[4,8]}/>
                <Tooltip {...TTP}/>
                <Area type="monotone" dataKey="aht" stroke={C.amber} fill="url(#gaht)" strokeWidth={2} name="AHT (min)"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function AgentLeaderboard({user}) {
  return (
    <Layout title="Team Leaderboard" sub="Rankings for Team Alpha · March 2026">
      <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:16}}>
        <div style={CARD}>
          <div style={{padding:"14px 18px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="Overall Score Rankings" sub="Composite of all KPI weights"/>
          </div>
          <div style={{padding:18}}>
            {LEADERBOARD.map((a,i)=>{
              const isMe = a.name===user.name;
              const rc   = i===0?C.amber:i===1?"#94a3b8":i===2?"#cd7f32":C.mute;
              return (
                <div key={a.rank} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 14px",borderRadius:10,
                  marginBottom:8,background:isMe?`${C.cyan}0c`:C.bg1,border:`1px solid ${isMe?C.cyan:C.bdr}`,
                  boxShadow:isMe?`0 0 12px ${C.cyan}18`:"none"}}>
                  <div style={{width:32,height:32,borderRadius:"50%",background:`${rc}18`,border:`1px solid ${rc}44`,
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,color:rc,fontFamily:FONT}}>
                    {a.rank}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:700,color:isMe?C.cyan:C.txt}}>{a.name}{isMe?" (You)":""}</div>
                    <div style={{fontSize:12,color:C.mute}}>{a.dept}</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:20,fontWeight:900,color:rc,fontFamily:FONT}}>{a.score}</div>
                    <div style={{fontSize:11,color:a.ch.startsWith("+")?C.green:a.ch==="-1"?C.red:C.dim,fontWeight:700}}>{a.ch==="0"?"–":a.ch}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{...CARD,padding:"16px 18px"}}>
            <SectionHeader title="Score Distribution"/>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                  {PIE_DATA.map((e,i)=><Cell key={i} fill={e.color} stroke={e.color}/>)}
                </Pie>
                <Tooltip contentStyle={{background:C.bg1,border:`1px solid ${C.bdr}`,borderRadius:8,fontSize:12}}/>
              </PieChart>
            </ResponsiveContainer>
            <div style={{display:"flex",flexDirection:"column",gap:6,marginTop:4}}>
              {PIE_DATA.map((d,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{width:8,height:8,borderRadius:2,background:d.color}}/>
                    <span style={{fontSize:12,color:C.mute}}>{d.name}</span>
                  </div>
                  <span style={{fontSize:13,fontWeight:700,color:d.color,fontFamily:FONT}}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{...CARD,padding:"16px 18px"}}>
            <SectionHeader title="Your Stats"/>
            {[{l:"Score",v:`${user.score}`,c:C.cyan},{l:"Rank",v:`#${user.rank} / 15`,c:C.amber},
              {l:"Top KPI",v:"FCR 81%",c:C.green},{l:"Improve",v:"CSAT ↑ 4pts",c:C.red}].map((s,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:i<3?`1px solid ${C.bdr}`:""  }}>
                <span style={{fontSize:13,color:C.mute}}>{s.l}</span>
                <span style={{fontSize:13,fontWeight:700,color:s.c,fontFamily:FONT}}>{s.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ══════════════════════════════════════════════════════════
//  MANAGER DASHBOARD
// ══════════════════════════════════════════════════════════
function ManagerDashboard() {
  const {user} = useAuth();
  const [page,setPage] = useState("overview");
  return (
    <div style={{display:"flex"}}>
      <Sidebar activePage={page} setPage={setPage}/>
      <div style={{flex:1,minWidth:0}}>
        {page==="overview" && <ManagerOverview user={user}/>}
        {page==="team"     && <ManagerTeam/>}
        {page==="sla"      && <ManagerSLA/>}
        {page==="coaching" && <ManagerCoaching/>}
      </div>
    </div>
  );
}

function ManagerOverview({user}) {
  return (
    <Layout title={`Team Alpha — Manager View`} sub="Real-time operations dashboard">
      {/* Alert Banner */}
      {SLA_ALERTS.filter(a=>a.sev==="high").length>0&&(
        <div style={{...CARD,padding:"12px 18px",marginBottom:16,background:`${C.red}0c`,border:`1px solid ${C.red}33`,
          display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:8,height:8,borderRadius:"50%",background:C.red,boxShadow:GLOW(C.red)}}/>
          <span style={{fontSize:13,fontWeight:700,color:C.red}}>ACTIVE ALERTS</span>
          <span style={{fontSize:13,color:C.mute}}>{SLA_ALERTS.filter(a=>a.sev==="high").length} high-severity SLA breach(es) detected</span>
          <Badge c={C.red}>IMMEDIATE ACTION</Badge>
        </div>
      )}

      {/* Team Summary Cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:12,marginBottom:20}}>
        {[
          {l:"Active Agents",v:"6/6",   c:C.green, icon:"👥"},
          {l:"Calls Today",  v:TEAM_SUM.totalCalls.toLocaleString(), c:C.cyan,  icon:"📞"},
          {l:"Active Calls", v:TEAM_SUM.active,    c:C.amber, icon:"🔔"},
          {l:"Avg CSAT",     v:`${TEAM_SUM.avgCSAT}%`,c:C.cyan},
          {l:"Avg AHT",      v:`${TEAM_SUM.avgAHT}m`, c:C.amber},
          {l:"SLA Compliance",v:`${TEAM_SUM.sla}%`,c:TEAM_SUM.sla>=95?C.green:C.amber},
        ].map((s,i)=><StatTile key={i} label={s.l} value={s.v} c={s.c} icon={s.icon}/>)}
      </div>

      {/* Charts */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
        <div style={CARD}>
          <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="Hourly Call Volume" sub="Calls + abandon rate by hour"/>
          </div>
          <div style={{padding:"14px 16px"}}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={HOURLY}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.bdr} strokeOpacity={0.5}/>
                <XAxis dataKey="h" tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                <YAxis tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                <Tooltip {...TTP}/>
                <Bar dataKey="calls" fill={C.cyan}   fillOpacity={0.8} name="Calls" radius={[3,3,0,0]}/>
                <Bar dataKey="ab"    fill={C.red}    fillOpacity={0.7} name="Abandon" radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={CARD}>
          <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="Team CSAT & FCR — 2 Weeks"/>
          </div>
          <div style={{padding:"14px 16px"}}>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.bdr} strokeOpacity={0.5}/>
                <XAxis dataKey="day" tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                <YAxis tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}} domain={[70,100]}/>
                <Tooltip {...TTP}/>
                <Line type="monotone" dataKey="csat" stroke={C.cyan}  strokeWidth={2} dot={false} name="CSAT %"/>
                <Line type="monotone" dataKey="fcr"  stroke={C.green} strokeWidth={2} dot={false} name="FCR %"/>
                <Legend iconType="circle" wrapperStyle={{fontSize:11,fontFamily:FONT,color:C.mute}}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Agent Summary Table */}
      <div style={CARD}>
        <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}>
          <SectionHeader title="Agent Quick View" sub="Today's KPI status for all team members"/>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:FONT,fontSize:12}}>
            <thead>
              <tr style={{background:C.bg1}}>
                {["Agent","Score","AHT","CSAT","FCR","QA","Adh.","Status"].map(h=>(
                  <th key={h} style={{padding:"10px 14px",textAlign:"left",color:C.mute,fontWeight:700,letterSpacing:"1px",textTransform:"uppercase",fontSize:10,borderBottom:`1px solid ${C.bdr}`}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TEAM_AGENTS.map((a,i)=>{
                const sc = a.st==="active"?C.green:a.st==="warn"?C.amber:C.red;
                return (
                  <tr key={a.id} style={{borderBottom:`1px solid ${C.bdr}22`,background:i%2===0?"transparent":C.bg1+"44"}}>
                    <td style={{padding:"10px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <div style={{width:26,height:26,borderRadius:6,background:`${sc}18`,border:`1px solid ${sc}33`,
                          display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:sc}}>
                          {a.name.split(" ").map(w=>w[0]).join("")}
                        </div>
                        <div>
                          <div style={{fontSize:13,fontWeight:600,color:C.txt}}>{a.name}</div>
                          <div style={{fontSize:10,color:C.mute}}>{a.calls} calls</div>
                        </div>
                      </div>
                    </td>
                    <td style={{padding:"10px 14px"}}><span style={{fontSize:15,fontWeight:800,color:a.score>=90?C.green:a.score>=80?C.amber:C.red}}>{a.score}</span></td>
                    {[a.aht,a.csat,a.fcr,a.qa,a.adh].map((v,j)=>{
                      const targets=[6,88,80,90,92];
                      const good = j===0?v<=targets[j]:v>=targets[j];
                      const col  = good?C.green:Math.abs(v-targets[j])<5?C.amber:C.red;
                      return <td key={j} style={{padding:"10px 14px",color:col,fontWeight:700}}>{v}{j===0?"m":"%"}</td>;
                    })}
                    <td style={{padding:"10px 14px"}}><Badge c={sc} sm dot>{a.st.toUpperCase()}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

function ManagerTeam() {
  const [sel,setSel] = useState(null);
  const agent = sel ? TEAM_AGENTS.find(a=>a.id===sel) : null;
  return (
    <Layout title="Team KPI Detail" sub="Individual breakdowns for every agent">
      <div style={{display:"grid",gridTemplateColumns:"280px 1fr",gap:16}}>
        {/* Agent List */}
        <div style={{...CARD,padding:0,overflow:"hidden"}}>
          <div style={{padding:"12px 14px",borderBottom:`1px solid ${C.bdr}`,fontSize:12,fontWeight:700,color:C.mute,textTransform:"uppercase",letterSpacing:"1px"}}>Select Agent</div>
          {TEAM_AGENTS.map(a=>{
            const sc = a.st==="active"?C.green:a.st==="warn"?C.amber:C.red;
            return (
              <div key={a.id} onClick={()=>setSel(a.id)}
                style={{padding:"12px 14px",cursor:"pointer",background:sel===a.id?`${C.cyan}0c`:"transparent",borderBottom:`1px solid ${C.bdr}33`,
                  borderLeft:`3px solid ${sel===a.id?C.cyan:"transparent"}`,transition:"all .15s"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:sel===a.id?C.cyan:C.txt}}>{a.name}</div>
                    <div style={{fontSize:11,color:C.mute,marginTop:2}}>{a.calls} calls today</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:16,fontWeight:800,color:a.score>=90?C.green:a.score>=80?C.amber:C.red,fontFamily:FONT}}>{a.score}</div>
                    <Badge c={sc} sm>{a.st.toUpperCase()}</Badge>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail */}
        {!agent ? (
          <div style={{...CARD,display:"flex",alignItems:"center",justifyContent:"center",color:C.dim,fontSize:14,fontFamily:SANS}}>
            ← Select an agent to view their KPI details
          </div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{...CARD,padding:"18px 20px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:18,fontWeight:900,color:C.txt,marginBottom:4}}>{agent.name}</div>
                <div style={{display:"flex",gap:8}}>
                  <Badge c={C.cyan}>Team Alpha</Badge>
                  <Badge c={C.mute}>{agent.calls} calls</Badge>
                  <Badge c={agent.score>=90?C.green:agent.score>=80?C.amber:C.red}>Score: {agent.score}</Badge>
                </div>
              </div>
              <div style={{width:64,height:64,borderRadius:"50%",
                background:`conic-gradient(${agent.score>=90?C.green:agent.score>=80?C.amber:C.red} ${agent.score*3.6}deg,${C.bg0} 0)`,
                display:"flex",alignItems:"center",justifyContent:"center"}}>
                <div style={{width:48,height:48,borderRadius:"50%",background:C.bg2,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <span style={{fontSize:16,fontWeight:900,fontFamily:FONT,color:agent.score>=90?C.green:agent.score>=80?C.amber:C.red}}>{agent.score}</span>
                </div>
              </div>
            </div>
            <div style={CARD}>
              <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}>
                <div style={{fontSize:13,fontWeight:700,color:C.txt}}>KPI Breakdown</div>
              </div>
              <div style={{padding:"16px 18px"}}>
                {(AGENT_SCORES[agent.id]||AGENT_SCORES[1]).map(k=>(
                  <KpiBar key={k.k} label={k.k} value={k.v} target={k.t} unit={k.k==="AHT"?"m":"%"} status={k.s}/>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

function ManagerSLA() {
  return (
    <Layout title="SLA Monitor" sub="Live queue metrics and threshold breach alerts">
      {/* Live Metrics */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:20}}>
        {[{l:"Queue Length",v:"12 calls",c:C.amber},{l:"Avg Wait Time",v:"3.8 min",c:C.red},{l:"Abandon Rate",v:"6.8%",c:C.red},{l:"SLA Met",v:"91%",c:C.amber}].map((s,i)=>(
          <StatTile key={i} label={s.l} value={s.v} c={s.c}/>
        ))}
      </div>

      {/* Alert Cards */}
      <SectionHeader title="Active SLA Alerts" sub="Threshold breaches requiring action"/>
      <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
        {SLA_ALERTS.map((a,i)=>{
          const c = a.sev==="high"?C.red:C.amber;
          return (
            <div key={i} style={{...CARD,padding:"14px 18px",borderLeft:`4px solid ${c}`,background:`${c}08`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:10,height:10,borderRadius:"50%",background:c,boxShadow:GLOW(c)}}/>
                  <div>
                    <div style={{fontSize:14,fontWeight:700,color:C.txt,marginBottom:2}}>{a.type}</div>
                    <div style={{fontSize:12,color:C.mute}}>Current: <strong style={{color:c}}>{a.value}</strong> · Threshold: {a.threshold}</div>
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:12,color:C.dim,fontFamily:FONT}}>{a.time}</span>
                  <Badge c={c}>{a.sev.toUpperCase()}</Badge>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hourly */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <div style={CARD}>
          <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}><SectionHeader title="Queue Volume by Hour"/></div>
          <div style={{padding:"14px 16px"}}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={HOURLY}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.bdr} strokeOpacity={0.4}/>
                <XAxis dataKey="h" tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                <YAxis tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                <Tooltip {...TTP}/>
                <Bar dataKey="calls" fill={C.blue} fillOpacity={0.8} radius={[3,3,0,0]} name="Calls"/>
                <Bar dataKey="ab"    fill={C.red}  fillOpacity={0.7} radius={[3,3,0,0]} name="Abandon"/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div style={CARD}>
          <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}><SectionHeader title="AHT by Hour"/></div>
          <div style={{padding:"14px 16px"}}>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={HOURLY}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.bdr} strokeOpacity={0.4}/>
                <XAxis dataKey="h" tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}}/>
                <YAxis tick={{fill:C.mute,fontSize:10,fontFamily:FONT}} axisLine={{stroke:C.bdr}} domain={[4,9]}/>
                <Tooltip {...TTP}/>
                <Line type="monotone" dataKey="aht" stroke={C.amber} strokeWidth={2.5} dot={{fill:C.amber,r:3}} name="AHT (min)"/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function ManagerCoaching() {
  return (
    <Layout title="Coaching & Feedback" sub="AI-assisted recommendations for underperforming agents">
      <div style={{display:"grid",gridTemplateColumns:"1fr 340px",gap:16}}>
        <div>
          <SectionHeader title="Coaching Action Items" sub="Based on KPI analysis and threshold breaches"/>
          {COACHING.map((c,i)=>{
            const pc = c.priority==="high"?C.red:C.amber;
            return (
              <div key={i} style={{...CARD,padding:"16px 18px",marginBottom:12,borderLeft:`3px solid ${pc}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:700,color:C.txt,marginBottom:4}}>{c.agent}</div>
                    <Badge c={pc}>{c.priority.toUpperCase()} PRIORITY</Badge>
                  </div>
                  <button style={{padding:"6px 14px",borderRadius:8,border:`1px solid ${C.cyan}44`,background:`${C.cyan}0c`,
                    color:C.cyan,cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:SANS}}>Schedule</button>
                </div>
                <div style={{fontSize:13,color:C.txt,marginBottom:8}}>Issue: <span style={{color:pc}}>{c.issue}</span></div>
                <div style={{fontSize:12,color:C.mute,padding:"8px 12px",background:C.bg1,borderRadius:6,border:`1px solid ${C.bdr}`}}>
                  Recommended Action: <strong style={{color:C.cyan}}>{c.action}</strong>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={CARD}>
            <div style={{padding:"12px 14px",borderBottom:`1px solid ${C.bdr}`}}>
              <div style={{fontSize:13,fontWeight:700,color:C.txt}}>Team Health Summary</div>
            </div>
            <div style={{padding:"14px 16px"}}>
              {[{l:"Agents on target",v:"3/6",c:C.green},{l:"Agents at risk",v:"2/6",c:C.amber},{l:"Agents critical",v:"1/6",c:C.red},{l:"Avg team score",v:"86",c:C.cyan}].map((s,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:i<3?`1px solid ${C.bdr}`:""}}>
                  <span style={{fontSize:13,color:C.mute}}>{s.l}</span>
                  <span style={{fontSize:14,fontWeight:700,color:s.c,fontFamily:FONT}}>{s.v}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={CARD}>
            <div style={{padding:"12px 14px",borderBottom:`1px solid ${C.bdr}`}}>
              <div style={{fontSize:13,fontWeight:700,color:C.txt}}>Recent Feedback</div>
            </div>
            <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:10}}>
              {[
                {a:"Priya Sharma",msg:"Outstanding CSAT score this week. Recognized in team meeting.",t:"Mar 12",c:C.green},
                {a:"Ravi Kumar",  msg:"AHT still 20% above target. Schedule 1-on-1 by Mar 15.",t:"Mar 10",c:C.amber},
              ].map((f,i)=>(
                <div key={i} style={{padding:"10px 12px",background:C.bg1,borderRadius:8,border:`1px solid ${C.bdr}`,borderLeft:`3px solid ${f.c}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <div style={{fontSize:12,fontWeight:700,color:f.c}}>{f.a}</div>
                    <div style={{fontSize:10,color:C.dim,fontFamily:FONT}}>{f.t}</div>
                  </div>
                  <div style={{fontSize:12,color:C.mute,lineHeight:1.5}}>{f.msg}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ══════════════════════════════════════════════════════════
//  ADMIN PANEL
// ══════════════════════════════════════════════════════════
function AdminPanel() {
  const {user} = useAuth();
  const [page,setPage] = useState("overview");
  return (
    <div style={{display:"flex"}}>
      <Sidebar activePage={page} setPage={setPage}/>
      <div style={{flex:1,minWidth:0}}>
        {page==="overview"  && <AdminOverview/>}
        {page==="users"     && <AdminUsers/>}
        {page==="kpiconfig" && <AdminKpis/>}
        {page==="alerts"    && <AdminAlerts/>}
      </div>
    </div>
  );
}

function AdminOverview() {
  const cards = [
    {l:"Total Employees",v:USERS.length,         c:C.cyan},
    {l:"Active Agents",  v:USERS.filter(u=>u.role==="agent").length,   c:C.green},
    {l:"Managers",       v:USERS.filter(u=>u.role==="manager").length, c:C.amber},
    {l:"KPI Definitions",v:KPIS.length,          c:C.purple},
  ];
  return (
    <Layout title="Admin Panel" sub="System configuration and management">
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:20}}>
        {cards.map((s,i)=><StatTile key={i} label={s.l} value={s.v} c={s.c}/>)}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
        <div style={CARD}>
          <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="Role Distribution"/>
          </div>
          <div style={{padding:"14px 16px"}}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={[{name:"Agent",value:5,c:C.cyan},{name:"Manager",value:2,c:C.amber},{name:"Admin",value:1,c:C.purple}]}
                  cx="50%" cy="50%" outerRadius={70} dataKey="value" paddingAngle={3}>
                  {[C.cyan,C.amber,C.purple].map((c,i)=><Cell key={i} fill={c} stroke={c}/>)}
                </Pie>
                <Tooltip contentStyle={{background:C.bg1,border:`1px solid ${C.bdr}`,borderRadius:8,fontSize:12}}/>
                <Legend iconType="circle" wrapperStyle={{fontSize:11,fontFamily:FONT,color:C.mute}}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={CARD}>
          <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}>
            <SectionHeader title="System Status"/>
          </div>
          <div style={{padding:"16px 18px",display:"flex",flexDirection:"column",gap:10}}>
            {[
              {l:"KPI Engine",      v:"Running",   c:C.green},
              {l:"Scheduler",       v:"Active — 02:00 daily",c:C.green},
              {l:"Database",        v:"PostgreSQL Connected",c:C.green},
              {l:"Last KPI Run",    v:"Today 02:00 AM",c:C.cyan},
              {l:"Auth Service",    v:"JWT Active",c:C.green},
              {l:"Redis Cache",     v:"Connected",c:C.green},
            ].map((s,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:i<5?`1px solid ${C.bdr}22`:""}}>
                <span style={{fontSize:13,color:C.mute}}>{s.l}</span>
                <div style={{display:"flex",alignItems:"center",gap:6}}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:s.c}}/>
                  <span style={{fontSize:12,fontWeight:700,color:s.c}}>{s.v}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={CARD}>
        <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.bdr}`}}>
          <SectionHeader title="Audit Log" sub="Recent system events"/>
        </div>
        <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:6}}>
          {[
            {t:"10:32",e:"SLA Alert triggered — Queue Delay exceeded 3 min",c:C.red},
            {t:"10:28",e:"SLA Alert triggered — Abandon Rate exceeded 5%",  c:C.red},
            {t:"02:00",e:"Daily KPI calculation completed — 15 agents processed",c:C.green},
            {t:"00:00",e:"System health check passed — all services nominal",  c:C.green},
          ].map((ev,i)=>(
            <div key={i} style={{display:"flex",gap:12,padding:"8px 12px",background:C.bg1,borderRadius:6,border:`1px solid ${C.bdr}`}}>
              <span style={{fontSize:11,color:C.dim,fontFamily:FONT,minWidth:44}}>{ev.t}</span>
              <div style={{width:6,height:6,borderRadius:"50%",background:ev.c,flexShrink:0,marginTop:3}}/>
              <span style={{fontSize:12,color:C.mute}}>{ev.e}</span>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

function AdminUsers() {
  const [users,setUsers] = useState(USERS);
  const [editing,setEditing] = useState(null);
  const [showAdd,setShowAdd] = useState(false);
  const [form,setForm] = useState({name:"",email:"",role:"agent",dept:"Inbound",team:"Alpha"});
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const save = () => {
    if(!form.name||!form.email){alert("Name and email required");return;}
    setUsers(u=>[...u,{...form,id:Date.now(),score:null,rank:null,mgr:4}]);
    setShowAdd(false);setForm({name:"",email:"",role:"agent",dept:"Inbound",team:"Alpha"});
  };

  return (
    <Layout title="User Management" sub="Create, edit and deactivate system users">
      <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16}}>
        <button onClick={()=>setShowAdd(!showAdd)}
          style={{padding:"10px 20px",borderRadius:8,border:"none",background:C.cyan,color:"#000",cursor:"pointer",fontSize:13,fontWeight:800,fontFamily:SANS}}>
          + Add User
        </button>
      </div>

      {showAdd&&(
        <div style={{...CARD,padding:"20px 22px",marginBottom:18,borderColor:C.cyan}}>
          <div style={{fontSize:14,fontWeight:700,color:C.txt,marginBottom:14}}>Add New Employee</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:14}}>
            {[["Full Name","name","John Doe"],["Email","email","john@corp.in"],["Department","dept","Inbound"]].map(([l,k,ph])=>(
              <div key={k}>
                <div style={{fontSize:11,color:C.mute,marginBottom:6,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px"}}>{l}</div>
                <input value={form[k]} onChange={e=>set(k,e.target.value)} placeholder={ph}
                  style={{width:"100%",padding:"9px 12px",background:C.bg1,border:`1px solid ${C.bdr2}`,borderRadius:8,color:C.txt,fontSize:13,outline:"none",fontFamily:SANS,boxSizing:"border-box"}}/>
              </div>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
            {[["Role","role",["agent","manager","admin"]],["Team","team",["Alpha","Beta","Gamma"]]].map(([l,k,opts])=>(
              <div key={k}>
                <div style={{fontSize:11,color:C.mute,marginBottom:6,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px"}}>{l}</div>
                <select value={form[k]} onChange={e=>set(k,e.target.value)}
                  style={{width:"100%",padding:"9px 12px",background:C.bg1,border:`1px solid ${C.bdr2}`,borderRadius:8,color:C.txt,fontSize:13,outline:"none",fontFamily:SANS}}>
                  {opts.map(o=><option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <button onClick={()=>setShowAdd(false)} style={{padding:"9px 18px",borderRadius:8,border:`1px solid ${C.bdr2}`,background:"transparent",color:C.mute,cursor:"pointer",fontFamily:SANS,fontSize:13,fontWeight:600}}>Cancel</button>
            <button onClick={save} style={{padding:"9px 18px",borderRadius:8,border:"none",background:C.green,color:"#000",cursor:"pointer",fontFamily:SANS,fontSize:13,fontWeight:700}}>Save Employee</button>
          </div>
        </div>
      )}

      <div style={CARD}>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:SANS,fontSize:13}}>
            <thead>
              <tr style={{background:C.bg1}}>
                {["Employee","Email","Role","Team","Dept","Score","Actions"].map(h=>(
                  <th key={h} style={{padding:"11px 14px",textAlign:"left",color:C.mute,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:"1px",borderBottom:`1px solid ${C.bdr}`}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u,i)=>{
                const rc = u.role==="agent"?C.cyan:u.role==="manager"?C.amber:C.purple;
                return (
                  <tr key={u.id} style={{borderBottom:`1px solid ${C.bdr}22`,background:i%2===0?"transparent":C.bg1+"44"}}>
                    <td style={{padding:"11px 14px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <div style={{width:28,height:28,borderRadius:7,background:`${rc}20`,border:`1px solid ${rc}44`,
                          display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:rc}}>
                          {u.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
                        </div>
                        <span style={{fontWeight:600,color:C.txt}}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{padding:"11px 14px",color:C.mute,fontFamily:FONT,fontSize:12}}>{u.email}</td>
                    <td style={{padding:"11px 14px"}}><Badge c={rc} sm>{u.role.toUpperCase()}</Badge></td>
                    <td style={{padding:"11px 14px",color:C.mute}}>{u.team}</td>
                    <td style={{padding:"11px 14px",color:C.mute}}>{u.dept}</td>
                    <td style={{padding:"11px 14px",color:u.score?C.cyan:C.dim,fontFamily:FONT,fontWeight:700}}>{u.score??"—"}</td>
                    <td style={{padding:"11px 14px"}}>
                      <div style={{display:"flex",gap:6}}>
                        <button style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${C.cyan}44`,background:"transparent",color:C.cyan,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:SANS}}>Edit</button>
                        <button style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${C.red}44`,background:"transparent",color:C.red,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:SANS}} onClick={()=>setUsers(us=>us.filter(x=>x.id!==u.id))}>Remove</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

function AdminKpis() {
  const [kpis,setKpis] = useState(KPIS);
  const [show,setShow] = useState(false);
  const [form,setForm] = useState({name:"",unit:"%",target:"",weight:"",desc:"",formula:""});
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const save = () => {
    if(!form.name||!form.target){alert("Name and target required");return;}
    setKpis(k=>[...k,{...form,id:Date.now(),target:Number(form.target),weight:Number(form.weight)}]);
    setShow(false);setForm({name:"",unit:"%",target:"",weight:"",desc:"",formula:""});
  };
  return (
    <Layout title="KPI Configuration" sub="Define, modify and weight performance indicators">
      <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16}}>
        <button onClick={()=>setShow(!show)} style={{padding:"10px 20px",borderRadius:8,border:"none",background:C.purple,color:"#fff",cursor:"pointer",fontSize:13,fontWeight:800,fontFamily:SANS}}>+ New KPI</button>
      </div>
      {show&&(
        <div style={{...CARD,padding:"20px 22px",marginBottom:18,borderColor:C.purple}}>
          <div style={{fontSize:14,fontWeight:700,color:C.txt,marginBottom:14}}>Add KPI Definition</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:12}}>
            {[["KPI Name","name","e.g. AHT"],["Unit","unit","%, min, count"],["Target Value","target","e.g. 90"],["Weight (%)","weight","e.g. 20"],["Description","desc","Brief explanation"],["Formula","formula","Calculation formula"]].map(([l,k,ph])=>(
              <div key={k}>
                <div style={{fontSize:11,color:C.mute,marginBottom:6,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px"}}>{l}</div>
                <input value={form[k]} onChange={e=>set(k,e.target.value)} placeholder={ph}
                  style={{width:"100%",padding:"9px 12px",background:C.bg1,border:`1px solid ${C.bdr2}`,borderRadius:8,color:C.txt,fontSize:13,outline:"none",fontFamily:SANS,boxSizing:"border-box"}}/>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <button onClick={()=>setShow(false)} style={{padding:"9px 18px",borderRadius:8,border:`1px solid ${C.bdr2}`,background:"transparent",color:C.mute,cursor:"pointer",fontFamily:SANS,fontSize:13}}>Cancel</button>
            <button onClick={save} style={{padding:"9px 18px",borderRadius:8,border:"none",background:C.purple,color:"#fff",cursor:"pointer",fontFamily:SANS,fontSize:13,fontWeight:700}}>Save KPI</button>
          </div>
        </div>
      )}
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {kpis.map((k,i)=>(
          <div key={k.id} style={{...CARD,padding:"16px 20px",display:"flex",alignItems:"center",gap:16}}>
            <div style={{width:40,height:40,borderRadius:10,background:`${C.purple}18`,border:`1px solid ${C.purple}33`,
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:C.purple}}>{k.id}</div>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
                <div style={{fontSize:15,fontWeight:700,color:C.txt}}>{k.name}</div>
                <Badge c={C.cyan} sm>{k.unit}</Badge>
                <Badge c={C.amber} sm>Wt: {k.weight}%</Badge>
              </div>
              <div style={{fontSize:12,color:C.mute}}>{k.desc} · Formula: <span style={{color:C.dim,fontFamily:FONT}}>{k.formula}</span></div>
            </div>
            <div style={{textAlign:"right",minWidth:80}}>
              <div style={{fontSize:11,color:C.mute,marginBottom:2}}>Target</div>
              <div style={{fontSize:18,fontWeight:800,color:C.cyan,fontFamily:FONT}}>{k.target}{k.unit}</div>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button style={{padding:"6px 12px",borderRadius:6,border:`1px solid ${C.cyan}44`,background:"transparent",color:C.cyan,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:SANS}}>Edit</button>
              <button onClick={()=>setKpis(ks=>ks.filter(x=>x.id!==k.id))} style={{padding:"6px 12px",borderRadius:6,border:`1px solid ${C.red}44`,background:"transparent",color:C.red,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:SANS}}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}

function AdminAlerts() {
  const [rules,setRules] = useState([
    {id:1,kpi:"AHT",condition:"Greater than",threshold:7,action:"Notify Manager",severity:"high",active:true},
    {id:2,kpi:"CSAT",condition:"Less than",threshold:80,action:"Email Manager + TL",severity:"high",active:true},
    {id:3,kpi:"Abandon Rate",condition:"Greater than",threshold:5,action:"Notify Manager",severity:"medium",active:true},
    {id:4,kpi:"FCR",condition:"Less than",threshold:75,action:"Flag for coaching",severity:"medium",active:false},
  ]);
  const toggle = id => setRules(r=>r.map(x=>x.id===id?{...x,active:!x.active}:x));
  return (
    <Layout title="Alert Rules" sub="Configure SLA thresholds and automated notification rules">
      <div style={{...CARD,padding:"16px 20px",marginBottom:16,background:`${C.blue}0c`,border:`1px solid ${C.blue}33`}}>
        <div style={{fontSize:13,fontWeight:700,color:C.blue,marginBottom:4}}>How Alert Rules Work</div>
        <div style={{fontSize:13,color:C.mute,lineHeight:1.6}}>
          Rules are evaluated after each KPI calculation cycle (daily at 02:00 AM). Triggered rules
          send notifications to the configured recipients and appear in the SLA Monitor dashboard.
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {rules.map((r,i)=>{
          const sc = r.severity==="high"?C.red:C.amber;
          return (
            <div key={r.id} style={{...CARD,padding:"16px 20px",opacity:r.active?1:0.5}}>
              <div style={{display:"flex",alignItems:"center",gap:14}}>
                <div style={{width:38,height:38,borderRadius:10,background:`${sc}14`,border:`1px solid ${sc}33`,
                  display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:sc}}>
                  {r.id}
                </div>
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                    <span style={{fontSize:14,fontWeight:700,color:C.txt}}>{r.kpi}</span>
                    <Badge c={sc} sm>{r.severity.toUpperCase()}</Badge>
                    {r.active&&<Badge c={C.green} sm dot>ACTIVE</Badge>}
                  </div>
                  <div style={{fontSize:12,color:C.mute}}>
                    When <strong style={{color:C.cyan}}>{r.kpi}</strong> is {r.condition}{" "}
                    <strong style={{color:sc}}>{r.threshold}</strong> → {r.action}
                  </div>
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <button style={{padding:"6px 12px",borderRadius:6,border:`1px solid ${C.cyan}44`,background:"transparent",color:C.cyan,cursor:"pointer",fontSize:11,fontWeight:700,fontFamily:SANS}}>Edit</button>
                  <div onClick={()=>toggle(r.id)} style={{width:40,height:22,borderRadius:11,background:r.active?C.green:C.dim,cursor:"pointer",position:"relative",transition:"all .2s"}}>
                    <div style={{width:16,height:16,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:r.active?21:3,transition:"left .2s"}}/>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <button style={{marginTop:14,padding:"10px 20px",borderRadius:8,border:`1px solid ${C.amber}55`,background:`${C.amber}0c`,color:C.amber,cursor:"pointer",fontSize:13,fontWeight:700,fontFamily:SANS}}>+ Add New Alert Rule</button>
    </Layout>
  );
}

// ══════════════════════════════════════════════════════════
//  LOGIN PAGE
// ══════════════════════════════════════════════════════════
function LoginPage() {
  const {login} = useAuth();
  const [email,setEmail] = useState("");
  const [err,setErr]     = useState("");
  const [loading,setL]   = useState(false);

  const quick = [
    {label:"Agent",   email:"arjun@corp.in",  c:C.cyan},
    {label:"Manager", email:"karthik@corp.in", c:C.amber},
    {label:"Admin",   email:"suresh@corp.in",  c:C.purple},
  ];

  const doLogin = () => {
    setL(true);
    setTimeout(()=>{ if(!login(email))setErr("Invalid credentials"); setL(false); },600);
  };

  return (
    <div style={{minHeight:"100vh",background:"#e0f2fe",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:SANS,position:"relative"}}>
      <div style={{position:"fixed",inset:0,backgroundImage:`linear-gradient(#7dd3fc33 1px,transparent 1px),linear-gradient(90deg,#7dd3fc33 1px,transparent 1px)`,backgroundSize:"44px 44px",pointerEvents:"none"}}/>
      <div style={{position:"fixed",top:"30%",left:"50%",transform:"translate(-50%,-50%)",width:800,height:800,background:`radial-gradient(circle,#38bdf822,transparent 70%)`,pointerEvents:"none"}}/>
      <div style={{position:"relative",width:"100%",maxWidth:440,padding:"0 20px"}}>
        <div style={{textAlign:"center",marginBottom:36}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:12,marginBottom:10}}>
            <div style={{width:50,height:50,borderRadius:14,background:`linear-gradient(135deg,${C.cyan},${C.cyanD})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:900,color:"#000",boxShadow:GLOW(C.cyan,24)}}>K</div>
            <div style={{fontSize:26,fontWeight:900,color:C.txt,letterSpacing:"-0.5px",fontFamily:SANS}}>KPI<span style={{color:C.cyan}}>Pulse</span></div>
          </div>
          <div style={{fontSize:12,color:C.dim,textTransform:"uppercase",letterSpacing:"2px"}}>Performance Management System</div>
        </div>

        <div style={{...CARD,padding:34,boxShadow:`0 8px 32px #7dd3fc44,0 0 0 1px #bae6fd`}}>
          <div style={{fontSize:13,color:C.mute,marginBottom:22,textAlign:"center",fontFamily:SANS}}>Sign in to your dashboard</div>
          <div style={{marginBottom:18}}>
            <div style={{fontSize:11,color:C.dim,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px",marginBottom:10}}>Quick Access — Select Role</div>
            <div style={{display:"flex",gap:8}}>
              {quick.map(q=>(
                <button key={q.label} onClick={()=>{setEmail(q.email);setErr("");}}
                  style={{flex:1,padding:"9px 6px",borderRadius:8,border:`1px solid ${q.email===email?q.c:C.bdr}`,
                    background:q.email===email?`${q.c}15`:"transparent",color:q.email===email?q.c:C.mute,
                    cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:SANS,transition:"all .2s"}}>
                  {q.label}
                </button>
              ))}
            </div>
          </div>
          {[["Email","text",email,v=>{setEmail(v);setErr("");},"name@corporation.in"],
            ["Password","password","demo1234",()=>{},"••••••••"]].map(([l,t,v,fn,ph])=>(
            <div key={l} style={{marginBottom:14}}>
              <div style={{fontSize:11,color:C.mute,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px",marginBottom:8}}>{l}</div>
              <input type={t} value={v} onChange={e=>fn(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doLogin()} placeholder={ph}
                style={{width:"100%",padding:"11px 14px",background:C.bg1,border:`1px solid ${err&&l==="Email"?C.red:C.bdr2}`,
                  borderRadius:8,color:C.txt,fontSize:14,outline:"none",fontFamily:FONT,boxSizing:"border-box"}}/>
            </div>
          ))}
          {err&&<div style={{fontSize:13,color:C.red,marginBottom:10,textAlign:"center"}}>{err}</div>}
          <button onClick={doLogin} disabled={!email}
            style={{width:"100%",padding:"12px",borderRadius:8,border:"none",marginTop:4,
              background:email?`linear-gradient(90deg,${C.cyan},${C.cyanD})`:C.bdr,
              color:email?"#000":C.dim,cursor:email?"pointer":"default",fontSize:14,fontWeight:800,fontFamily:SANS,
              letterSpacing:"0.5px",boxShadow:email?GLOW(C.cyan,20):"none",transition:"all .2s"}}>
            {loading?"AUTHENTICATING…":"SIGN IN →"}
          </button>
          <div style={{marginTop:18,padding:"10px 14px",background:C.bg1,borderRadius:8,border:`1px solid ${C.bdr}`,fontSize:12,color:C.dim,lineHeight:1.8,textAlign:"center"}}>
            Demo: Agent · Manager · Admin — password pre-filled
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
//  ROOT
// ══════════════════════════════════════════════════════════
function AppInner() {
  const {user} = useAuth();
  if (!user) return <LoginPage/>;
  if (user.role==="agent")   return <AgentDashboard/>;
  if (user.role==="manager") return <ManagerDashboard/>;
  if (user.role==="admin")   return <AdminPanel/>;
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Outfit:wght@400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        body{background:#e0f2fe;color:#0c1a2e}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-thumb{background:#7dd3fc;border-radius:4px}
        ::-webkit-scrollbar-track{background:#e0f2fe}
        select,input,textarea{background:#f0f9ff!important;color:#0c1a2e!important;font-family:inherit!important;border-color:#7dd3fc!important}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
      `}</style>
      <AppInner/>
    </AuthProvider>
  );
}
