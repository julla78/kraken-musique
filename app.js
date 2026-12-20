/* Kraken Musique : deuxième application, à part de « Musique du match » (qui reste inchangée).
   L'application en ligne ne contient aucun son. Les mp3 sont ajoutés sur chaque appareil,
   choisis tous d'un coup dans Fichiers : chacun va sur le bouton qui porte son nom (liste BOUTONS).
   Geste inchangé : un appui joue, un deuxième appui sur le bouton qui brille arrête,
   un autre bouton remplace le son ; un double appui dans la demi-seconde est ignoré ;
   une seule barre de volume, six marches, qui reste réglée d'un son à l'autre. */
(function(){
"use strict";

var VERSION_APP="kraken-1.2";
var BASE="kraken-musique";              // nom du stockage : distinct de la première application (même adresse github.io)
var MAXV=6, MINV=1;
var GAINS=[0,0.10,0.18,0.32,0.50,0.71,1.0];   // environ -20, -15, -10, -6, -3 et 0 dB

/* couleur par famille de boutons : [fond, clair] */
var COULEURS={                 // mêmes couleurs par étape que « Musique du match »
  public:["#5B3FB8","#B9A2FF"], qt:["#1B7A45","#6FE0A0"], pauses:["#0C7C8C","#5FE0EA"],
  tmk:["#2456C2","#7FCBFB"], tma:["#2456C2","#7FCBFB"], ambiance:["#C9530C","#FFD9BF"],
  victoire:["#B0307A","#FF9CCB"], defaite:["#B0307A","#FF9CCB"], fin:["#B0307A","#FF9CCB"], jeu:["#1B7A45","#6FE0A0"]
};

/* Les 28 boutons. « fichier » = nom attendu du mp3 (le numéro devant est facultatif, .mp3 ou .m4a).
   rang = ligne de la page. */
var BOUTONS=[
  {id:"entree-public",  rang:1, label:"ENTRÉE",   petit:"PUBLIC",     picto:"crowd",  couleur:"public"},
  {id:"quart-temps-1",  rang:1, label:"JOUEURS",  petit:"AVANT QT 1", picto:"crowd", couleur:"qt"},
  {id:"quart-temps-2",  rang:1, label:"QT 2",     petit:"DÉBUT",      picto:"clock",  couleur:"qt"},
  {id:"quart-temps-3",  rang:1, label:"QT 3",     petit:"DÉBUT",      picto:"clock",  couleur:"qt"},
  {id:"quart-temps-4",  rang:1, label:"QT 4",     petit:"DÉBUT",      picto:"clock",  couleur:"qt"},
  {id:"pause-1",        rang:2, label:"PAUSE 1",  petit:"APRÈS QT 1", picto:"pause",  couleur:"pauses"},
  {id:"mi-temps",       rang:2, label:"MI-TEMPS", petit:"APRÈS QT 2", picto:"half",   couleur:"pauses"},
  {id:"pause-2",        rang:2, label:"PAUSE 2",  petit:"APRÈS QT 3", picto:"pause",  couleur:"pauses"},
  {id:"prolongation",   rang:2, label:"PROLONG.", petit:"AVANT",      picto:"plus",   couleur:"pauses"},
  {id:"tm-kraken-1",    rang:3, label:"1", petit:"KRAKEN", picto:"t", couleur:"tmk"},
  {id:"tm-kraken-2",    rang:3, label:"2", petit:"KRAKEN", picto:"t", couleur:"tmk"},
  {id:"tm-kraken-3",    rang:3, label:"3", petit:"KRAKEN", picto:"t", couleur:"tmk"},
  {id:"tm-kraken-4",    rang:3, label:"4", petit:"KRAKEN", picto:"t", couleur:"tmk"},
  {id:"tm-kraken-5",    rang:3, label:"5", petit:"KRAKEN", picto:"t", couleur:"tmk"},
  {id:"tm-adversaire-1",rang:4, label:"1", petit:"ADVERSAIRE", picto:"t", couleur:"tma"},
  {id:"tm-adversaire-2",rang:4, label:"2", petit:"ADVERSAIRE", picto:"t", couleur:"tma"},
  {id:"tm-adversaire-3",rang:4, label:"3", petit:"ADVERSAIRE", picto:"t", couleur:"tma"},
  {id:"tm-adversaire-4",rang:4, label:"4", petit:"ADVERSAIRE", picto:"t", couleur:"tma"},
  {id:"tm-adversaire-5",rang:4, label:"5", petit:"ADVERSAIRE", picto:"t", couleur:"tma"},
  {id:"orgue",          rang:7, pos:1, label:"ORGUE",    petit:"AMBIANCE",     picto:"organ",  couleur:"ambiance"},
  {id:"hey",            rang:7, pos:4, label:"HEY !",    petit:"AMBIANCE",     picto:"horn",   couleur:"ambiance"},
  {id:"victoire",       rang:6, label:"VICTOIRE", petit:"FIN",        picto:"trophy", couleur:"victoire"},
  {id:"defaite",        rang:6, label:"DÉFAITE",  petit:"FIN",        picto:"down",   couleur:"defaite"},
  {id:"sortie-public",  rang:6, label:"SORTIE",   petit:"PUBLIC",     picto:"exit",   couleur:"public"},
  {id:"attaque",        rang:7, pos:2, label:"ATTAQUE",  petit:"ON ATTAQUE", picto:"hoop",    couleur:"jeu"},
  {id:"defense",        rang:7, pos:3, label:"DÉFENSE",  petit:"ON DÉFEND",  picto:"defense", couleur:"jeu"},
  {id:"lets-go",        rang:6, pos:-2, label:"LET'S GO", petit:"AMBIANCE",   picto:"horn",   couleur:"ambiance"},
  {id:"cinq-fautes",       rang:6, pos:-1, label:"5 FAUTES", petit:"ADVERSAIRE", picto:"exit",   couleur:"ambiance"}
];
BOUTONS.forEach(function(x,i){x.num=(i<9?"0":"")+(i+1); x.fichier=x.num+"-"+x.id+".mp3"; x.etat="absent";});

/* ---------- dessins ---------- */
function svg(vb,body,extra){return '<svg viewBox="0 0 '+vb+' '+vb+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '+(extra||"")+'>'+body+'</svg>';}
var PICTO={
  t:'<g fill="currentColor" stroke="none"><rect x="6" y="8" width="52" height="15" rx="7.5"/><rect x="25" y="26" width="14" height="34" rx="7"/></g>',
  pause:'<g fill="currentColor" stroke="none"><rect x="13" y="9" width="14" height="46" rx="6"/><rect x="37" y="9" width="14" height="46" rx="6"/></g>',
  half:'<circle cx="32" cy="32" r="22" stroke-width="5"/><path d="M32 10a22 22 0 0 0 0 44z" fill="currentColor" stroke="none"/>',
  crowd:'<g fill="currentColor" stroke="none"><circle cx="14" cy="26" r="6"/><circle cx="32" cy="19" r="7.5"/><circle cx="50" cy="26" r="6"/></g><g stroke-width="5"><path d="M4 50a10 10 0 0 1 20 0"/><path d="M19 48a13 13 0 0 1 26 0"/><path d="M40 50a10 10 0 0 1 20 0"/></g>',
  clock:'<circle cx="32" cy="35" r="22" stroke-width="5"/><path d="M32 23v12l8 6" stroke-width="5"/><path d="M25 6h14" stroke-width="5"/>',
  plus:'<circle cx="27" cy="36" r="20" stroke-width="5"/><path d="M27 26v10l7 5" stroke-width="5"/><path d="M51 6v16M43 14h16" stroke-width="5"/>',
  organ:'<g fill="currentColor" stroke="none"><rect x="7" y="24" width="9" height="28" rx="3"/><rect x="20" y="12" width="9" height="40" rx="3"/><rect x="33" y="5" width="9" height="47" rx="3"/><rect x="46" y="17" width="9" height="35" rx="3"/></g><path d="M4 58H60" stroke-width="5"/>',
  horn:'<path d="M8 25v14h9l27 13V12L17 25z" fill="currentColor" stroke="none"/><path d="M17 39l5 14" stroke-width="5"/><g stroke-width="4.5"><path d="M51 20l7-5M53 32h8M51 44l7 5"/></g>',
  trophy:'<path d="M20 8h24v14a12 12 0 0 1-24 0z" fill="currentColor" stroke="none"/><g stroke-width="5"><path d="M20 12H10q0 14 12 16"/><path d="M44 12h10q0 14-12 16"/><path d="M32 34v12"/><path d="M20 54h24"/></g>',
  /* bonhomme à terre : couché sur le dos, un bras levé, le sol dessous */
  down:'<g stroke-width="5"><circle cx="11" cy="41" r="6.5" fill="currentColor" stroke="none"/><path d="M20 44H40"/><path d="M40 44 57 37"/><path d="M40 44 58 47"/><path d="M27 44 33 31"/></g><path d="M3 56H61" stroke-width="3.5"/>',
  hoop:'<rect x="13" y="5" width="38" height="25" rx="3" stroke-width="4"/><rect x="25" y="14" width="14" height="11" rx="1" stroke-width="3"/><ellipse cx="32" cy="35" rx="13" ry="4" stroke-width="4.5"/><g stroke-width="3"><path d="M20 37 25 58"/><path d="M44 37 39 58"/><path d="M28 39 30 58"/><path d="M36 39 34 58"/><path d="M22 46H42"/><path d="M25 58H39"/></g>',
  defense:'<g stroke-width="5"><circle cx="32" cy="11" r="6" fill="currentColor" stroke="none"/><path d="M32 20V36"/><path d="M32 25 13 21 10 10"/><path d="M32 25 51 21 54 10"/><path d="M32 36 20 45 17 58"/><path d="M32 36 44 45 47 58"/></g>',
  exit:'<path d="M30 8H10v48h20" stroke-width="5"/><path d="M24 32h32M45 21l11 11-11 11" stroke-width="5"/>'
};
function picto(n){return svg(64,PICTO[n]||PICTO.pause,'class="picto"');}
var SPK='<path d="M6 25v14h10l13 11V14L16 25z" fill="currentColor" stroke="none"/>';
var ICON={
  lock:svg(24,'<rect x="5" y="11" width="14" height="9" rx="2" stroke-width="2.4"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke-width="2.4"/>'),
  go:svg(64,'<circle cx="32" cy="32" r="27" stroke-width="5"/><path d="M26 20 46 32 26 44z" fill="currentColor" stroke="none"/>'),
  imp:svg(64,'<path d="M32 8v30" stroke-width="6"/><path d="M19 27 32 40 45 27" stroke-width="6"/><path d="M10 46v8h44v-8" stroke-width="6"/>')
};

/* ---------- stockage sur l'appareil (IndexedDB) ---------- */
var Stock={
  db:null,
  ouvrir:function(){
    var self=this;
    return new Promise(function(ok,ko){
      if(!window.indexedDB){ko(new Error("Ce navigateur ne peut pas garder les sons (navigation privée ?)."));return;}
      var r=indexedDB.open(BASE,1);
      r.onupgradeneeded=function(){var d=r.result; d.createObjectStore("sons"); d.createObjectStore("meta");};
      r.onsuccess=function(){self.db=r.result;ok();};
      r.onerror=function(){ko(r.error||new Error("Stockage refusé par le navigateur."));};
    });
  },
  op:function(m,mode,fn){
    var db=this.db;
    return new Promise(function(ok,ko){
      var t=db.transaction(m,mode), q=fn(t.objectStore(m));
      t.oncomplete=function(){ok(q?q.result:undefined);};
      t.onerror=t.onabort=function(){ko(t.error||new Error("Écriture impossible : la place manque peut-être sur l'appareil."));};
    });
  },
  lire:function(m,c){return this.op(m,"readonly",function(s){return s.get(c);});},
  ecrire:function(m,c,v){return this.op(m,"readwrite",function(s){return s.put(v,c);});},
  vider:function(m){return this.op(m,"readwrite",function(s){return s.clear();});}
};
function tampon(b){
  if(b.arrayBuffer) return b.arrayBuffer();
  return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(r.result);};r.onerror=function(){ko(r.error);};r.readAsArrayBuffer(b);});
}

