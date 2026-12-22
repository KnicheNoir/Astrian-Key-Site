"use strict";
(function(g){
 const routes=Object.freeze({campus:"../institute/index.html",atc:"../atc/index.html",workboard:"../institute/workboard.html",changelog:"../institute/changelog.html",founding:"../atc/founding-preview.html"});
 function route(value){return typeof value==="string"&&Object.hasOwn(routes,value)?routes[value]:null;}
 function boot(app){if(!app||typeof app.ready!=="function")return false;try{app.ready();if(typeof app.expand==="function")app.expand();return true;}catch{return false;}}
 const api={route,boot};if(typeof module!=="undefined")module.exports=api;
 if(typeof document==="undefined")return;
 const app=g.Telegram?.WebApp;
 const available=boot(app);
 document.getElementById("environment").textContent=available?"Telegram bridge available · public preview, no identity verification":"Browser preview · no Telegram bridge";
 const target=route(new URLSearchParams(g.location.search).get("tgWebAppStartParam"));
 if(target){const a=document.getElementById("suggested");a.href=target;a.hidden=false;}
})(globalThis);
