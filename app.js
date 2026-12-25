/* Kraken Musique : deuxième application, à part de « Musique du match » (qui reste inchangée).
   L'application en ligne ne contient aucun son. Les mp3 sont ajoutés sur chaque appareil,
   choisis tous d'un coup dans Fichiers : chacun va sur le bouton qui porte son nom (liste BOUTONS).
   Geste inchangé : un appui joue, un deuxième appui sur le bouton qui brille arrête,
   un autre bouton remplace le son ; un double appui dans la demi-seconde est ignoré ;
   DÉBUT ramène au départ du morceau, SUIVANT passe au suivant ;
   une seule barre de volume, six marches, qui reste réglée d'un son à l'autre. */
(function(){
"use strict";

var VERSION_APP="kraken-1.4.4";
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
/* La liste définitive : ce qui est prévu sur chaque bouton, dans l'ordre de passage.
   Elle sert de titre par défaut et de pense-bête quand un bouton est vide ; elle n'empêche rien :
   chacun peut mettre ses propres morceaux. */
var PREVU={
  "entree-public":["Roundball Rock","Space Jam","Basketball (Kurtis Blow)"],
  "quart-temps-1":["Sirius"], "quart-temps-2":["Freed From Desire"], "quart-temps-3":["Welcome to the Jungle"], "quart-temps-4":["The Final Countdown"],
  "pause-1":["Seven Nation Army"],
  "mi-temps":["Eye of the Tiger","Celebration","I Like to Move It","RITMO","Shout"],
  "pause-2":["Cupid Shuffle"], "prolongation":["Lose Yourself"],
  "tm-kraken-1":["Get Ready for This"], "tm-kraken-2":["We Will Rock You"], "tm-kraken-3":["Jump Around"], "tm-kraken-4":["Pump Up the Jam"], "tm-kraken-5":["Titanium"],
  "tm-adversaire-1":["Thunderstruck"], "tm-adversaire-2":["Song 2"], "tm-adversaire-3":["Jump (Kris Kross)"], "tm-adversaire-4":["My House"], "tm-adversaire-5":["Sandstorm"],
  "orgue":["Hockey Charge (orgue)"], "hey":["The Hey Song"],
  "victoire":["We Are the Champions","All I Do Is Win"], "defaite":["I Gotta Feeling","Closing Time"],
  "sortie-public":["Uptown Funk","Feel So Close","Don't Stop Believin'"],
  "attaque":["Charge"], "defense":["Defense"], "lets-go":["Let's Go"], "cinq-fautes":["Hit the Road Jack"]
};
/* boutons qui recommencent tout seuls à la fin (réglable bouton par bouton) : les moments longs */
var BOUCLE_DEFAUT={"entree-public":1,"pause-1":1,"mi-temps":1,"pause-2":1,"prolongation":1,"sortie-public":1};
/* ordre de « Tout écouter » : celui d'un match */
var ORDRE=["entree-public","quart-temps-1","attaque","tm-kraken-1","tm-adversaire-1","defense","tm-kraken-2","tm-adversaire-2","pause-1",
  "quart-temps-2","orgue","mi-temps","quart-temps-3","hey","tm-kraken-3","tm-adversaire-3","lets-go","tm-kraken-4","tm-adversaire-4","pause-2",
  "quart-temps-4","cinq-fautes","tm-kraken-5","tm-adversaire-5","prolongation","victoire","defaite","sortie-public"];
var BOUCLES={};
BOUTONS.forEach(function(x,i){x.num=(i<9?"0":"")+(i+1); x.fichier=x.num+"-"+x.id+".mp3"; x.pistes=[]; x.idx=0;});
function pret(x){return x.pistes.length>0;}
function boucle(x){return x.id in BOUCLES?BOUCLES[x.id]:!!BOUCLE_DEFAUT[x.id];}
function nomBouton(x){return x.rang===3||x.rang===4?"TEMPS MORT "+x.petit+" "+x.label:x.label+" · "+x.petit;}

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
  lire:svg(64,'<path d="M18 10 54 32 18 54z" fill="currentColor" stroke="none"/>'),
  pause:svg(64,PICTO.pause),
  suiv:svg(64,'<path d="M10 12 40 32 10 52z" fill="currentColor" stroke="none"/><path d="M49 13v38" stroke-width="8"/>'),
  prec:svg(64,'<path d="M54 12 24 32 54 52z" fill="currentColor" stroke="none"/><path d="M15 13v38" stroke-width="8"/>'),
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
      r.onsuccess=function(){var d=self.db=r.result; d.onclose=function(){if(self.db===d)self.db=null;}; ok();};
      r.onerror=function(){ko(r.error||new Error("Stockage refusé par le navigateur."));};
    });
  },
  /* iOS peut couper le stockage en cours de route (mise en veille, mémoire) : on le rouvre et on recommence, deux fois */
  op:function(m,mode,fn,essai){
    var self=this; essai=essai||0;
    return (this.db?Promise.resolve():this.ouvrir()).then(function(){return self.passe(m,mode,fn,essai<2?8000:30000);}).catch(function(e){
      if(essai>=2||(e&&e.name==="QuotaExceededError")) throw e;
      Lecteur.noter("Stockage relancé : "+((e&&(e.message||e.name))||e));
      try{self.db.close();}catch(_){} self.db=null;
      return self.op(m,mode,fn,essai+1);
    });
  },
  passe:function(m,mode,fn,delai){
    var db=this.db;
    return new Promise(function(ok,ko){
      var h=setTimeout(function(){ko(new Error("stockage sans réponse"));},delai);
      var t=db.transaction(m,mode), q=fn(t.objectStore(m));
      t.oncomplete=function(){clearTimeout(h);ok(q?q.result:undefined);};
      t.onerror=t.onabort=function(){clearTimeout(h);ko(t.error||new Error("Écriture impossible : la place manque peut-être sur l'appareil."));};
    });
  },
  present:function(m,c){return this.op(m,"readonly",function(s){return s.count(c);});},
  lire:function(m,c){return this.op(m,"readonly",function(s){return s.get(c);});},
  ecrire:function(m,c,v){return this.op(m,"readwrite",function(s){return s.put(v,c);});},
  effacer:function(m,c){return this.op(m,"readwrite",function(s){return s.delete(c);});},
  vider:function(m){return this.op(m,"readwrite",function(s){return s.clear();});}
};
function tampon(b){
  if(b.arrayBuffer) return b.arrayBuffer();
  return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(r.result);};r.onerror=function(){ko(r.error);};r.readAsArrayBuffer(b);});
}

