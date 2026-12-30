// Local checkpoint transport. Integrity is not authentication.
export async function seal(payload){
 const body=JSON.stringify(payload);
 if(typeof body!=="string"||new TextEncoder().encode(body).length>32768)throw Error("Invalid or oversized payload");
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(body));
 return {schema:"aes.local-checkpoint/1",body,sha256:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("")};
}
export async function open(envelope){
 if(!envelope||envelope.schema!=="aes.local-checkpoint/1"||typeof envelope.body!=="string"||new TextEncoder().encode(envelope.body).length>32768)throw Error("Invalid checkpoint");
 const payload=JSON.parse(envelope.body);
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(envelope.body));
 const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 if(hash!==envelope.sha256)throw Error("Checkpoint checksum mismatch");
 return payload;
}
