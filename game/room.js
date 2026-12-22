(function(){
"use strict";
const ITEM_DATA={
  lens:{name:"Harbor lens",glyph:"◉",description:"A clear convex lens from the brass telescope. It gathers faint marks on the old chart into a legible route."},
  crank:{name:"Winding crank",glyph:"⌁",description:"A short iron crank hidden beneath the rug. It has a square end that fits the tide chronometer and the vent plate."},
  oil:{name:"Clock oil",glyph:"❖",description:"A tiny stoppered flask of fine clock oil. The brass mechanism has sat dry for years."},
  pin:{name:"Brass pin",glyph:"⌑",description:"A sturdy pin from the reading lamp's hinge. Narrow enough to reach the small spring latch on the door."},
  key:{name:"Desk key",glyph:"⚿",description:"A freshly released winding key. The teeth match the chronometer's central arbor."},
  wire:{name:"Copper wire",glyph:"∿",description:"A coil of flexible copper wire found under the floor vent. It may help carry the clock's stored charge."}
};
const ITEM_PLACES={lens:"telescope",crank:"rug",oil:"bottle",pin:"lamp",key:"keypad",wire:"vent"};
const state={
  items:[],selected:null,moves:0,hints:0,started:Date.now(),ended:null,won:false,
  chartRead:false,cipher:false,clockOiled:false,clockWound:false,clockWired:false,clock:false,route:false,dial:false,doorPrepared:false,escaped:false,
  keypadEntry:"",dialEntry:["W","N","E"]
};
const $=function(s){return document.querySelector(s)};
const feedback=$("#feedback"), inventory=$("#inventory"), inspection=$("#inspection"), dialog=$("#gameDialog"), dialogContent=$("#dialogContent");
function announce(message){$("#announcer").textContent=message}
function say(message){feedback.textContent=message;announce(message)}
function elapsed(){return Math.max(0,Math.floor(((state.ended||Date.now())-state.started)/1000))}
function clockText(){const n=Math.max(state.ended?1:0,elapsed());return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")}
function refreshMetrics(){
  $("#time").textContent=clockText();
  $("#moves").textContent=String(state.moves);
  const completed=[state.chartRead,state.cipher,state.tools,state.clock,state.route,state.dial,state.escaped].filter(Boolean).length;
  $("#solvedCount").textContent=completed+" / 7";
}
function move(){if(!state.won){state.moves+=1;refreshMetrics()}}
function hasItem(id){return state.items.indexOf(id)!==-1}
function addItem(id){
  if(hasItem(id))return false;
  state.items.push(id);
  renderInventory();
  const button=document.querySelector('[data-place="'+ITEM_PLACES[id]+'"]');
  if(button)button.classList.add("found");
  say("Found: "+ITEM_DATA[id].name+". It is now in your inventory.");
  return true;
}
function renderInventory(){
  inventory.innerHTML="";
  $("#itemCount").textContent=state.items.length+" / 6";
  if(!state.items.length){inventory.innerHTML='<p class="empty-inventory">Your pockets are empty.<br>Search the room.</p>';return}
  state.items.forEach(function(id){
    const item=ITEM_DATA[id],button=document.createElement("button");
    button.type="button";button.className="item"+(state.selected===id?" selected":"");
    button.setAttribute("aria-pressed",state.selected===id?"true":"false");
    button.setAttribute("aria-label",item.name+(state.selected===id?", selected":", inspect"));
    button.innerHTML='<span class="item-glyph" aria-hidden="true">'+item.glyph+'</span><span class="item-name">'+item.name+'</span>';
    button.addEventListener("click",function(){
      move();
      if(state.selected===id){state.selected=null;renderInventory();inspection.innerHTML='<span class="inspect-glyph" aria-hidden="true">✧</span><p>'+item.name+' put away. Select it again to use it on a room object.</p>';say(item.name+" put away.");return}
      state.selected=id;renderInventory();
      inspection.innerHTML='<span class="inspect-glyph" aria-hidden="true">'+item.glyph+'</span><p><b>'+item.name+'.</b> '+item.description+'</p>';
      say("Inspecting "+item.name+". Now choose a room object if you want to try it there.");
    });
    inventory.appendChild(button);
  });
}
function setStep(key,done){
  if(done){const el=document.querySelector('[data-step="'+key+'"]');if(el)el.classList.add("done")}
}
function updateLock(id,done){
  const row=$("#lock-"+id);if(!row)return;
  row.classList.toggle("solved",done);
  row.querySelector("em").textContent=done?"OPEN":"SEALED";
}
function syncState(){
  state.tools=hasItem("crank")&&hasItem("wire")&&hasItem("oil")&&hasItem("key");
  setStep("chart",state.chartRead);setStep("cipher",state.cipher);setStep("tools",state.tools);
  setStep("clock",state.clock);setStep("route",state.route);setStep("dial",state.dial);setStep("escape",state.escaped);
  updateLock("keypad",state.cipher);updateLock("dial",state.dial);updateLock("door",state.escaped);
  $("#solvedCount").textContent=[state.chartRead,state.cipher,state.tools,state.clock,state.route,state.dial,state.escaped].filter(Boolean).length+" / 7";
}
function wakeClock(){
  if(!state.clockOiled||!state.clockWound||!state.clockWired)return false;
  state.clock=true;
  document.querySelector('[data-place="chronometer"]').classList.add("used");
  syncState();
  say("Oil, the desk key, and copper wire wake the chronometer. Its tide compass begins to move.");
  return true;
}
function openDialog(content){
  dialogContent.innerHTML=content;
  if(!dialog.open)dialog.showModal();
}
function closeDialog(){if(dialog.open)dialog.close()}
function keypadDialog(){
  if(state.cipher){say("The desk cipher is open. Its winding key is in your inventory.");return}
  state.keypadEntry="";
  openDialog('<p class="puzzle-eyebrow">FIRST LOCK · DESK KEY</p><h2 class="puzzle-title" id="dialogTitle">Three marks for the cipher</h2><p class="puzzle-copy">The tide chart shows picture groups. Enter their counts in the order named along the chart edge: gulls, beacon, stars.</p><div class="key-display" id="keyDisplay" aria-live="polite">— — —</div><div class="keypad-grid" id="keypadGrid">'+
    '<button class="puzzle-key" data-digit="1">1</button><button class="puzzle-key" data-digit="2">2</button><button class="puzzle-key" data-digit="3">3</button>'+
    '<button class="puzzle-key" data-digit="4">4</button><button class="puzzle-key" data-digit="5">5</button><button class="puzzle-key" data-digit="6">6</button>'+
    '<button class="puzzle-key" data-digit="7">7</button><button class="puzzle-key" data-digit="8">8</button><button class="puzzle-key" data-digit="9">9</button>'+
    '<button class="puzzle-key" data-action="clear">Clear</button><button class="puzzle-key" data-digit="0">0</button><button class="puzzle-key submit" data-action="submit">Open</button></div><p class="dialog-message" id="puzzleMessage" role="status">Use the buttons, or type digits and press Enter. Backspace removes one digit.</p>');
  $("#keypadGrid").addEventListener("click",function(event){
    const key=event.target.closest("button");if(!key)return;move();
    if(key.dataset.digit&&state.keypadEntry.length<3)state.keypadEntry+=key.dataset.digit;
    else if(key.dataset.action==="clear")state.keypadEntry="";
    else if(key.dataset.action==="submit"){
      if(state.keypadEntry==="417"){
        state.cipher=true;addItem("key");syncState();closeDialog();
        say("The cipher accepts the chart's count. A desk key slides into view.");
      }else{
        $("#puzzleMessage").textContent=state.keypadEntry.length!==3?"Enter three digits to test the cipher.":"That order does not fit the chart. Check its three picture groups and try again.";
        $("#puzzleMessage").style.color="#e9a38d";
      }
    }
    if(dialog.open&&$("#keyDisplay"))$("#keyDisplay").textContent=state.keypadEntry.padEnd(3,"—").split("").join(" ");
  });
  const first=$("#keypadGrid button");if(first)first.focus();
}
function dialDialog(){
  if(!state.clock){say("The tide compass is frozen. Oil the chronometer and wind it with the desk key first.");return}
  if(!state.route){say("The dial's faint marks need a lens. Search the telescope, then use its lens on the tide chart.");return}
  if(state.dial){say("The tide compass is set. The harbor door's middle bolt has drawn back.");return}
  state.dialEntry=["W","N","E"];
  dialogContent.removeEventListener("click",dialHandler);
  openDialog('<p class="puzzle-eyebrow">SECOND LOCK · TIDE COMPASS</p><h2 class="puzzle-title" id="dialogTitle">Trace the harbor route</h2><p class="puzzle-copy">The lens revealed a three-point course. Turn each pointer until the dial follows that route from first bearing to last.</p><div class="dial-slots">'+
    '<label class="dial-slot">FIRST BEARING<button class="dial-choice" data-slot="0" aria-label="Change first bearing">W</button></label>'+
    '<label class="dial-slot">SECOND BEARING<button class="dial-choice" data-slot="1" aria-label="Change second bearing">N</button></label>'+
    '<label class="dial-slot">FINAL BEARING<button class="dial-choice" data-slot="2" aria-label="Change final bearing">E</button></label></div>'+
    '<div class="dialog-actions"><button class="dialog-action" data-dial-clear>Reset dial</button><button class="dialog-action primary" data-dial-submit>Set the tide</button></div><p class="dialog-message" id="puzzleMessage" role="status">Use each button, or focus it and press ← / → to turn.</p>');
  dialogContent.addEventListener("click",dialHandler,{once:true});
}
function turnDialSlot(index,step){
  const directions=["N","E","S","W"];
  const current=directions.indexOf(state.dialEntry[index]);
  state.dialEntry[index]=directions[(current+step+4)%4];
  dialogContent.querySelectorAll(".dial-choice")[index].textContent=state.dialEntry[index];
}
function dialHandler(event){
  const slot=event.target.closest("[data-slot]"),clear=event.target.closest("[data-dial-clear]"),submit=event.target.closest("[data-dial-submit]");
  if(slot){
    move();const i=Number(slot.dataset.slot);turnDialSlot(i,1);slot.focus();dialogContent.addEventListener("click",dialHandler,{once:true});return;
  }
  if(clear){move();state.dialEntry=["W","N","E"];dialogContent.querySelectorAll(".dial-choice").forEach(function(b,i){b.textContent=state.dialEntry[i]});$("#puzzleMessage").textContent="The pointers return to their starting marks.";dialogContent.addEventListener("click",dialHandler,{once:true});return}
  if(submit){
    move();
    if(state.dialEntry.join("")==="NES"){
      state.dial=true;syncState();closeDialog();say("The tide compass clicks into the revealed route. The door's center bolt is free.");
    }else{$("#puzzleMessage").textContent="The needle catches. That bearing order is wrong; the dial is still safe to try again."}
    dialogContent.addEventListener("click",dialHandler,{once:true});
  }
}
function useSelected(place){
  const id=state.selected;
  if(!id)return false;
  state.selected=null;
  renderInventory();
  if(place==="vent"&&id==="crank"){
    if(!hasItem("wire")){addItem("wire");document.querySelector('[data-place="vent"]').classList.add("used");syncState();state.selected=null;renderInventory();inspection.innerHTML='<span class="inspect-glyph">∿</span><p>The crank lifts the vent plate. You recover copper wire.</p>';return true}
    say("The vent plate is already open. The copper wire is in your inventory.");return true;
  }
  if(place==="chronometer"&&id==="oil"){
    if(state.clockOiled)say("The chronometer gears are already oiled.");
    else{state.clockOiled=true;if(!wakeClock())say("The gears are oiled. The winding key and copper bridge still need fitting.");syncState()}
    return true;
  }
  if(place==="chronometer"&&id==="key"){
    if(state.clockWound)say("The chronometer is already wound.");
    else{state.clockWound=true;if(!wakeClock())say("The winding key is fitted. Oil the gears and bridge the circuit with copper wire.");syncState()}
    return true;
  }
  if(place==="chronometer"&&id==="wire"){
    if(state.clockWired)say("The copper bridge is already connected.");
    else{state.clockWired=true;if(!wakeClock())say("The copper bridge is fitted. The chronometer still needs oil and its winding key.");syncState()}
    return true;
  }
  if(place==="chart"&&id==="lens"){
    if(!state.route){
      state.chartRead=true;state.route=true;document.querySelector('[data-place="chart"]').classList.add("used");syncState();
      say("Through the lens, three faded bearings appear on the chart: NORTH → EAST → SOUTH.");
      inspection.innerHTML='<span class="inspect-glyph">◉</span><p><b>Revealed route.</b> Follow the chart from N to E to S on the tide compass. The picture counts still mark the desk cipher.</p>';
    }else say("The revealed course remains clear: NORTH → EAST → SOUTH.");
    return true;
  }
  if(place==="door"&&id==="pin"){
    if(!state.dial){say("The brass pin reaches the latch, but the center bolt still holds. Set the tide compass first.");return true}
    if(!state.doorPrepared){state.doorPrepared=true;document.querySelector('[data-place="door"]').classList.add("used");state.selected=null;renderInventory();say("The brass pin springs the final bolt. The door is ready; pull the ring to escape.");return true}
    say("The spring bolt is already released. Pull the oak door's iron ring.");return true;
  }
  const friendly=ITEM_DATA[id]?ITEM_DATA[id].name.toLowerCase():"object";
  state.selected=null;
  renderInventory();
  say("The "+friendly+" does not fit here. It is safely put away; choose a room object again.");
  return true;
}
function interact(place){
  if(state.won)return;
  move();
  if(state.selected){if(useSelected(place))return}
  if(place==="window"){say("Moonlight lies over the harbor. The distant beacon blinks once; its steady beam feels like part of the chart's picture clue.");return}
  if(place==="chart"){
    state.chartRead=true;syncState();
    say("In plain sight: four gulls, one beacon, seven stars. The chart legend reads GULLS · BEACON · STARS.");
    return;
  }
  if(place==="keypad"){keypadDialog();return}
  if(place==="chronometer"){
    if(state.clock){
      if(state.route){dialDialog();return}
      say("The chronometer ticks. Its compass awaits the route revealed by the chart lens.");return
    }
    say("The tide chronometer is stopped. It needs clock oil, the desk key, and a copper bridge.");return;
  }
  if(place==="telescope"){
    if(!hasItem("lens")){addItem("lens");syncState();return}
    say("The brass telescope is intact; you already found its harbor lens.");return;
  }
  if(place==="rug"){
    if(!hasItem("crank")){addItem("crank");syncState();return}
    say("The rug lies flat. The iron winding crank is already yours.");return;
  }
  if(place==="bottle"){
    if(!hasItem("oil")){addItem("oil");syncState();return}
    say("The ship in a bottle glitters on the desk. Its little oil flask is empty now.");return;
  }
  if(place==="lamp"){
    if(!hasItem("pin")){addItem("pin");syncState();return}
    say("The reading lamp leans slightly. Its brass hinge pin is already in your pocket.");return;
  }
  if(place==="vent"){
    say(hasItem("crank")?"The vent cover has a square slot. Select the winding crank, then try it here.":"The floor vent has a square slot. A short crank might lift its plate.");return;
  }
  if(place==="door"){
    if(!state.dial){say("Three brass bolts hold the oak door. The center bolt is joined to the tide compass.");return}
    if(!state.doorPrepared){say("The last bolt has a narrow spring latch. The brass pin from the lamp should reach it.");return}
    state.escaped=true;state.won=true;state.ended=Date.now();syncState();refreshMetrics();winDialog();return;
  }
  if(place==="painting"){say("The harbor painting shows the same lighthouse as the chart. The gold flecks may be easier to read with a lens.");return}
  if(place==="shelf"){say("An atlas, a tide almanac, and a row of salt-worn books. No drawer or extra lock here.");return}
  if(place==="globe"){say("The little globe points toward the old harbor mouth. Its brass meridian is fixed in place.");return}
  if(place==="slate"){say("A chalk line reads: KEEP THE CHANNEL OPEN. The route belongs to the working tide instruments.");return}
}
function winDialog(){
  const seconds=Math.max(1,elapsed());
  const stars=(state.hints===0&&state.moves<=45&&seconds<=360)?3:(state.moves<=65&&seconds<=540)?2:1;
  openDialog('<div class="win-card"><div class="win-rosette" aria-hidden="true">✦</div><p class="puzzle-eyebrow">THE HARBOR IS OPEN</p><h2 id="dialogTitle">You found the way out</h2><p>The restored tide clock loosens the last bolt. A salt breeze rolls in from the moonlit water.</p><div class="win-stats"><span>TIME<b>'+clockText()+'</b></span><span>STEPS<b>'+state.moves+'</b></span><span>HINTS<b>'+state.hints+'</b></span></div><div class="stars" aria-label="'+stars+' stars">'+("★".repeat(stars))+("☆".repeat(3-stars))+'</div><button class="dialog-replay" id="winRestart">Sail again</button></div>');
  $("#winRestart").addEventListener("click",function(){closeDialog();restart()});
  setTimeout(function(){if($("#winRestart"))$("#winRestart").focus()},0);
}
const hints=[
  "Start with the picture groups on the tide chart. Their names along the lower edge tell you the order.",
  "Count four gulls, one beacon, and seven stars. Enter 417 at the desk keypad. Its key belongs to the chronometer; look around the room for the other clock parts.",
  "Find the lens in the telescope and use it on the chart for N → E → S. The rug's crank opens the vent. Fit its wire, the bottle's oil, and the desk key to the clock. Set the dial, then use the lamp pin on the door."
];
function hint(){
  if(state.won)return;
  const tier=(state.hints%3);state.hints+=1;move();
  $("#hintButton").innerHTML='<span aria-hidden="true">✦</span> Hint <small>next: tier '+((state.hints%3)+1)+' of 3</small>';
  say("HINT "+(tier+1)+" / 3 · "+hints[tier]);
}
function restart(){
  Object.keys(state).forEach(function(k){delete state[k]});
  Object.assign(state,{items:[],selected:null,moves:0,hints:0,started:Date.now(),ended:null,won:false,chartRead:false,cipher:false,clockOiled:false,clockWound:false,clockWired:false,clock:false,route:false,dial:false,doorPrepared:false,escaped:false,dialEntry:["W","N","E"]});
  document.querySelectorAll(".lock-row").forEach(function(el){el.classList.remove("solved");el.querySelector("em").textContent="SEALED"});
  document.querySelectorAll(".hotspot").forEach(function(el){el.classList.remove("found","used")});
  document.querySelectorAll("#progress li").forEach(function(el){el.classList.remove("done")});
  $("#hintButton").innerHTML='<span aria-hidden="true">✦</span> Hint <small>tier 1 of 3</small>';
  inspection.innerHTML='<span class="inspect-glyph" aria-hidden="true">✧</span><p>Select a found object to inspect it. Select it again, then choose a room object to try it there.</p>';
  renderInventory();syncState();refreshMetrics();say("A fresh tide is coming in. The chart, locks, and every room object are ready to explore.");
}
document.querySelectorAll(".hotspot").forEach(function(button){button.addEventListener("click",function(){interact(button.dataset.place)})});
$("#hintButton").addEventListener("click",hint);
$("#restartButton").addEventListener("click",function(){closeDialog();restart()});
dialog.addEventListener("click",function(event){if(event.target===dialog)closeDialog()});
document.addEventListener("keydown",function(event){
  if(!dialog.open)return;
  const dialChoice=event.target.closest(".dial-choice");
  if(dialChoice&&(event.key==="ArrowRight"||event.key==="ArrowLeft")){
    event.preventDefault();
    move();
    turnDialSlot(Number(dialChoice.dataset.slot),event.key==="ArrowRight"?1:-1);
    return;
  }
  if(!$("#keypadGrid"))return;
  if(/^[0-9]$/.test(event.key)){
    event.preventDefault();
    const digit=document.querySelector('[data-digit="'+event.key+'"]');
    if(digit)digit.click();
  }else if(event.key==="Enter"){
    event.preventDefault();
    const openButton=$("[data-action=submit]");
    if(openButton)openButton.click();
  }else if(event.key==="Backspace"){
    event.preventDefault();
    if(state.keypadEntry.length){
      state.keypadEntry=state.keypadEntry.slice(0,-1);
      move();
      $("#keyDisplay").textContent=state.keypadEntry.padEnd(3,"—").split("").join(" ");
    }
  }
});
renderInventory();syncState();refreshMetrics();
setInterval(refreshMetrics,250);
})();