/* « 07 - Pause_1.MP3 » → « 07-pause-1 » : sans accent, sans extension, minuscules */
function simple(nom){
  return nom.replace(/\.[a-z0-9]{2,4}$/i,"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
/* Reconnaît le bouton d'après le nom :
   « 07-mi-temps.mp3 »                    → tout le bouton (remplace ce qu'il contient)
   « 07-mi-temps-2-celebration.mp3 »      → 2e morceau du bouton
   « 06-pause-1-seven-nation-army.mp3 »   → 1er morceau du bouton
   Un titre après le nom du bouton n'est accepté que si le fichier commence par le numéro de ce bouton. */
function reconnaitre(nom){
  var s=simple(nom), n=s.replace(/^\d+-/,"");
  var x=BOUTONS.filter(function(b){return b.id===n;})[0];
  if(x) return {x:x,rang:0};
  var m=s.match(/^(\d+)-(.+)$/); if(!m) return null;
  x=BOUTONS.filter(function(b){return +b.num===+m[1]&&m[2].indexOf(b.id+"-")===0;})[0];
  if(!x) return null;
  var r=m[2].slice(x.id.length+1).match(/^([1-9])(?:-|$)/);
  return {x:x,rang:r?+r[1]:1};
}
function titreDe(nom,x,rang){
  var prevus=PREVU[x.id]||[], r=reconnaitre(nom), s=simple(nom);
  if(r&&r.x===x){
    if(!r.rang) return prevus.length===1?prevus[0]:"Mix en un seul fichier";
    var reste=s.replace(/^\d+-/,"").slice(x.id.length+1).replace(/^[1-9]-/,""), cles=reste.split("-");
    for(var i=0;i<prevus.length;i++) if(simple(prevus[i]+".x").replace(/-/g,"").indexOf(cles.join("").slice(0,9))===0) return prevus[i];
    if(reste&&!/^\d$/.test(reste)) return reste.charAt(0).toUpperCase()+reste.slice(1).replace(/-/g," ");
  }
  return nom.replace(/\.[a-z0-9]{2,4}$/i,"").replace(/[\(\[][^\)\]]*(official|video|audio|lyrics|clip|hd|4k)[^\)\]]*[\)\]]/ig,"").replace(/_/g," ").replace(/\s+/g," ").trim()||nom;
}
function typeDe(f){
  if(f.type) return f.type;
  return /\.m4a$/i.test(f.name)?"audio/mp4":"audio/mpeg";
}
function estAudio(f){return /\.(mp3|m4a|aac|wav)$/i.test(f.name)||/^audio\//.test(f.type||"");}

function sauver(){
  var tout={}; BOUTONS.forEach(function(x){if(x.pistes.length)tout[x.id]=x.pistes;});
  return Stock.ecrire("meta","pistes",JSON.parse(JSON.stringify(tout)));
}

/* ---------- mesure d'un morceau : où commence le son, où il finit, quel volume ---------- */
var CIBLE=-13;                       // niveau visé (LUFS), le même pour tous
var LOURD=15*1048576;                // au-delà (vieux mix en un fichier), on ne décode pas : trop de mémoire sur un téléphone
function biquad(c,x,y){
  var a=0,b=0,d=0,e=0;
  for(var i=0;i<x.length;i++){var v=x[i], o=c[0]*v+c[1]*a+c[2]*b-c[3]*d-c[4]*e; b=a;a=v;e=d;d=o;y[i]=o;}
}
function filtresK(sr){                // pondération K de la norme ITU-R BS.1770
  var w=2*Math.PI*1681.97/sr, A=Math.pow(10,4/40), al=Math.sin(w)/(2*0.7072), k=Math.cos(w), q=2*Math.sqrt(A)*al;
  var a0=(A+1)-(A-1)*k+q;
  var h=[A*((A+1)+(A-1)*k+q)/a0,-2*A*((A-1)+(A+1)*k)/a0,A*((A+1)+(A-1)*k-q)/a0,2*((A-1)-(A+1)*k)/a0,((A+1)-(A-1)*k-q)/a0];
  w=2*Math.PI*38.135/sr; al=Math.sin(w)/(2*0.5003); k=Math.cos(w); a0=1+al;
  return [h,[(1+k)/2/a0,-(1+k)/a0,(1+k)/2/a0,-2*k/a0,(1-al)/a0]];
}
function mesurer(buf){
  var AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!AC||buf.byteLength>LOURD) return Promise.resolve(null);
  var c=mesurer.ctx; if(!c){try{c=new AC(1,1,22050);}catch(_){c=new AC(1,1,44100);} mesurer.ctx=c;}      // gardé : un contexte oublié trop tôt ne répond jamais
  return new Promise(function(ok,ko){
    setTimeout(function(){ko(new Error("mesure trop longue"));},15000);
    var p=c.decodeAudioData(buf.slice(0),ok,ko); if(p&&p.catch)p.catch(ko);
  }).then(function(a){
    var sr=a.sampleRate, n=a.length, pas=Math.round(sr*0.02), bloc=Math.round(sr*0.4), nb=Math.floor(n/bloc);
    var en=new Float64Array(nb), crete=0, premier=-1, dernier=-1, K=filtresK(sr), y=new Float32Array(n), z=new Float32Array(n);
    for(var ch=0;ch<a.numberOfChannels;ch++){
      var d=a.getChannelData(ch), i,j,s;
      for(i=0;i+pas<=n;i+=pas){
        s=0; for(j=i;j<i+pas;j++){var v=d[j]; s+=v*v; if(v<0)v=-v; if(v>crete)crete=v;}
        if(s/pas>3.2e-5){ if(premier<0||i<premier)premier=i; if(i>dernier)dernier=i; }   // -45 dB
      }
      biquad(K[0],d,y); biquad(K[1],y,z);
      for(i=0;i<nb;i++){s=0; for(j=i*bloc;j<(i+1)*bloc;j++)s+=z[j]*z[j]; en[i]+=s/bloc;}
    }
    if(a.numberOfChannels===1) for(i=0;i<nb;i++) en[i]*=2;      // un son mono sort sur les deux haut-parleurs
    function moy(seuil){var t=0,k=0; for(var i=0;i<nb;i++) if(en[i]>seuil){t+=en[i];k++;} return k?t/k:0;}
    var m=moy(1.17e-7), L=moy(m/10); if(!L||premier<0) return null;
    var lufs=-0.691+10*Math.log10(L), g=Math.pow(10,(CIBLE-lufs)/20);
    g=Math.min(g,Math.max(1,0.98/crete),2.5);
    if(Math.abs(20*Math.log10(g))<0.8) g=1;
    return {duree:a.duration, debut:premier/sr, fin:(dernier+pas)/sr, auto:Math.round(g*100)/100, lufs:Math.round(lufs*10)/10};
  });
}
function appliquerMesure(p,m){
  p.mesure=true; if(!m) return;
  p.duree=m.duree; p.lufs=m.lufs;
  if(!p.debut&&m.debut>0.12) p.debut=Math.max(0,Math.round((m.debut-0.06)*100)/100);
  if(m.duree-m.fin>0.7) p.fin=Math.round((m.fin+0.3)*100)/100;
  if(p.niveau===1) p.auto=m.auto;                 // un niveau déjà réglé à la main est respecté
}

/* copie un fichier sur l'appareil, relit pour vérifier, mesure, puis le place dans la liste du bouton.
   place : {rang:0} remplace tout, {rang:n} le n-ième morceau, {i:n} remplace une ligne, {} ajoute à la fin */
var compteur=0;
function garder(x,f,place){
  return tampon(f).then(function(buf){
    var uid="p-"+Date.now().toString(36)+"-"+(compteur++)+"-"+Math.random().toString(36).slice(2,6);
    return Stock.ecrire("sons",uid,{nom:f.name,type:typeDe(f),donnees:buf}).then(function(){return Stock.lire("sons",uid);}).then(function(lu){
      if(!lu||!lu.donnees||lu.donnees.byteLength!==buf.byteLength) throw new Error("La copie de « "+f.name+" » est incomplète : la place manque peut-être.");
      var p={uid:uid,nom:f.name,titre:titreDe(f.name,x),debut:0,niveau:1,auto:1,octets:buf.byteLength};
      return mesurer(buf).catch(function(){return null;}).then(function(m){
        appliquerMesure(p,m);
        var avant=x.pistes.slice(), l=x.pistes.slice(), k;
        if(place.rang===0) l=[p];
        else if(place.rang){
          p.rang=place.rang;
          l=l.filter(function(q){return !q.tout;});          // un ancien mix en un fichier laisse la place aux morceaux séparés
          for(k=0;k<l.length&&l[k].rang!==p.rang;k++);
          if(k<l.length) l[k]=p;
          else{for(k=0;k<l.length&&!(l[k].rang>p.rang);k++); l.splice(k,0,p);}
        }
        else if(typeof place.i==="number"){p.rang=l[place.i].rang; l[place.i]=p;}
        else l.push(p);
        if(place.rang===0) p.tout=true;
        avant.forEach(function(q){                             // le même fichier remis : ses réglages restent
          if(q.nom===p.nom&&q.octets===p.octets&&l.indexOf(q)<0){p.debut=q.debut;p.niveau=q.niveau;p.auto=q.auto;p.titre=q.titre;}
        });
        x.pistes=l;
        return sauver().then(function(){
          Lecteur.charger(x);
          return Promise.all(avant.filter(function(q){return l.indexOf(q)<0;}).map(function(q){Lecteur.oublier(q);return Stock.effacer("sons",q.uid);}));
        },function(e){x.pistes=avant; throw e;});
      });
    });
  });
}