/* « 07 - Pause_1.MP3 » → « pause-1 » : sans numéro, sans accent, sans extension, minuscules */
function cle(nom){
  return nom.replace(/\.[a-z0-9]{2,4}$/i,"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[\s_.]+/g,"-").replace(/^\d+\s*-*/,"").replace(/-+/g,"-").replace(/^-|-$/g,"");
}
function typeDe(f){
  if(f.type) return f.type;
  return /\.m4a$/i.test(f.name)?"audio/mp4":"audio/mpeg";
}
function estAudio(f){return /\.(mp3|m4a|aac|wav)$/i.test(f.name)||/^audio\//.test(f.type||"");}

/* copie un fichier sur l'appareil pour un bouton, puis relit pour vérifier */
function garder(x,f){
  return tampon(f).then(function(buf){
    var v={nom:f.name,type:typeDe(f),donnees:buf};
    return Stock.ecrire("sons",x.id,v).then(function(){return Stock.lire("sons",x.id);}).then(function(lu){
      if(!lu||!lu.donnees||lu.donnees.byteLength!==buf.byteLength) throw new Error("La copie de « "+f.name+" » est incomplète : la place manque peut-être.");
      Lecteur.charger(x,lu); x.etat="pret"; x.nom=f.name;
    });
  });
}

/* plusieurs fichiers d'un coup : chacun va sur le bouton de son nom */
function ajouter(fichiers,progres){
  var places=[], inconnus=[];
  Array.prototype.forEach.call(fichiers,function(f){
    var x=null, k=cle(f.name);
    if(estAudio(f)) x=BOUTONS.filter(function(b){return b.id===k;})[0];
    if(x) places.push([x,f]); else inconnus.push(f.name);
  });
  var i=0;
  return places.reduce(function(p,c){
    return p.then(function(){progres(++i,places.length); return garder(c[0],c[1]);});
  },Promise.resolve()).then(function(){
    if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(function(){});
    return {ok:places.map(function(c){return (c[0].rang===3||c[0].rang===4?"TM "+c[0].petit+" "+c[0].label:c[0].label);}),inconnus:inconnus};
  });
}

/* ---------- lecteur : une balise audio par son, branchée sur un GainNode (volume possible sur iPhone) ---------- */
var Lecteur={
  ctx:null, gain:null, mode:"pas encore ouvert", els:{}, urls:{}, branches:{}, courant:null, base:0, niveau:1, tailles:{},
  erreur:"", onFin:null,
  ouvrir:function(){
    if(!this.ctx && this.mode!=="balise audio"){
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC){this.mode="balise audio";}
      else try{
        if(navigator.audioSession){try{navigator.audioSession.type="playback";}catch(_){}}
        this.ctx=new AC(); this.gain=this.ctx.createGain(); this.gain.connect(this.ctx.destination);
        this.mode="Web Audio (GainNode)";
      }catch(e){this.ctx=null;this.mode="balise audio";this.erreur="AudioContext : "+e.message;}
    }
    if(this.ctx){
      for(var id in this.els) this.brancher(id);
      if(this.ctx.state!=="running"){var p=this.ctx.resume(); if(p&&p.catch)p.catch(function(){});}
    }
  },
  brancher:function(id){
    if(!this.ctx||this.branches[id]||!this.els[id]) return;
    try{var s=this.ctx.createMediaElementSource(this.els[id]); s.connect(this.gain); this.branches[id]=s;}
    catch(e){this.erreur="Branchement "+id+" : "+e.message;}
  },
  charger:function(x,v){
    var self=this, el=this.els[x.id];
    if(el){                                   // remplacement : même balise, nouveau fichier
      if(this.courant===x.id) this.halt();
      URL.revokeObjectURL(this.urls[x.id]);
    }else{
      el=new Audio(); el.preload="auto"; this.els[x.id]=el;
      el.addEventListener("ended",function(){
        if(self.courant===x.id){self.courant=null; if(self.onFin)self.onFin(x.id);}
      });
    }
    this.urls[x.id]=URL.createObjectURL(new Blob([v.donnees],{type:v.type}));
    el.src=this.urls[x.id];
    this.tailles[x.id]=v.donnees.byteLength;
    if(this.ctx) this.brancher(x.id);
  },
  total:function(){var t=0;for(var k in this.tailles)t+=this.tailles[k];return t;},
  regler:function(g,net){
    var id=this.courant; if(!id) return;
    if(this.branches[id]){
      var t=this.ctx.currentTime, p=this.gain.gain;
      p.cancelScheduledValues(t);
      if(net) p.setValueAtTime(g,t); else p.setTargetAtTime(g,t,0.03);
    }else{try{this.els[id].volume=Math.min(1,g);}catch(_){}}
  },
  taire:function(){for(var id in this.els){try{this.els[id].pause();}catch(_){}}},
  play:function(x,cran,debut,niveau){
    var self=this, el=this.els[x.id]; if(!el) return false;
    this.ouvrir(); this.taire();
    this.courant=x.id; this.base=GAINS[cran]; this.niveau=niveau||1; this.regler(this.base*this.niveau,true);
    if(el.readyState>=1){try{el.currentTime=debut;}catch(_){}}
    else el.addEventListener("loadedmetadata",function(){if(self.courant===x.id&&el.currentTime<debut)el.currentTime=debut;},{once:true});
    var p=el.play();
    if(p&&p.catch)p.catch(function(e){
      if(self.courant!==x.id||e.name==="AbortError") return;
      self.courant=null; self.erreur="Lecture "+x.id+" : "+e.name+" "+e.message;
      if(self.onFin)self.onFin(x.id);
    });
    return true;
  },
  volume:function(cran){this.base=GAINS[cran]; this.regler(this.base*this.niveau,false);},
  halt:function(){this.taire(); this.courant=null;}
};

/* ---------- état ---------- */
var $=function(q){return document.querySelector(q);}, $$=function(q){return Array.prototype.slice.call(document.querySelectorAll(q));};
var phone=$(".phone"), grille=$(".simple"), track=$(".strack"), msg=$(".msg");
var adult=$(".adult"), sheet=$(".sheet"), holdT, diagT, effacerT=0, cible=null;
var REGLAGES={};
var S={started:false,active:null,vol:4}, partiA=0, horsLigne="non demandé";

function lirePrefs(){try{var p=JSON.parse(localStorage.getItem(BASE+"-prefs")||"{}"); if(p.vol>=MINV&&p.vol<=MAXV)S.vol=p.vol;}catch(_){ }}
function ecrirePrefs(){try{localStorage.setItem(BASE+"-prefs",JSON.stringify({vol:S.vol}));}catch(_){ }}
function son(id){return BOUTONS.filter(function(x){return x.id===id;})[0];}
function debutDe(x){var r=REGLAGES[x.id]; return r&&typeof r.debut==="number"?r.debut:0;}
function niveauDe(x){var r=REGLAGES[x.id]; return r&&typeof r.niveau==="number"?r.niveau:1;}
function prets(){return BOUTONS.filter(function(x){return x.etat==="pret";}).length;}

/* ---------- la page : six rangées, chaque rangée se partage toute la largeur ---------- */
function dessiner(){
  var rangs=[];
  BOUTONS.forEach(function(x){(rangs[x.rang]=rangs[x.rang]||[]).push(x);});
  grille.innerHTML=rangs.filter(Boolean).map(function(r){
    r.sort(function(a,b){return (a.pos||0)-(b.pos||0);});
    return '<div class="rang">'+r.map(function(x){
      var c=COULEURS[x.couleur];
      return '<button class="stile r'+x.rang+(r.length>=5?' etroit':'')+'" data-id="'+x.id+'" aria-pressed="false" aria-label="'+(x.rang===3||x.rang===4?"Temps mort "+x.petit+" "+x.label:x.label+", "+x.petit)+'" style="--tc:'+c[0]+';--tb:'+c[1]+'">'
        +picto(x.picto)+'<span class="sname">'+x.label+'</span><span class="spetit">'+x.petit+'</span>'
        +'<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="snote"></span></button>';
    }).join("")+'</div>';
  }).join("");
}
function render(){
  phone.classList.toggle("playing",!!S.active);
  $(".start").hidden=S.started;
  $$(".stile").forEach(function(b){
    var x=son(b.dataset.id), on=S.active===x;
    b.classList.toggle("on",on); b.setAttribute("aria-pressed",on);
    b.classList.toggle("off",x.etat!=="pret");
    b.querySelector(".snote").textContent=x.etat==="pret"?"":"VIDE";
  });
  Array.prototype.forEach.call(track.children,function(i,k){i.classList.toggle("f",k<S.vol);});
  track.setAttribute("aria-valuenow",S.vol);
}
function wiggle(el){el.classList.remove("wiggle");void el.offsetWidth;el.classList.add("wiggle");}
function quiet(){S.active=null;Lecteur.halt();}

function play(x,el){
  if(x.etat!=="pret"){if(el)wiggle(el);return;}
  if(S.active===x){
    if(Date.now()-partiA<500)return;              // double appui involontaire
    quiet();render();return;
  }
  if(!Lecteur.play(x,S.vol,debutDe(x),niveauDe(x))){if(el)wiggle(el);return;}
  S.active=x;partiA=Date.now();
  render();
}
Lecteur.onFin=function(id){if(S.active&&S.active.id===id){S.active=null;render();if(!sheet.hidden)dessinerReglages();}};
grille.addEventListener("click",function(e){var b=e.target.closest(".stile"); if(b)play(son(b.dataset.id),b);});

/* barre de volume : six marches, jamais zéro */
function setVol(v){
  v=Math.max(MINV,Math.min(MAXV,v)); if(v===S.vol)return;
  S.vol=v; Lecteur.volume(v); ecrirePrefs(); render();
}
var dragging=false;
function volAt(e){var r=track.getBoundingClientRect();setVol(Math.ceil((e.clientX-r.left)/r.width*MAXV));}
track.addEventListener("pointerdown",function(e){dragging=true;try{track.setPointerCapture(e.pointerId);}catch(_){ }volAt(e);});
track.addEventListener("pointermove",function(e){if(dragging)volAt(e);});
["pointerup","pointercancel"].forEach(function(n){track.addEventListener(n,function(){dragging=false;});});
track.addEventListener("keydown",function(e){if(e.key==="ArrowRight"||e.key==="ArrowUp")setVol(S.vol+1);if(e.key==="ArrowLeft"||e.key==="ArrowDown")setVol(S.vol-1);});

/* ---------- accueil ---------- */
function accueil(texteMsg,alerte){
  var n=prets();
  $(".go").hidden=!n;
  $(".importer").hidden=!!n;
  $(".resume").textContent=n+" SONS PRÊTS SUR "+BOUTONS.length;
  msg.textContent=texteMsg||"";
  msg.classList.toggle("alerte",!!alerte);
}
$(".go").addEventListener("click",function(){Lecteur.ouvrir();S.started=true;render();});
$(".home").addEventListener("click",function(){quiet();S.started=false;render();accueil("");});

function compteRendu(r){
  var t=r.ok.length+" son(s) ajouté(s)"+(r.ok.length?" : "+r.ok.join(", ")+".":".");
  if(r.inconnus.length) t+="\nNom non reconnu, fichier ignoré : "+r.inconnus.join(", ")+". Renomme-le comme dans la liste du guide, ou utilise « Fichier » sur la bonne ligne.";
  return t;
}
function lancerAjout(fichiers,depuisPanneau){
  if(!fichiers||!fichiers.length)return;
  quiet();render();
  var zone=depuisPanneau?$(".resultat"):msg;
  zone.textContent="Copie des sons…";
  return ajouter(fichiers,function(i,n){zone.textContent="Copie des sons sur cet appareil : "+i+" / "+n;}).then(function(r){
    var t=compteRendu(r);
    if(depuisPanneau){zone.textContent=t;dessinerReglages();diag();accueil("");}
    else accueil(t,!r.ok.length);
    render();
  },function(e){
    zone.textContent=(e&&e.message)||"Ajout impossible.";
    if(!depuisPanneau)accueil(zone.textContent,true);
  });
}
$$(".fichiers-sons").forEach(function(inp){
  inp.addEventListener("change",function(){var f=Array.prototype.slice.call(inp.files||[]);inp.value="";lancerAjout(f,!!inp.closest(".sheet"));});
});
/* un fichier pour une ligne précise, quel que soit son nom */
$(".fichier-un").addEventListener("change",function(){
  var inp=$(".fichier-un"), f=inp.files&&inp.files[0], x=cible; inp.value=""; cible=null;
  if(!f||!x)return;
  quiet();
  $(".resultat").textContent="Copie de « "+f.name+" »…";
  garder(x,f).then(function(){
    $(".resultat").textContent="« "+f.name+" » est maintenant sur "+x.label+" ("+x.petit+").";
    dessinerReglages();diag();render();accueil("");
  },function(e){$(".resultat").textContent=e.message;});
});

/* ---------- panneau adulte : appui long de 1,2 s sur le cadenas ---------- */
function f1(v){return v.toFixed(1).replace(".",",");}
function diag(){
  var el=Lecteur.courant?Lecteur.els[Lecteur.courant]:null;
  $(".diag").textContent=
     "Application "+VERSION_APP
    +"\nSons prêts : "+prets()+" / "+BOUTONS.length+" ("+(Lecteur.total()/1048576).toFixed(0)+" Mo sur cet appareil)"
    +"\nSans réseau : "+horsLigne
    +"\nVolume réglé par : "+Lecteur.mode+(Lecteur.ctx?" ("+Lecteur.ctx.state+")":"")
    +"\nEn lecture : "+(el&&S.active?S.active.label+" "+S.active.petit+", "+el.currentTime.toFixed(1)+" s":"rien")
    +"\nDernière erreur : "+(Lecteur.erreur||"aucune");
}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function dessinerReglages(){
  $(".reglages").innerHTML=BOUTONS.map(function(x){
    var joue=S.active===x, pret=x.etat==="pret";
    return '<div class="reg" data-id="'+x.id+'"><button class="ecoute" aria-label="Écouter '+x.label+'"'+(pret?"":" disabled")+'>'+(joue?"■":"▶")+'</button>'
      +'<span class="rnom"><b>'+x.label+' · '+x.petit+'</b><small>'+(pret?esc(x.nom||""):"vide, attendu : "+x.fichier)+'</small></span>'
      +'<span class="rval">départ<span class="pm"><button data-k="debut" data-d="-0.1" aria-label="Départ plus tôt">−</button><b>'+f1(debutDe(x))+' s</b><button data-k="debut" data-d="0.1" aria-label="Départ plus tard">+</button></span></span>'
      +'<span class="rval">niveau<span class="pm"><button data-k="niveau" data-d="-0.1" aria-label="Moins fort">−</button><b>'+f1(niveauDe(x))+'</b><button data-k="niveau" data-d="0.1" aria-label="Plus fort">+</button></span></span>'
      +'<span class="rval">fichier<button class="choisir">Fichier</button></span></div>';
  }).join("");
}
$(".reglages").addEventListener("click",function(e){
  var ligne=e.target.closest(".reg"); if(!ligne)return;
  var x=son(ligne.dataset.id), b=e.target.closest("button"); if(!b)return;
  if(b.classList.contains("choisir")){cible=x;$(".fichier-un").click();return;}
  if(b.classList.contains("ecoute")){partiA=0;play(x);dessinerReglages();return;}
  var k=b.dataset.k, v=(k==="debut"?debutDe(x):niveauDe(x))+parseFloat(b.dataset.d);
  v=Math.round((k==="debut"?Math.max(0,v):Math.max(0.3,Math.min(2,v)))*10)/10;
  if(!REGLAGES[x.id])REGLAGES[x.id]={};
  REGLAGES[x.id][k]=v;
  Stock.ecrire("meta","reglages",REGLAGES).catch(function(){});
  if(S.active===x){S.active=null;play(x);}
  dessinerReglages();
});
$(".effacer").addEventListener("click",function(){
  var b=$(".effacer");
  if(Date.now()-effacerT>5000){effacerT=Date.now();b.textContent="Confirmer l'effacement";return;}
  quiet();
  Promise.all([Stock.vider("sons"),Stock.vider("meta")]).then(function(){location.reload();},function(e){b.textContent="Échec : "+e.message;});
});
function openSheet(){adult.classList.remove("holding");sheet.hidden=false;effacerT=0;$(".effacer").textContent="Effacer";$(".resultat").textContent="";dessinerReglages();diag();diagT=setInterval(diag,500);$(".close").focus();}
function cancel(){clearTimeout(holdT);adult.classList.remove("holding");}
adult.innerHTML=ICON.lock;
adult.addEventListener("pointerdown",function(){adult.classList.add("holding");holdT=setTimeout(openSheet,1200);});
["pointerup","pointerleave","pointercancel"].forEach(function(e){adult.addEventListener(e,cancel);});
adult.addEventListener("click",function(e){if(e.detail===0)openSheet();});
phone.addEventListener("contextmenu",function(e){e.preventDefault();});
$(".close").addEventListener("click",function(){sheet.hidden=true;clearInterval(diagT);});

/* ---------- démarrage ---------- */
$(".vbas").innerHTML=svg(64,SPK);
$(".vhaut").innerHTML=svg(64,SPK+'<path d="M40 22q8 10 0 20M48 14q14 18 0 36" stroke-width="5"/>');
$(".goico").innerHTML=ICON.go; $(".impico").innerHTML=ICON.imp;
lirePrefs(); dessiner(); render(); accueil("");

var pret=Stock.ouvrir().then(function(){
  return Stock.lire("meta","reglages");
}).then(function(r){
  REGLAGES=r||{};
  return Promise.all(BOUTONS.map(function(x){
    return Stock.lire("sons",x.id).then(function(v){if(v&&v.donnees){Lecteur.charger(x,v);x.etat="pret";x.nom=v.nom;}});
  }));
}).then(function(){
  render();
  accueil(prets()?"":"Aucun son sur cet appareil pour l'instant. Touche « Ajouter les sons » et choisis tous tes mp3 d'un coup.");
}).catch(function(e){accueil((e&&e.message)||"Stockage indisponible.",true);});

if(/[?&]debug\b/.test(location.search)) window.kraken={Lecteur:Lecteur,S:S,Stock:Stock,ajouter:ajouter,lancerAjout:lancerAjout,cle:cle,pret:pret,boutons:BOUTONS};

if("serviceWorker" in navigator && window.isSecureContext){
  navigator.serviceWorker.register("sw.js").then(function(){return navigator.serviceWorker.ready;})
    .then(function(){horsLigne="oui, l'application est gardée sur l'appareil";},function(e){horsLigne="non : "+e.message;});
}else{
  horsLigne="non ici (il faut une adresse https)";
}
})();
