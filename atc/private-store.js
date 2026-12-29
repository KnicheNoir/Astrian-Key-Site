/* ATC session-scoped personal storage. No persistence until an explicit choice. */
(function(root,factory){
  const create=factory();
  if(typeof module==="object"&&module.exports)module.exports=create;
  else Object.defineProperty(root,"ATCPrivateStore",{value:create(()=>root.localStorage),writable:false,configurable:false});
})(typeof globalThis==="object"?globalThis:this,function(){
  "use strict";
  return function create(getPersistent){
    let mode="temporary", temporary=new Map(), chosen=false;
    const keys=new Set(["aes.apprentice.routes.v1","aes.planchette.locations.v1","aes.planchette.workspaces.v1","aes.apprentice.custom-tools.v1","aes.compass.favorite-views.v1","aes.atc.research-journal.v1","atc.knowledge.demo","atc.workshop"]);
    function key(k){if(!keys.has(k))throw Error("Unknown personal storage key");return k;}
    return Object.freeze({
      get mode(){return mode;},
      select(next){if(chosen)throw Error("Reload to change session mode");if(next!=="temporary"&&next!=="persistent")throw Error("Unknown session mode");chosen=true;mode=next;},
      getItem(k){key(k);return mode==="persistent"?getPersistent().getItem(k):(temporary.has(k)?temporary.get(k):null);},
      setItem(k,v){key(k);if(mode==="persistent")getPersistent().setItem(k,String(v));else temporary.set(k,String(v));},
      removeItem(k){key(k);if(mode==="persistent")getPersistent().removeItem(k);else temporary.delete(k);},
      end(){temporary.clear();mode="temporary";chosen=true;}
    });
  };
});