/* plusieurs fichiers d'un coup : chacun va sur le bouton de son nom */
function ajouter(fichiers,progres){
  var places=[], inconnus=[];
  Array.prototype.forEach.call(fichiers,function(f){
    var r=estAudio(f)?reconnaitre(f.name):null;
    if(r) places.push([r.x,f,{rang:r.rang}]); else inconnus.push(f.name);
  });
  places.sort(function(a,b){return a[2].rang-b[2].rang;});     // les « tout le bouton » d'abord, puis les morceaux dans l'ordre
  var i=0;
  return places.reduce(function(p,c){
    return p.then(function(){progres(++i,places.length); return garder(c[0],c[1],c[2]);});
  },Promise.resolve()).then(function(){
    durable(); preparer();
    var noms=[]; places.forEach(function(c){var n=nomBouton(c[0]); if(noms.indexOf(n)<0)noms.push(n);});
    return {n:places.length,ok:noms,inconnus:inconnus};
  });
}
function durable(){if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(function(){});}

/* ---------- lecteur. Sur iPhone et iPad, demander à une balise audio d'aller à un endroit précis échoue
   une partie du temps. Les sons sont donc lus depuis la mémoire (Web Audio), où le départ est exact :
   - les premières secondes de chaque morceau (la « tête ») sont préparées d'avance, pour partir sans attendre ;
   - pendant qu'elles jouent, le morceau entier est décodé, puis prend la suite sans coupure.
   Un seul morceau entier est gardé en mémoire à la fois. Un très gros fichier (vieux mix) passe par une balise. ---------- */
