// The Brass Study — a point-and-click escape room.
// Run: bun main.ts   (or: npx tsx main.ts)
// Writes a self-contained playable page plus a dossier into
// $MAKEFUN_OUTPUT_DIR (falling back to ./output), then exits.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
mkdirSync(outDir, { recursive: true });

const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Brass Study — Escape Room</title>
<style>
  *{box-sizing:border-box} body{margin:0;background:#14100c;color:#e8dcc4;
  font-family:Georgia,'Times New Roman',serif;display:flex;flex-direction:column;align-items:center}
  h1{margin:18px 0 4px;font-size:30px;letter-spacing:2px;color:#d9a441}
  #sub{opacity:.75;margin-bottom:12px;font-style:italic}
  #room{position:relative;width:min(920px,96vw);aspect-ratio:16/10;background:
    linear-gradient(#3a2c1e 0 62%,#241a10 62% 100%);border:6px solid #6b4f2a;
    border-radius:10px;overflow:hidden;box-shadow:0 18px 50px #000a}
  .hot{position:absolute;cursor:pointer;border-radius:8px;transition:.15s}
  .hot:hover{outline:2px solid #ffd97a;outline-offset:2px;filter:brightness(1.15)}
  .label{position:absolute;left:50%;transform:translateX(-50%);bottom:-22px;font-size:12px;
    background:#000c;padding:2px 8px;border-radius:8px;white-space:nowrap;opacity:0;pointer-events:none}
  .hot:hover .label{opacity:1}
  #door{right:6%;top:16%;width:15%;height:58%;background:linear-gradient(90deg,#5a3d20,#77522c 50%,#5a3d20);
    border:4px solid #2c1d0e}
  #door:before{content:"";position:absolute;inset:8% 14%;border:3px solid #2c1d0e;border-radius:4px}
  #knob{position:absolute;left:12%;top:50%;width:16px;height:16px;border-radius:50%;
    background:radial-gradient(circle at 35% 35%,#ffe9a8,#b8860b)}
  #pad{position:absolute;right:8%;top:44%;width:26px;height:36px;background:#222;border:2px solid #999;border-radius:4px}
  #pad i{display:block;width:6px;height:6px;margin:4px auto;background:#f44;border-radius:50%}
  #pad.open i{background:#4f4}
  #desk{left:8%;bottom:14%;width:34%;height:20%;background:linear-gradient(#7a5630,#543a1e);
    border-top:8px solid #8f6a3c}
  #drawer{position:absolute;left:8%;top:34%;width:38%;height:44%;background:#654623;border:3px solid #3a2812}
  #drawer.open{background:#2c1d0e}
  #painting{left:38%;top:10%;width:20%;height:34%;background:linear-gradient(#87a8c8,#d9c9a3 60%,#5d7a4a);
    border:8px solid #a07c2c}
  #painting:after{content:"7";position:absolute;right:6%;bottom:2%;font-size:30px;color:#fff8;text-shadow:0 1px 3px #000}
  #shelf{left:4%;top:8%;width:22%;height:38%;background:#4a3319;border:4px solid #2c1d0e;
    display:flex;align-items:flex-end;gap:3px;padding:6px}
  .book{flex:1;border-radius:2px 2px 0 0}
  #rug{left:30%;bottom:3%;width:44%;height:12%;background:radial-gradient(ellipse,#8a3324,#5c2015);
    border-radius:50%}
  #rug.lifted{transform:rotate(-4deg) translateY(-8px)}
  #plant{right:26%;bottom:12%;width:7%;height:24%}
  #plant .pot{position:absolute;bottom:0;left:15%;width:70%;height:34%;background:#a0522d;clip-path:polygon(0 0,100% 0,82% 100%,18% 100%)}
  #plant .leaf{position:absolute;bottom:30%;left:44%;width:12%;height:70%;background:#3f7a34;border-radius:50% 50% 0 0;transform-origin:bottom}
  #lamp{left:44%;bottom:26%;width:5%;height:16%}
  #lamp .shade{width:100%;height:55%;background:#e8b84b;clip-path:polygon(25% 0,75% 0,100% 100%,0 100%)}
  #lamp .stem{width:14%;height:45%;margin:auto;background:#333}
  #lamp.on .shade{box-shadow:0 0 60px 26px #ffcf6a88}
  #hud{width:min(920px,96vw);display:flex;gap:10px;align-items:center;margin:14px 0 4px;flex-wrap:wrap}
  #inv{display:flex;gap:8px;flex:1;min-height:44px}
  .item{background:#2c2114;border:1px solid #a07c2c;border-radius:8px;padding:8px 12px;cursor:pointer}
  .item.sel{outline:2px solid #ffd97a}
  #timer{font-variant-numeric:tabular-nums;background:#2c2114;padding:8px 14px;border-radius:8px}
  button{background:#6b4f2a;color:#ffe9a8;border:1px solid #a07c2c;border-radius:8px;
    padding:9px 16px;font-family:inherit;cursor:pointer}
  #msg{width:min(920px,96vw);min-height:52px;background:#1e170f;border:1px solid #6b4f2a;
    border-radius:8px;padding:12px 16px;margin:8px 0 22px;line-height:1.5}
  #win{position:absolute;inset:0;display:none;place-items:center;background:#000c;text-align:center;z-index:5}
  #win div{font-size:26px;line-height:1.6}
  #padbox{position:absolute;inset:0;display:none;place-items:center;background:#000a;z-index:4}
  #padbox .box{background:#241a10;border:2px solid #a07c2c;border-radius:12px;padding:20px;text-align:center}
  #code{font-size:34px;letter-spacing:12px;background:#0c0c0c;color:#7f7;padding:8px 4px 8px 16px;border-radius:6px;margin-bottom:14px}
  .keys{display:grid;grid-template-columns:repeat(3,58px);gap:8px}
  .keys button{font-size:20px;padding:12px 0}
</style></head><body>
<h1>THE BRASS STUDY</h1>
<div id="sub">The door is locked. The room remembers everything. Click around — examine, collect, combine.</div>
<div id="room">
  <div class="hot" id="shelf"><span class="label">Bookshelf</span></div>
  <div class="hot" id="painting"><span class="label">Painting</span></div>
  <div class="hot" id="desk"><div class="hot" id="drawer"><span class="label">Desk drawer</span></div><span class="label">Desk</span></div>
  <div class="hot" id="lamp"><div class="shade"></div><div class="stem"></div><span class="label">Lamp</span></div>
  <div class="hot" id="plant"><div class="leaf" style="transform:rotate(-24deg)"></div>
    <div class="leaf"></div><div class="leaf" style="transform:rotate(24deg)"></div>
    <div class="pot"></div><span class="label">Plant</span></div>
  <div class="hot" id="rug"><span class="label">Rug</span></div>
  <div class="hot" id="door"><div id="knob"></div><div id="pad"><i></i></div><span class="label">Locked door</span></div>
  <div id="padbox"><div class="box"><div>BRASS KEYPAD</div><div id="code">___</div>
    <div class="keys" id="keys"></div>
    <p><button id="padclose">Step back</button></p></div></div>
  <div id="win"><div>🗝️ The lock turns. Daylight.<br><span id="wintime"></span><br>
    <button onclick="location.reload()">Play again</button></div></div>
</div>
<div id="hud"><div id="inv"></div><div id="timer">00:00</div>
  <button id="hint">Hint</button><button id="reset">Restart</button></div>
<div id="msg">You wake on the study floor. One door, one keypad, no key in sight. Start by looking around.</div>
<script>
const S={inv:[],sel:null,drawerOpen:false,padOpen:false,rug:false,plant:false,books:0,lamp:false,done:false,t0:Date.now(),code:""};
const $=id=>document.getElementById(id), msg=t=>$("msg").textContent=t;
const shelf=$("shelf"),colors=["#7a2e2e","#2e4a7a","#2e7a4a","#7a6a2e","#5a2e7a","#2e7a7a","#8a4a2e","#444"];
colors.forEach((c,i)=>{const b=document.createElement("div");b.className="book";
  b.style.background=c;b.style.height=(62+((i*13)%34))+"%";shelf.appendChild(b);});
function give(item,label){if(!S.inv.includes(item)){S.inv.push(item);renderInv();msg("Picked up: "+label);}}
function renderInv(){$("inv").innerHTML=S.inv.map(i=>
  '<div class="item'+(S.sel===i?" sel":"")+'" data-i="'+i+'">'+
  {key:"🔑 Brass key",note:"📄 Torn note",battery:"🔋 Battery",coin:"🪙 Old coin"}[i]+"</div>").join("")
  ||'<span style="opacity:.6;padding:10px">Inventory empty</span>';
  document.querySelectorAll(".item").forEach(el=>el.onclick=()=>{
    const i=el.dataset.i;
    if(i==="note"){msg("The note reads: 'What the painting counts, the shelf keeps, the floor hides — in that order.'");return;}
    S.sel=S.sel===i?null:i;renderInv();
    if(S.sel)msg("Selected. Now click where to use it.");});}
renderInv();
setInterval(()=>{if(S.done)return;const s=Math.floor((Date.now()-S.t0)/1000);
  $("timer").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");},500);
$("painting").onclick=()=>msg("A harbour at dusk. Someone scratched a small '7' into the corner of the canvas.");
shelf.onclick=e=>{e.stopPropagation();S.books++;
  if(S.books===3){give("note","Torn note (hidden between two atlases)");}
  else if(S.books<3)msg("Rows of atlases and ledgers. One spine looks newer than the rest… ("+S.books+"/3 pulls)");
  else msg("Nothing else behind the books. Eight books on the shelf, you count idly.");};
$("drawer").onclick=e=>{e.stopPropagation();
  if(!S.drawerOpen){S.drawerOpen=true;$("drawer").classList.add("open");
    give("battery","Battery (from the desk drawer)");}
  else msg("The drawer is empty now, apart from dust and a paperclip.");};
$("desk").onclick=()=>msg("A heavy oak desk. The drawer looks like the interesting part.");
$("lamp").onclick=()=>{if(S.sel==="battery"&&!S.lamp){S.lamp=true;$("lamp").classList.add("on");
    S.inv=S.inv.filter(i=>i!=="battery");S.sel=null;renderInv();
    msg("The lamp flares on. In its light, faint chalk numbers glow on the wall: the middle digit is 8.");}
  else if(S.lamp)msg("The lamp hums. Chalk on the wall: middle digit 8.");
  else msg("A brass lamp, dead. It wants a battery.");};
$("rug").onclick=()=>{if(!S.rug){S.rug=true;$("rug").classList.add("lifted");
    give("coin","Old coin (under the rug)");}
  else msg("Under the rug: floorboards, and a chalk arrow pointing at the plant. Three scratches beside it.");};
$("plant").onclick=()=>{if(!S.plant){S.plant=true;
    msg("You dig in the soil with your fingers — something metallic. A brass key!");
    give("key","Brass key (buried in the plant pot)");}
  else msg("Just soil and roots now.");};
$("door").onclick=()=>{if(S.done)return;
  if(!S.padOpen){$("padbox").style.display="grid";S.code="";drawCode();
    msg("A three-digit keypad guards the bolt. The room must know the code.");return;}
  if(S.sel==="key"){S.done=true;$("win").style.display="grid";
    $("wintime").textContent="You escaped in "+$("timer").textContent+".";}
  else msg("The keypad light is green, but the keyhole still wants a key. Select it, then click the door.");};
function drawCode(){$("code").textContent=(S.code+"___").slice(0,3);}
for(const k of "123456789C0⌫"){const b=document.createElement("button");b.textContent=k;
  b.onclick=()=>{if(k==="C")S.code="";else if(k==="⌫")S.code=S.code.slice(0,-1);
    else if(S.code.length<3)S.code+=k;drawCode();
    if(S.code.length===3){if(S.code==="783"){S.padOpen=true;$("pad").classList.add("open");
        $("padbox").style.display="none";msg("Click — the bolt slides back. Now the keyhole.");}
      else{msg("A flat buzz. Wrong code.");S.code="";setTimeout(drawCode,350);}}};
  $("keys").appendChild(b);}
$("padclose").onclick=()=>$("padbox").style.display="none";
$("hint").onclick=()=>{msg(!S.inv.includes("note")?"Pull books on the shelf — three times, maybe."
  :!S.lamp?"The drawer holds a battery; the lamp wants it. Select the battery, click the lamp."
  :!S.padOpen?"The note gives the order: what the painting counts, the shelf keeps, the floor hides."
  :!S.inv.includes("key")?"Something is buried where the chalk arrow points."
  :"Select the brass key, then click the door.");};
$("reset").onclick=()=>location.reload();
</script></body></html>`;

writeFileSync(join(outDir, "index.html"), page);
writeFileSync(join(outDir, "dossier.json"), JSON.stringify({
  title: "The Brass Study",
  genre: "point-and-click escape room",
  play: "index.html",
  puzzles: [
    "pull the bookshelf three times to find the torn note",
    "desk drawer battery powers the lamp, revealing the middle digit",
    "painting (7), shelf (8 books), rug scratches (3) give code 783",
    "chalk arrow under the rug points to the key buried in the plant",
    "keypad first, then select the brass key and click the door",
  ],
  features: ["inventory with item selection", "timer", "staged hints", "keypad UI", "win screen"],
}, null, 2));
const shotDir = join(outDir, "screenshots");
mkdirSync(shotDir, { recursive: true });
const here = dirname(fileURLToPath(import.meta.url));
const shotSrc = [join(here, "screenshot.png"), join(process.cwd(), "screenshot.png")].find((p) => existsSync(p));
if (shotSrc) for (const name of ["cover.png", "room.png", "door.png"]) copyFileSync(shotSrc, join(shotDir, name));
console.log("The Brass Study written to " + outDir + " (index.html, dossier.json, screenshots/cover.png)");
