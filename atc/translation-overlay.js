(function translationCore(g){
"use strict";
const books=new Set("Gen Exod Lev Num Deut Josh Judg 1Sam 2Sam 1Kgs 2Kgs Isa Jer Ezek Hos Joel Amos Obad Jonah Mic Nahum Hab Zeph Hag Zech Mal Ps Prov Job Song Ruth Lam Eccl Esth Dan Ezra Neh 1Chr 2Chr".replace("Nahum","Nah").split(" "));
function idOK(id){return typeof id==="string"&&/^[A-Za-z0-9]+\.[1-9]\d*\.[1-9]\d*$/.test(id)&&books.has(id.split(".")[0]);}
function textField(value,name,max=500){if(typeof value!=="string"||!value.trim()||value.length>max)throw Error("Invalid "+name);return value;}
function validate(input){
 if(!input||input.schema!=="atc.translation-alignment/1")throw Error("Unsupported translation schema");
 const s=input.edition;if(!s||typeof s!=="object")throw Error("Edition metadata required");
 const edition={title:textField(s.title,"title"),language:textField(s.language,"language",32),credit:textField(s.credit,"credit"),license:textField(s.license,"license"),sourceURL:textField(s.sourceURL,"source URL",2000),revision:textField(s.revision,"revision"),versification:textField(s.versification,"versification")};
 if(!/^https?:\/\/[^/\s]+(?:\/|$)/i.test(edition.sourceURL))throw Error("Source URL must be HTTP(S)");
 if(!Array.isArray(input.rows)||!input.rows.length||input.rows.length>40000)throw Error("Expected 1–40000 alignment rows");
 const index=new Map(),refs=new Set();
 for(const r of input.rows){
  if(!r||!idOK(r.target))throw Error("Invalid Hebrew target coordinate");
  const sourceRef=textField(r.sourceRef,"translation reference");
  if(sourceRef!==sourceRef.trim()||/[\u0000-\u001f\u007f]/.test(sourceRef))throw Error("Noncanonical translation reference");
  const sourceKey=sourceRef.normalize("NFKC").replace(/\s+/gu," ").toLowerCase();
  if(index.has(r.target))throw Error("Duplicate Hebrew target "+r.target);
  if(refs.has(sourceKey))throw Error("Duplicate translation reference "+sourceRef);
  if(!["reviewed","proposed"].includes(r.alignment))throw Error("Explicit reviewed or proposed alignment required");
  const row={target:r.target,sourceRef,alignment:r.alignment,text:textField(r.text,"translation text",30000),note:r.note===undefined?"":textField(r.note,"alignment note",3000)};
  if(r.target!==sourceRef&&r.alignment==="reviewed"&&!row.note)throw Error("Nonidentical reviewed coordinates require an alignment note");
  refs.add(sourceKey);index.set(row.target,Object.freeze(row));
 }
 const lookup=Object.freeze({get:id=>index.get(id),has:id=>index.has(id),size:index.size});
 return Object.freeze({edition:Object.freeze(edition),index:lookup});
}
function coverage(model,rows){
 const found=[],proposed=[],missing=[],seen=new Set();
 for(const r of rows){const id=r[0];if(!idOK(id)||seen.has(id))throw Error("Invalid or duplicate Hebrew selection coordinate");seen.add(id);const t=model.index.get(id);if(!t)missing.push(id);else if(t.alignment==="proposed")proposed.push(t);else found.push(t);}
 return {reviewed:found,proposed,missing,selected:seen.size};
}
function evidence(model,rows,sources,identity){
 const c=coverage(model,rows);
 return {schema:"atc.translation-observation/1",edition:model.edition,identity,hebrewSources:sources,selected:c.selected,reviewed:c.reviewed,proposed:c.proposed,missing:c.missing,qualification:"Imported alignment assertions; reviewed is a supplier label, not independent semantic or manuscript verification."};
}
g.ATCTranslation=Object.freeze({validate,coverage,evidence,idOK});if(typeof module!=="undefined")module.exports=g.ATCTranslation;
})(globalThis);