var TETE=6, RACCORD=0.03, FREQ=44100;
var Lecteur={
  ctx:null, gain:null, mode:"pas encore ouvert", urls:{}, recents:[], tetes:{}, plein:null, enCours:null, balise:null, rebelles:{},
  courant:null, piste:null, jeton:0, sources:[], minuteur:0, depuis:0, t0:null, base:0, niveau:1,
  erreur:"", onFin:null, onErreur:null, onMuet:null, lanceA:0, deco:null,
  /* L'iPhone coupe parfois la sortie son (veille, appel, Siri, autre appli, Bluetooth) sans la rendre : le contexte
     audio reste alors muet, même s'il se dit en marche. On le remplace à l'appui suivant, dans le geste du doigt. */
  journal:[], essaisB:0, rates:0, finTete:0, vuB:-1, vuBA:0,
  noter:function(t){var d=new Date(); this.erreur=t; this.journal.push(("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)+" "+t); if(this.journal.length>6)this.journal.shift();},
  aRefaire:false, neA:0, echecs:0, coups:0, muet:null, vu:-1, vuA:0,
  ouvrir:function(){
    try{if(navigator.audioSession&&navigator.audioSession.type!=="playback")navigator.audioSession.type="playback";}catch(_){}   // joue même en silencieux
    this.reveiller();
    if(this.ctx&&(this.aRefaire||(this.ctx.state!=="running"&&Date.now()-this.neA>1500))) this.fermer();   // resume() ne suffit pas toujours
    this.aRefaire=false;
    if(!this.ctx&&this.echecs<3){
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC){this.mode="balise audio";}
      else try{
        this.ctx=new AC(); this.gain=this.ctx.createGain(); this.gain.connect(this.ctx.destination);
        this.mode="Web Audio (GainNode)"; this.vu=-1; this.neA=Date.now();
      }catch(e){this.ctx=null;this.mode="balise audio";this.erreur="AudioContext : "+e.message;}
    }
    if(this.ctx&&this.ctx.state!=="running"){try{var p=this.ctx.resume(); if(p&&p.catch)p.catch(function(){});}catch(_){}}
  },
  fermer:function(){
    var c=this.ctx; this.taire(); this.ctx=this.gain=null;
    if(c)try{var p=c.close(); if(p&&p.catch)p.catch(function(){});}catch(_){}
  },
  /* une balise qui joue du silence : sans elle, un iPhone en mode silencieux peut couper tout le son de l'appli */
  reveiller:function(){
    if(!this.muet){
      var n=4000, o=new DataView(new ArrayBuffer(44+n)), mot=function(i,t){for(var k=0;k<t.length;k++)o.setUint8(i+k,t.charCodeAt(k));};
      mot(0,"RIFF"); o.setUint32(4,36+n,true); mot(8,"WAVEfmt "); o.setUint32(16,16,true); o.setUint16(20,1,true); o.setUint16(22,1,true);
      o.setUint32(24,8000,true); o.setUint32(28,8000,true); o.setUint16(32,1,true); o.setUint16(34,8,true); mot(36,"data"); o.setUint32(40,n,true);
      for(var i=0;i<n;i++)o.setUint8(44+i,128);
      this.muet=new Audio(URL.createObjectURL(new Blob([o.buffer],{type:"audio/wav"}))); this.muet.loop=true;
    }
    if(!this.balise){this.balise=new Audio(this.muet.src); this.balise.preload="auto"; try{var q=this.balise.play(); if(q&&q.catch)q.catch(function(){});}catch(_){}}
    if(this.muet.paused)try{var p=this.muet.play(); if(p&&p.catch)p.catch(function(){});}catch(_){}
  },
  /* appelé cinq fois par seconde : l'horloge du contexte n'avance que si le son sort vraiment */
  surveiller:function(){
    var t=Date.now(), c=this.ctx, x=this.courant&&son(this.courant), p=this.piste;
    if(document.hidden){this.vu=-1;return;}
    if(x&&p&&this.t0===null){                                 // on attend le décodage : au-delà de 6 s, on passe par la balise
      if(t-this.lanceA>1200){this.noter("« "+p.titre+" » : pas encore préparé, lecture simple"); this.essaisB=0; this.parBalise(x,p);}
      this.vuA=t; return;
    }
    if(x&&p&&this.t0==="balise"){                             // la balise n'avance pas : on relance le fichier à son début, puis on prévient
      var el=this.balise, ct=el.currentTime;
      if(ct!==this.vuB){this.vuB=ct; if(t>this.vuBA)this.vuBA=t; return;}
      if(t-this.vuBA<1200) return;
      this.essaisB++; this.noter("« "+p.titre+" » bloqué, essai "+this.essaisB);
      if(this.essaisB>1){this.aRefaire=true; if(this.onMuet)this.onMuet(x);return;}
      el.removeAttribute("src"); el.load(); this.parBalise(x,p); return;
    }
    if(x&&p&&this.finTete&&this.pos()>this.finTete-0.45){      // la suite n'est pas décodée à temps : la balise enchaîne
      this.depuis=this.finTete-0.35; this.finTete=0; this.noter("« "+p.titre+" » : suite pas encore prête"); this.taire(); this.parBalise(x,p); return;
    }
    if(!c) return;
    if(c.currentTime!==this.vu){this.vu=c.currentTime;this.vuA=t;if(x&&this.t0!==null&&t-this.lanceA>1000)this.echecs=this.coups=0;return;}
    if(t-this.vuA<500) return;
    if(!x){if(c.state==="running")this.aRefaire=true;return;}  // rien ne joue : on changera de contexte au prochain appui
    this.vuA=t; this.echecs++;
    this.noter("Son coupé par l'appareil ("+c.state+"), essai "+this.echecs);
    if(this.echecs<=1){                                        // on recommence au même endroit avec un contexte neuf
      var ou=this.pos(); this.aRefaire=true; this.play(x,x.idx,S.vol,Math.abs(ou-p.debut)<0.3?undefined:ou);
    }else{                                                     // la balise simple prend la suite ; on retentera la barre orange à l'appui suivant
      this.coups++; this.echecs=this.coups>1?3:0; this.aRefaire=true;
      this.depuis=Math.max(p.debut,this.pos()); this.taire(); this.essaisB=0; this.parBalise(x,p);
    }
  },
  /* le fichier n'est chargé que s'il faut : garder les 38 en mémoire (180 Mo) met l'iPhone en difficulté */
  adresse:function(p){
    var self=this; if(this.urls[p.uid]) return Promise.resolve(this.urls[p.uid]);
    return Stock.lire("sons",p.uid).then(function(v){
      if(!v||!v.donnees) throw new Error("fichier absent de l'appareil");
      if(!self.urls[p.uid]){
        self.urls[p.uid]=URL.createObjectURL(new Blob([v.donnees],{type:v.type})); self.recents.push(p.uid);
        if(self.recents.length>4){var u=self.recents.shift(); if(self.urls[u]){URL.revokeObjectURL(self.urls[u]); delete self.urls[u];}}
      }
      return self.urls[p.uid];
    });
  },
  oublier:function(p){
    if(this.urls[p.uid]){URL.revokeObjectURL(this.urls[p.uid]); delete this.urls[p.uid]; this.recents=this.recents.filter(function(u){return u!==p.uid;});}
    delete this.tetes[p.uid]; if(this.plein&&this.plein.uid===p.uid)this.plein=null;
    Stock.effacer("meta","tete:"+p.uid).catch(function(){});
  },
  charger:function(x){if(this.courant===x.id)this.halt(); x.idx=0;},
  total:function(){var t=0; BOUTONS.forEach(function(x){x.pistes.forEach(function(p){t+=p.octets||0;});}); return t;},
  enMemoire:function(p){return !!this.ctx&&!(p.octets>LOURD)&&!(this.rebelles[p.uid]>1);},

  /* ----- préparation ----- */
  decoder:function(p){                                       // le morceau entier ; un seul décodage à la fois par morceau
    var self=this;
    if(this.plein&&this.plein.uid===p.uid) return Promise.resolve(this.plein.son);
    if(this.enCours&&this.enCours.uid===p.uid) return this.enCours.promesse;
    var e={uid:p.uid};
    e.promesse=Stock.lire("sons",p.uid).then(function(v){
      var OC=window.OfflineAudioContext||window.webkitOfflineAudioContext, c=self.rebelles[p.uid]&&self.ctx&&self.ctx.state!=="closed"?self.ctx:self.deco=self.deco||new OC(2,1,FREQ);   // au deuxième essai, un autre décodeur
      return new Promise(function(ok,ko){
        if(!v||!v.donnees){ko(new Error("fichier absent de l'appareil"));return;}
        var h=setTimeout(function(){self.deco=null; ko(new Error("trop long"));},12000);
        function bon(a){clearTimeout(h);ok(a);} function non(e){clearTimeout(h);ko(e);}
        var q=c.decodeAudioData(v.donnees,bon,non); if(q&&q.catch)q.catch(non);
      });
    }).then(function(a){if(self.enCours===e)self.enCours=null; return a;},function(er){if(self.enCours===e)self.enCours=null; throw er||new Error("décodage impossible");});
    this.enCours=e;
    return e.promesse;
  },
  teteDe:function(p){var t=this.tetes[p.uid]; return t&&Math.abs(t.debut-p.debut)<0.005&&t.fin===(p.fin||0)?t:null;},
  couperTete:function(p,a){
    var fin=Math.min(p.fin||a.duration,a.duration), reste=Math.max(0.05,fin-p.debut), tout=reste<=25, sr=a.sampleRate;
    var de=Math.round(p.debut*sr), n=Math.min(Math.round((tout?reste:TETE)*sr),a.length-de), t={debut:p.debut,fin:p.fin||0,tout:tout,sr:sr,voies:[]};
    if(n<=0) return;
    for(var ch=0;ch<Math.min(2,a.numberOfChannels);ch++){
      var d=a.getChannelData(ch), o=new Int16Array(n);
      for(var i=0;i<n;i++){var v=d[de+i]*32767; o[i]=v>32767?32767:v<-32768?-32768:v;}
      t.voies.push(o);
    }
    this.tetes[p.uid]=t;
    Stock.ecrire("meta","tete:"+p.uid,t).catch(function(){});
  },
  sonDeTete:function(t){
    var b=this.ctx.createBuffer(t.voies.length,t.voies[0].length,t.sr);
    t.voies.forEach(function(o,ch){var d=b.getChannelData(ch); for(var i=0;i<o.length;i++)d[i]=o[i]/32767;});
    return b;
  },
  revoir:function(p){                                        // le départ a changé
    if(this.plein&&this.plein.uid===p.uid) this.couperTete(p,this.plein.son); else preparer();
  },

  /* ----- lecture ----- */
  play:function(x,i,cran,ou){                                // ou : endroit voulu, sinon le départ réglé
    var piste=x.pistes[i]; if(!piste) return false;
    this.ouvrir(); this.couper(); this.lanceA=Date.now(); this.vuA=this.lanceA;
    this.courant=x.id; this.piste=piste; x.idx=i;
    this.base=GAINS[cran]; this.niveau=piste.niveau*piste.auto; this.regler(this.base*this.niveau,true);
    this.depuis=ou===undefined?piste.debut:ou; this.t0=null;
    this.essaisB=this.rates=this.finTete=0;
    if(!this.enMemoire(piste)){this.parBalise(x,piste);return true;}
    var self=this, j=this.jeton, t=this.teteDe(piste), dep=this.depuis;
    if(this.plein&&this.plein.uid!==piste.uid) this.plein=null;         // on libère le précédent avant d'en décoder un autre
    if(this.plein){this.suite(x,this.plein.son,dep,this.ctx.currentTime+0.01);return true;}
    if(t&&Math.abs(t.debut-dep)<0.005){
      this.t0=this.ctx.currentTime+0.01;
      var b=this.sonDeTete(t), n=this.source(b);
      n.s.start(this.t0);
      if(t.tout){n.s.onended=function(){if(self.jeton===j)self.finir(x);};return true;}
      this.finTete=dep+b.duration;
      this.minuteur=setTimeout(function(){                    // morceau aussitôt changé ou arrêté : rien à décoder
        self.entier(x,piste,j,function(a){
          var quand=self.t0+b.duration-RACCORD, now=self.ctx.currentTime;
          if(quand>now+0.02){                                 // fondu très court entre la tête et la suite, qui sont identiques
            n.g.gain.setValueAtTime(1,quand); n.g.gain.linearRampToValueAtTime(0,quand+RACCORD-0.005);
            self.suite(x,a,dep+quand-self.t0,quand,true);
          }else self.suite(x,a,dep+b.duration,now+0.01);
        });
      },600);
      return true;
    }
    this.parBalise(x,piste);                                  // pas encore préparé : la balise part tout de suite, le morceau décodé prendra le relais
    this.minuteur=setTimeout(function(){self.entier(x,piste,j,function(){});},1200);
    return true;
  },
  entier:function(x,p,j,fn){
    var self=this;
    this.decoder(p).then(function(a){
      if(self.jeton!==j) return;
      self.plein={uid:p.uid,son:a};
      if(!self.teteDe(p)) self.couperTete(p,a);
      if(self.t0!=="balise"){fn(a);return;}
      if(!self.ctx||self.ctx.state!=="running"||self.echecs) return;
      var el=self.balise, de=el.currentTime>self.depuis?el.currentTime:self.depuis;
      self.taire(); self.suite(x,a,de,self.ctx.currentTime+0.01);
    }).catch(function(e){
      if(self.jeton!==j) return;
      self.rebelles[p.uid]=(self.rebelles[p.uid]||0)+1; self.noter("Décodage de « "+p.titre+" » : "+((e&&e.message)||e));
      if(self.t0==="balise") return;
      self.depuis=self.pos(); self.taire(); self.t0=null; self.parBalise(x,p);
    });
  },
  source:function(b){
    var s=this.ctx.createBufferSource(), g=this.ctx.createGain(), n={s:s,g:g};
    s.buffer=b; s.connect(g); g.connect(this.gain); this.sources.push(n); return n;
  },
  suite:function(x,a,de,quand,fondu){                         // le morceau entier, à partir de « de », à l'instant « quand »
    this.finTete=0;
    var self=this, j=this.jeton, n=this.source(a), fin=Math.min(this.piste.fin||a.duration,a.duration);
    if(de>=fin) fin=a.duration;                               // curseur placé après la fin utile
    de=Math.max(0,Math.min(de,a.duration-0.05));
    if(fondu){n.g.gain.setValueAtTime(0,quand); n.g.gain.linearRampToValueAtTime(1,quand+RACCORD-0.005);}
    else{this.t0=quand; this.depuis=de;}
    n.s.onended=function(){if(self.jeton===j)self.finir(x);};
    n.s.start(quand,de,Math.max(0.05,fin-de));
  },
  finir:function(x){if(this.courant===x.id&&this.onFin)this.onFin(x);},
  parBalise:function(x,p){
    var self=this, j=this.jeton, el=this.balise, but=this.depuis, essais=0;
    function viser(){if(but>0.05&&Math.abs(el.currentTime-but)>0.3&&essais<5){essais++;try{el.currentTime=but;}catch(_){}}}
    el.onloadedmetadata=viser;
    el.onended=function(){if(self.jeton===j)self.finir(x);};
    el.ontimeupdate=function(){
      if(self.jeton!==j||el.paused) return;
      if(el.currentTime<but-0.5){viser();return;}
      if(p.fin&&but<p.fin&&el.currentTime>=p.fin)self.finir(x);
    };
    this.regler(this.base*this.niveau,true);
    this.t0="balise"; this.vuB=-1; this.vuBA=Date.now()+(this.urls[p.uid]?700:4000);
    function rate(e){
      if(self.jeton!==j||e.name==="AbortError") return;
      self.noter("Lecture de « "+p.titre+" » : "+e.name+" "+e.message);
      if(self.rates<6){self.rates++; setTimeout(function(){if(self.jeton===j&&self.t0==="balise"){el.removeAttribute("src");self.parBalise(x,p);}},60*self.rates);}
      else if(self.onMuet)self.onMuet(x);
    }
    this.adresse(p).then(function(u){
      if(self.jeton!==j) return;
      if(el.src!==u) el.src=u; else if(el.readyState>=1)try{el.currentTime=but;}catch(_){}
      self.vuBA=Date.now()+1500;
      var q=el.play(); if(q&&q.catch)q.catch(rate);
    }).catch(rate);
  },
  pos:function(){                                            // où en est le morceau, depuis le début du fichier
    if(!this.courant) return 0;
    if(this.t0==="balise") return this.balise.currentTime;
    return this.t0===null?this.depuis:this.depuis+Math.max(0,this.ctx.currentTime-this.t0);
  },
  regler:function(g,net){
    if(this.ctx){
      var t=this.ctx.currentTime, p=this.gain.gain;
      p.cancelScheduledValues(t);
      if(net) p.setValueAtTime(g,t); else p.setTargetAtTime(g,t,0.03);
    }
    if(this.balise){try{this.balise.volume=Math.min(1,g);}catch(_){}}
  },
  volume:function(cran){this.base=GAINS[cran]; this.regler(this.base*this.niveau,false);},
  taire:function(){
    this.sources.forEach(function(n){try{n.s.onended=null;n.s.stop();}catch(_){} n.s.disconnect(); n.g.disconnect(); try{n.s.buffer=null;}catch(_){}}); this.sources=[];
    if(this.balise)try{this.balise.pause();}catch(_){}
  },
  couper:function(){this.jeton++; clearTimeout(this.minuteur); this.taire();},
  halt:function(){
    var id=this.courant; this.couper(); this.courant=null; this.piste=null; this.t0=null;
    if(id)son(id).idx=0;                                      // prêt à repartir du premier morceau
  }
};

/* prépare la tête de chaque morceau qui n'en a pas, un par un, et jamais pendant qu'un son joue */
var preparation=null;
function preparer(){
  if(preparation) return preparation;
  function occupe(){return S.active||(Ecoute.ouverte&&!Ecoute.el.paused);}
  function reste(){var l=[]; BOUTONS.forEach(function(x){x.pistes.forEach(function(p){if(p.mesure&&!(p.octets>LOURD)&&!(Lecteur.rebelles[p.uid]>1)&&!Lecteur.teteDe(p))l.push(p);});}); return l;}
  function pas(){
    var l=reste(); if(!l.length||!(window.OfflineAudioContext||window.webkitOfflineAudioContext)) return Promise.resolve();
    var p=l.filter(function(q){return son("attaque").pistes.concat(son("defense").pistes).indexOf(q)>=0;})[0]||l[0];
    return new Promise(function(ok){setTimeout(ok,occupe()?1500:300);}).then(function(){
      if(occupe()) return;
      $(".prepa").textContent="Préparation des sons : encore "+l.length;
      return Lecteur.decoder(p).then(function(a){Lecteur.couperTete(p,a); if(!Lecteur.teteDe(p))Lecteur.rebelles[p.uid]=2;},
        function(e){Lecteur.rebelles[p.uid]=(Lecteur.rebelles[p.uid]||0)+1; Lecteur.noter("Préparation de « "+p.titre+" » : "+((e&&e.message)||e));});
    }).then(pas);
  }
  function fini(){$(".prepa").textContent=""; preparation=null;}
  preparation=pas().then(fini,fini);
  return preparation;
}

/* ---------- état ---------- */
var $=function(q){return document.querySelector(q);}, $$=function(q){return Array.prototype.slice.call(document.querySelectorAll(q));};
var phone=$(".phone"), grille=$(".simple"), track=$(".strack"), msg=$(".msg");
var adult=$(".adult"), sheet=$(".sheet"), holdT, diagT, effacerT=0, cible=null, ouvert="";
var S={started:false,active:null,vol:4}, partiA=0, horsLigne="non demandé";

function lirePrefs(){try{var p=JSON.parse(localStorage.getItem(BASE+"-prefs")||"{}"); if(p.vol>=MINV&&p.vol<=MAXV)S.vol=p.vol;}catch(_){ }}
function ecrirePrefs(){try{localStorage.setItem(BASE+"-prefs",JSON.stringify({vol:S.vol}));}catch(_){ }}
function son(id){return BOUTONS.filter(function(x){return x.id===id;})[0];}
function prets(){return BOUTONS.filter(pret).length;}
function morceaux(){return BOUTONS.reduce(function(n,x){return n+x.pistes.length;},0);}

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
    b.classList.toggle("off",!pret(x));
    b.querySelector(".snote").textContent=!pret(x)?"VIDE":x.pistes.length>1?x.pistes.length+"♪":"";
  });
  var a=S.active, n=a?a.pistes.length:0;
  $(".encours").classList.toggle("vide",!a); $(".encours").classList.toggle("alerte",!a&&!!S.alerte);
  $(".encours b").textContent=a?a.pistes[a.idx].titre:S.alerte||"Touche un bouton";
  $(".encours small").textContent=!a?"":n>1?(a.idx+1)+" / "+n+" · puis "+(a.idx+1<n?a.pistes[a.idx+1].titre:boucle(a)?a.pistes[0].titre:"fin"):boucle(a)?"Recommence tout seul":"S'arrête à la fin";
  $(".prec").hidden=$(".suiv").hidden=!a; $(".suiv").classList.toggle("absent",n<2);   // sa place reste, pour que DÉBUT ne bouge pas
  temps();
  Array.prototype.forEach.call(track.children,function(i,k){i.classList.toggle("f",k<S.vol);});
  track.setAttribute("aria-valuenow",S.vol);
}
/* temps écoulé, compté depuis le début du fichier : c'est la même valeur que le « départ » des réglages */
function temps(){
  var a=S.active, t=$(".temps"), s=a?Math.floor(Lecteur.pos()):0, v=!a?"":Lecteur.t0===null&&Date.now()-Lecteur.lanceA>400?"…":Math.floor(s/60)+":"+(s%60<10?"0":"")+s%60;
  if(t.textContent!==v)t.textContent=v;
}
setInterval(function(){Lecteur.surveiller(); if(S.active)temps();},200);
document.addEventListener("visibilitychange",function(){
  Lecteur.vu=-1; Lecteur.vuA=Date.now()+300;
  if(document.hidden){if(!S.active)Lecteur.aRefaire=true; if(Lecteur.muet)Lecteur.muet.pause(); return;}
  Lecteur.echecs=Lecteur.coups=0;
  if(S.active&&Lecteur.ctx&&Lecteur.ctx.state!=="running")Lecteur.ouvrir();          // reprend, ou la surveillance relance
});
function wiggle(el){el.classList.remove("wiggle");void el.offsetWidth;el.classList.add("wiggle");}
function quiet(){S.active=null;Lecteur.halt();}

function lancer(x,i){                               // joue le i-ème morceau du bouton
  Ecoute.fermer();
  if(!Lecteur.play(x,i,S.vol)) return false;
  S.active=x; S.alerte=""; render(); if(!sheet.hidden)dessinerReglages();
  return true;
}
function play(x,el){
  if(!pret(x)){if(el)wiggle(el);return;}
  if(S.active===x){
    if(Date.now()-partiA<500)return;              // double appui involontaire
    quiet();render();return;
  }
  if(!lancer(x,0)){if(el)wiggle(el);return;}
  partiA=Date.now();
}
function sauter(d){                                 // morceau suivant, dans le bouton qui joue
  var x=S.active; if(!x||x.pistes.length<2)return;
  lancer(x,(x.idx+d+x.pistes.length)%x.pistes.length);
}
$(".suiv").addEventListener("click",function(){sauter(1);});
$(".prec").addEventListener("click",function(){var x=S.active; if(x)lancer(x,x.idx);});      // le morceau en cours, à son début
Lecteur.onFin=function(x){
  if(S.active!==x)return;
  if(x.idx+1<x.pistes.length) lancer(x,x.idx+1);
  else if(boucle(x)) lancer(x,0);
  else{quiet();render();if(!sheet.hidden)dessinerReglages();}
};
Lecteur.onMuet=function(x){                         // jamais un bouton qui brille sans son
  if(S.active!==x)return;
  quiet(); S.alerte="Pas de son : retouche le bouton"; render(); if(!sheet.hidden)dessinerReglages();
};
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

/* ---------- « Tout écouter » : tous les morceaux à la suite, dans l'ordre d'un match.
   Balise à part, volontairement pas branchée sur Web Audio : c'est ce qui donne la meilleure chance
   de continuer écran verrouillé. Le volume est alors celui des boutons du téléphone. ---------- */
function mmss(s){s=Math.round(s||0);var h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+" h "+(m<10?"0":"")+m+" min":m+":"+(s%60<10?"0":"")+s%60);}
function duree(p){return Math.max(0,(p.fin||p.duree||0)-p.debut);}
var Ecoute={
  el:null, liste:[], i:0, ouverte:false,
  ouvrir:function(){
    var self=this; quiet(); render();
    this.liste=[]; ORDRE.forEach(function(id){var x=son(id); x.pistes.forEach(function(p){self.liste.push({x:x,p:p});});});
    if(!this.liste.length)return;
    if(!this.el){
      this.el=new Audio();
      this.el.addEventListener("loadedmetadata",function(){var c=self.liste[self.i]; if(c&&c.p.debut)self.el.currentTime=c.p.debut;});
      this.el.addEventListener("ended",function(){self.aller(self.i+1);});
      this.el.addEventListener("timeupdate",function(){var c=self.liste[self.i]; if(c&&!self.el.paused&&!self.el.seeking&&self.el.currentTime<c.p.debut-0.5&&self.essais++<5){self.el.currentTime=c.p.debut;return;} if(c&&c.p.fin&&!self.el.paused&&self.el.currentTime>=c.p.fin)self.aller(self.i+1);});
      this.el.addEventListener("play",function(){self.dessiner();});
      this.el.addEventListener("pause",function(){self.dessiner();});
    }
    if(navigator.audioSession){try{navigator.audioSession.type="playback";}catch(_){}}
    this.ouverte=true; $(".tout").hidden=false;
    var c=0; $(".tliste").innerHTML=this.liste.map(function(e,k){
      c+=duree(e.p);
      return '<button data-k="'+k+'" style="--tb:'+COULEURS[e.x.couleur][1]+'"><i>'+(k+1)+'</i><span><b>'+esc(e.p.titre)+'</b><small>'+nomBouton(e.x)+'</small></span><em>'+(duree(e.p)?mmss(duree(e.p)):"")+'</em></button>';
    }).join("");
    $(".ttotal").textContent=this.liste.length+" morceaux"+(c?" · "+mmss(c):"");
    if("mediaSession" in navigator) [["nexttrack",1],["previoustrack",-1]].forEach(function(a){try{navigator.mediaSession.setActionHandler(a[0],function(){self.aller(self.i+a[1]);});}catch(_){}});
    this.aller(0);
  },
  aller:function(i){
    if(!this.ouverte)return;
    if(i>=this.liste.length){this.el.pause();this.i=0;this.poser();return;}      // fini : on s'arrête là
    this.i=Math.max(0,i); this.poser();
    this.jouer();
  },
  jouer:function(){
    var self=this, i=this.i, c=this.liste[i];
    function go(){var p=self.el.play(); if(p&&p.catch)p.catch(function(e){if(e.name!=="AbortError")Lecteur.noter("Tout écouter : "+e.message);});}
    if(Lecteur.urls[c.p.uid]) go();
    else{if(!this.el.src)go(); Lecteur.adresse(c.p).then(function(){if(self.ouverte&&self.i===i){self.placer();go();}},function(e){Lecteur.noter("Tout écouter : "+e.message);});}
    var s=this.liste[i+1]; if(s)setTimeout(function(){if(self.ouverte&&self.i===i)Lecteur.adresse(s.p).catch(function(){});},3000);   // le suivant est prêt d'avance
  },
  placer:function(){
    var c=this.liste[this.i], u=Lecteur.urls[c.p.uid]; if(!u) return;
    if(this.el.src!==u)this.el.src=u; else this.el.currentTime=c.p.debut;
  },
  poser:function(){
    var c=this.liste[this.i];
    this.essais=0; this.placer();
    try{this.el.volume=Math.min(1,c.p.niveau*c.p.auto);}catch(_){}
    if("mediaSession" in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:c.p.titre,artist:nomBouton(c.x),album:"Kraken Musique"});
    this.dessiner();
    var b=$('.tliste [data-k="'+this.i+'"]'); if(b)b.scrollIntoView({block:"nearest"});
  },
  pause:function(){if(this.el.paused){var p=this.el.play();if(p&&p.catch)p.catch(function(){});}else this.el.pause();},
  dessiner:function(){
    var self=this; $$(".tliste button").forEach(function(b){b.classList.toggle("la",+b.dataset.k===self.i);});
    $(".tpause").innerHTML=this.el.paused?ICON.lire:ICON.pause; $(".tpause").setAttribute("aria-label",this.el.paused?"Reprendre":"Pause");
  },
  fermer:function(){
    if(!this.ouverte)return; this.ouverte=false; this.el.pause(); $(".tout").hidden=true;
    if("mediaSession" in navigator){["nexttrack","previoustrack"].forEach(function(a){try{navigator.mediaSession.setActionHandler(a,null);}catch(_){}}); navigator.mediaSession.metadata=null;}
  }
};
$(".ecouter-tout").addEventListener("click",function(){Ecoute.ouvrir();});
$(".tliste").addEventListener("click",function(e){var b=e.target.closest("button"); if(b)Ecoute.aller(+b.dataset.k);});
$(".tprec").addEventListener("click",function(){Ecoute.aller(Ecoute.i-1);});
$(".tsuiv").addEventListener("click",function(){Ecoute.aller(Ecoute.i+1);});
$(".tpause").addEventListener("click",function(){Ecoute.pause();});
$(".tfermer").addEventListener("click",function(){Ecoute.fermer();});

/* ---------- accueil ---------- */
function accueil(texteMsg,alerte){
  var n=prets();
  $(".go").hidden=$(".ecouter-tout").hidden=!n;
  $(".importer").hidden=!!n;
  $(".resume").textContent=n+" BOUTONS PRÊTS SUR "+BOUTONS.length;
  msg.textContent=texteMsg||"";
  msg.classList.toggle("alerte",!!alerte);
}
$(".go").addEventListener("click",function(){Lecteur.ouvrir();S.started=true;render();});
$(".home").addEventListener("click",function(){quiet();S.started=false;render();accueil("");});

function compteRendu(r){
  var t=r.n+" morceau(x) ajouté(s)"+(r.ok.length?" sur : "+r.ok.join(", ")+".":".");
  if(r.inconnus.length) t+="\nNom non reconnu, fichier ignoré : "+r.inconnus.join(", ")+". Dans la liste ci-dessous (cadenas), touche « Ajouter un morceau » sur le bouton voulu : là, n'importe quel nom convient.";
  return t;
}
function lancerAjout(fichiers,depuisPanneau){
  if(!fichiers||!fichiers.length)return;
  quiet();render();
  var zone=depuisPanneau?$(".resultat"):msg;
  zone.textContent="Copie des sons…";
  return ajouter(fichiers,function(i,n){zone.textContent="Copie et mesure des sons : "+i+" / "+n;}).then(function(r){
    var t=compteRendu(r);
    if(depuisPanneau){zone.textContent=t;dessinerReglages();diag();accueil("");}
    else accueil(t,!r.n);
    render();
  },function(e){
    zone.textContent=(e&&e.message)||"Ajout impossible.";
    if(!depuisPanneau)accueil(zone.textContent,true);
    render();if(depuisPanneau)dessinerReglages();
  });
}
$$(".fichiers-sons").forEach(function(inp){
  inp.addEventListener("change",function(){var f=Array.prototype.slice.call(inp.files||[]);inp.value="";lancerAjout(f,!!inp.closest(".sheet"));});
});
/* un ou plusieurs fichiers pour une ligne précise, quel que soit leur nom */
$(".fichier-un").addEventListener("change",function(){
  var inp=$(".fichier-un"), f=Array.prototype.slice.call(inp.files||[]).filter(estAudio), c=cible; inp.value=""; cible=null;
  if(!c)return;
  if(!f.length){$(".resultat").textContent="Ce fichier n'est pas un son que l'appli sait lire (.mp3 ou .m4a).";return;}
  if(typeof c.i==="number")f=f.slice(0,1);
  quiet();render();
  $(".resultat").textContent="Copie et mesure…";
  f.reduce(function(p,un){return p.then(function(){return garder(c.x,un,typeof c.i==="number"?{i:c.i}:{});});},Promise.resolve()).then(function(){
    durable(); preparer();
    $(".resultat").textContent=f.map(function(u){return "« "+u.name+" »";}).join(", ")+" : sur "+nomBouton(c.x)+".";
    dessinerReglages();diag();render();accueil("");
  },function(e){$(".resultat").textContent=e.message;dessinerReglages();render();});
});

/* ---------- panneau adulte : appui long de 1,2 s sur le cadenas ---------- */
function f1(v){return v.toFixed(1).replace(".",",");}
function diag(){
  var a=S.active, ici=Lecteur.pos();
  $(".diag").textContent=
     "Application "+VERSION_APP
    +"\nBoutons prêts : "+prets()+" / "+BOUTONS.length+", "+morceaux()+" morceaux ("+(Lecteur.total()/1048576).toFixed(0)+" Mo sur cet appareil)"
    +"\nSans réseau : "+horsLigne
    +"\nVolume réglé par : "+Lecteur.mode+(Lecteur.ctx?" ("+Lecteur.ctx.state+")":"")
    +"\nEn lecture : "+(a?a.pistes[a.idx].titre+", "+ici.toFixed(1)+" s":"rien")
    +"\nSons préparés : "+Object.keys(Lecteur.tetes).length+" / "+morceaux()
    +(Lecteur.t0==="balise"?" · lecture simple":"")
    +"\nIncidents : "+(Lecteur.journal.length?"\n"+Lecteur.journal.join("\n"):Lecteur.erreur||"aucun");
  var c=$(".position"); if(c&&a&&!c.matches(":active")){c.max=a.pistes[a.idx].duree||1;c.value=ici;$(".positxt").textContent=mmss(ici);}
}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function pm(k,d,t,l){return '<button data-k="'+k+'" data-d="'+d+'" aria-label="'+l+'">'+t+'</button>';}
function dessinerReglages(){
  $(".reglages").innerHTML=ORDRE_LISTE.map(function(x){
    var h='<div class="carte" data-id="'+x.id+'" style="--tc:'+COULEURS[x.couleur][0]+'"><div class="ctete"><b>'+x.num+' · '+nomBouton(x)+'</b>'
      +(pret(x)?'<button class="bcl" aria-pressed="'+boucle(x)+'">Boucle : '+(boucle(x)?"oui":"non")+'</button>':'')+'</div>';
    x.pistes.forEach(function(p,i){
      var joue=S.active===x&&x.idx===i, det=ouvert===p.uid;
      h+='<div class="reg" data-i="'+i+'"><button class="ecoute" aria-label="'+(joue?"Arrêter ":"Écouter ")+esc(p.titre)+'">'+(joue?"■":"▶")+'</button>'
        +'<span class="rnom"><b>'+(x.pistes.length>1?(i+1)+". ":"")+esc(p.titre)+'</b><small>'+(duree(p)?mmss(duree(p))+" · ":"")+esc(p.nom||"")+'</small></span>'
        +'<button class="det" aria-expanded="'+det+'">'+(det?"Fermer":"Régler")+'</button>';
      if(det){
        h+='<label class="rval">titre<input class="titre-un" type="text" maxlength="60" value="'+esc(p.titre)+'"></label>';
        if(joue)h+='<span class="rval"><span class="positxt">0:00</span><input class="position" type="range" min="0" max="1" step="0.1" value="0" aria-label="Avancer dans le morceau"></span>'
          +'<button class="ici">Faire commencer ici</button>';
        else h+='<span class="aide">Touche ▶ pour avancer dans le morceau et choisir le départ à l\'oreille.</span>';
        h+='<span class="rval">départ<span class="pm">'+pm("debut",-1,"−1","Départ 1 seconde plus tôt")+pm("debut",-0.1,"−","Départ un peu plus tôt")+'<b>'+f1(p.debut)+' s</b>'+pm("debut",0.1,"+","Départ un peu plus tard")+pm("debut",1,"+1","Départ 1 seconde plus tard")+'</span></span>'
          +'<span class="rval">niveau<span class="pm">'+pm("niveau",-0.1,"−","Moins fort")+'<b>'+f1(p.niveau)+'</b>'+pm("niveau",0.1,"+","Plus fort")+'</span></span>'
          +'<span class="actions">'+(x.pistes.length>1?'<button class="monter"'+(i?"":" disabled")+'>Monter</button><button class="descendre"'+(i<x.pistes.length-1?"":" disabled")+'>Descendre</button>':'')
          +'<button class="choisir">Remplacer</button><button class="retirer">Retirer</button></span>';
      }
      h+='</div>';
    });
    if(!pret(x)) h+='<p class="aide">Vide. Prévu : '+esc((PREVU[x.id]||[]).join(", "))+'. Nom attendu : '+x.fichier+'</p>';
    return h+'<button class="plus">+ Ajouter un morceau</button></div>';
  }).join("");
}
var ORDRE_LISTE=BOUTONS;                          // le mode éditeur suit les numéros des boutons
function noter(){sauver().catch(function(e){$(".resultat").textContent="Réglage non enregistré : "+e.message;});}
$(".reglages").addEventListener("click",function(e){
  var carte=e.target.closest(".carte"), b=e.target.closest("button"); if(!carte||!b)return;
  var x=son(carte.dataset.id), l=e.target.closest(".reg"), i=l?+l.dataset.i:-1, p=x.pistes[i];
  function est(c){return b.classList.contains(c);}
  if(est("plus")||est("choisir")){cible=est("plus")?{x:x}:{x:x,i:i};var inp=$(".fichier-un");inp.multiple=est("plus");inp.click();return;}
  if(est("bcl")){BOUCLES[x.id]=!boucle(x);Stock.ecrire("meta","boucles",BOUCLES).catch(function(){});render();dessinerReglages();return;}
  if(est("ecoute")){if(S.active===x&&x.idx===i){quiet();render();}else{lancer(x,i);}dessinerReglages();return;}
  if(est("det")){ouvert=ouvert===p.uid?"":p.uid;dessinerReglages();return;}
  if(est("ici")){p.debut=Math.round(Lecteur.pos()*10)/10;noter();Lecteur.revoir(p);lancer(x,i);return;}
  if(est("retirer")){
    if(!b.dataset.sur){b.dataset.sur="1";b.textContent="Confirmer";return;}
    quiet();x.pistes.splice(i,1);
    sauver().then(function(){Lecteur.charger(x);Lecteur.oublier(p);return Stock.effacer("sons",p.uid);}).then(function(){render();accueil("");dessinerReglages();},function(er){$(".resultat").textContent=er.message;});
    return;
  }
  if(est("monter")||est("descendre")){
    quiet();var j=i+(est("monter")?-1:1);x.pistes[i]=x.pistes[j];x.pistes[j]=p;
    x.pistes.forEach(function(q,k){q.rang=k+1;delete q.tout;});
    noter();Lecteur.charger(x);render();dessinerReglages();return;
  }
  var k=b.dataset.k; if(!k)return;
  var v=p[k]+parseFloat(b.dataset.d), joue=S.active===x&&x.idx===i;
  p[k]=Math.round((k==="debut"?Math.max(0,v):Math.max(0.3,Math.min(2,v)))*10)/10;
  noter();
  if(k==="debut")Lecteur.revoir(p);
  if(joue&&k==="debut")lancer(x,i);
  else if(joue){Lecteur.niveau=p.niveau*p.auto;Lecteur.volume(S.vol);}
  dessinerReglages();
});
$(".reglages").addEventListener("input",function(e){
  if(e.target.classList.contains("position")&&S.active){Lecteur.play(S.active,S.active.idx,S.vol,+e.target.value);$(".positxt").textContent=mmss(+e.target.value);}
});
$(".reglages").addEventListener("change",function(e){
  if(!e.target.classList.contains("titre-un"))return;
  var p=son(e.target.closest(".carte").dataset.id).pistes[+e.target.closest(".reg").dataset.i], t=e.target.value.trim();
  if(t){p.titre=t;noter();render();e.target.closest(".reg").querySelector(".rnom b").textContent=t;}
});
$(".effacer").addEventListener("click",function(){
  var b=$(".effacer");
  if(Date.now()-effacerT>5000){effacerT=Date.now();b.textContent="Confirmer l'effacement";return;}
  quiet();
  Promise.all([Stock.vider("sons"),Stock.vider("meta")]).then(function(){location.reload();},function(e){b.textContent="Échec : "+e.message;});
});
function openSheet(){adult.classList.remove("holding");sheet.hidden=false;effacerT=0;$(".effacer").textContent="Effacer";$(".resultat").textContent="";ouvert="";dessinerReglages();diag();diagT=setInterval(diag,500);$(".sheet .box").scrollTop=0;$(".close").focus();}
function cancel(){clearTimeout(holdT);adult.classList.remove("holding");}
adult.innerHTML=ICON.lock;
adult.addEventListener("pointerdown",function(){adult.classList.add("holding");holdT=setTimeout(openSheet,1200);});
["pointerup","pointerleave","pointercancel"].forEach(function(e){adult.addEventListener(e,cancel);});
adult.addEventListener("click",function(e){if(e.detail===0)openSheet();});
phone.addEventListener("contextmenu",function(e){e.preventDefault();});
$$(".close").forEach(function(b){b.addEventListener("click",function(){sheet.hidden=true;clearInterval(diagT);});});

/* ---------- démarrage ---------- */
$(".vbas").innerHTML=svg(64,SPK);
$(".vhaut").innerHTML=svg(64,SPK+'<path d="M40 22q8 10 0 20M48 14q14 18 0 36" stroke-width="5"/>');
$(".goico").innerHTML=ICON.go; $(".toutico").innerHTML=ICON.lire;
$$(".suiv,.tsuiv").forEach(function(b){b.insertAdjacentHTML("beforeend",ICON.suiv);}); $$(".prec,.tprec").forEach(function(b){b.insertAdjacentHTML("afterbegin",ICON.prec);}); $(".impico").innerHTML=ICON.imp;
lirePrefs(); dessiner(); render(); accueil("");

/* Première ouverture après la version 1.2 : chaque son déjà présent devient le premier morceau de son bouton,
   avec son départ et son niveau. Rien n'est recopié ni effacé. */
function reprendre(reglages){
  var trouve=false;
  return Promise.all(BOUTONS.map(function(x){
    return Stock.lire("sons",x.id).then(function(v){
      if(!v||!v.donnees)return;
      var r=reglages[x.id]||{}; trouve=true;
      x.pistes=[{uid:x.id,nom:v.nom,titre:titreDe(v.nom||"",x),debut:r.debut||0,niveau:r.niveau||1,auto:1,octets:v.donnees.byteLength,tout:true}];
    });
  })).then(function(){return trouve?sauver():null;});
}
/* mesure en arrière-plan les morceaux jamais mesurés, un par un, et jamais pendant qu'un son joue */
function mesurerLeReste(){
  var x=null,p=null;
  BOUTONS.forEach(function(b){b.pistes.forEach(function(q){if(!p&&!q.mesure){p=q;x=b;}});});
  if(!p)return Promise.resolve();
  function attendre(){return new Promise(function(ok){(function voir(){
    if(S.active||(Ecoute.ouverte&&!Ecoute.el.paused))setTimeout(voir,2000);else ok();})();});}
  return attendre().then(function(){return Stock.lire("sons",p.uid);}).then(function(v){return v?mesurer(v.donnees):null;}).catch(function(){return null;})
    .then(function(m){
      if(x.pistes.indexOf(p)>=0){appliquerMesure(p,m);}
      p.mesure=true; return sauver().catch(function(){});
    }).then(mesurerLeReste);
}
var demarrage=Stock.ouvrir().then(function(){
  return Promise.all([Stock.lire("meta","pistes"),Stock.lire("meta","reglages"),Stock.lire("meta","boucles")]);
}).then(function(m){
  BOUCLES=m[2]||{};
  if(!m[0]) return reprendre(m[1]||{});
  BOUTONS.forEach(function(x){
    x.pistes=m[0][x.id]||[];
    x.pistes.forEach(function(p){if(p.duree>60)p.titre=p.titre.replace(/ \(refrain\)$/,"");});   // morceaux entiers depuis les sons v3
  });
}).then(function(){
  return Promise.all(BOUTONS.map(function(x){
    return Promise.all(x.pistes.map(function(p){
      return Stock.present("sons",p.uid).then(function(n){p.la=n>0;return Stock.lire("meta","tete:"+p.uid);}).then(function(t){if(t)Lecteur.tetes[p.uid]=t;});
    })).then(function(){x.pistes=x.pistes.filter(function(p){var la=p.la; delete p.la; return la;}); Lecteur.charger(x);});
  }));
}).then(function(){
  render();
  accueil(prets()?"":"Aucun son sur cet appareil pour l'instant. Touche « Ajouter les sons » et choisis tous tes mp3 d'un coup.");
  mesurerLeReste().then(preparer);
}).catch(function(e){accueil((e&&e.message)||"Stockage indisponible.",true);});

if(/[?&]debug\b/.test(location.search)) window.kraken={preparer:preparer,Lecteur:Lecteur,S:S,Stock:Stock,Ecoute:Ecoute,lancerAjout:lancerAjout,reconnaitre:reconnaitre,titreDe:titreDe,demarrage:demarrage,boutons:BOUTONS};

if("serviceWorker" in navigator && window.isSecureContext){
  navigator.serviceWorker.register("sw.js").then(function(){return navigator.serviceWorker.ready;})
    .then(function(){horsLigne="oui, l'application est gardée sur l'appareil";},function(e){horsLigne="non : "+e.message;});
}else{
  horsLigne="non ici (il faut une adresse https)";
}
})();
