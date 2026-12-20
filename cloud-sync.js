(()=>{'use strict';
const URL='https://jdpwmypxkyusacnkibdc.supabase.co';
const KEY='sb_publishable_iDt6JOoNixDFRnBO5FChig_CV7hCPFr';
const $=id=>document.getElementById(id);
let client=null,user=null,timer=null,busy=false,suppress=false;
const status=(msg,kind='notice')=>{const el=$('cloudSyncStatus');if(el){el.className=kind;el.textContent=msg}};
const buttons=()=>{if($('cloudSignIn'))$('cloudSignIn').hidden=!!user;if($('cloudSignUp'))$('cloudSignUp').hidden=!!user;if($('cloudResend'))$('cloudResend').hidden=!!user;if($('cloudSignOut'))$('cloudSignOut').hidden=!user;$('cloudEmail').disabled=!!user;$('cloudPassword').disabled=!!user};
let queuedPayload=null;
async function push(data){
 if(!client||!user)return;
 queuedPayload=JSON.parse(JSON.stringify(data));
 if(busy)return;
 busy=true;status('Sincronizando cambios…');
 try{
  while(queuedPayload){
   const payload=queuedPayload;queuedPayload=null;
   const {error}=await client.from('teacher_data').upsert({owner_id:user.id,payload,updated_at:new Date().toISOString(),revision:2},{onConflict:'owner_id'});
   if(error)throw error;
  }
  status('Sincronizado. Tus datos están guardados en la nube.','success');
 }catch(e){status('No se pudo sincronizar: '+(e.message||'Error de conexión')+'. Tus datos siguen guardados en este dispositivo.','notice')}
 finally{busy=false;if(queuedPayload){const latest=queuedPayload;queuedPayload=null;push(latest)}}
}
function scheduleSave(data){if(suppress||!user)return;clearTimeout(timer);const snapshot=JSON.parse(JSON.stringify(data));timer=setTimeout(()=>push(snapshot),900)}
async function connectSession(session){
 user=session?.user||null;buttons();
 if(!user){status('No has iniciado sesión. Los datos siguen guardándose localmente.');return}
 status('Comprobando tus datos en la nube…');
 try{
  const {data,error}=await client.from('teacher_data').select('payload,updated_at').eq('owner_id',user.id).maybeSingle();
  if(error)throw error;
  if(data&&data.payload&&Array.isArray(data.payload.courses)){
   const local=window.AulaNotasApp.getData();
   const localHasData=Array.isArray(local?.courses)&&local.courses.length>0;
   const cloudHasData=data.payload.courses.length>0;
   if(localHasData&&cloudHasData){
    status('Hay datos locales y en la nube. Se conservaron los del dispositivo para evitar sobrescribir calificaciones. Descarga un respaldo antes de elegir cómo conciliarlos.','notice');
    // No sobrescribir automáticamente ninguno de los dos conjuntos mientras exista conflicto.
   }else if(!localHasData&&cloudHasData){
    suppress=true;window.AulaNotasApp.setData(data.payload);suppress=false;
    status('Se recuperaron los datos guardados en la nube.','success');
   }else{
    await push(local);
   }
  }else{
   await push(window.AulaNotasApp.getData());
  }
 }catch(e){suppress=false;status('No se pudo cargar la nube: '+(e.message||'Error')+'. No se modificaron tus datos locales.','notice')}
}
async function init(){
 if(!window.supabase||!window.supabase.createClient){status('No se pudo cargar el módulo de conexión. Revisa tu internet y recarga.');return}
 client=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const {data}=await client.auth.getSession();
 await connectSession(data.session);
 client.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>connectSession(session),0)});
 $('cloudSignUp').onclick=async()=>{
  const email=$('cloudEmail').value.trim(),password=$('cloudPassword').value;
  if(!email||password.length<8){status('Escribe un correo válido y una contraseña de al menos 8 caracteres.');return}
  status('Creando tu cuenta…');
  const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:'https://innovagenciacreativa-crypto.github.io/aulanotas/'}});
  if(error){status('No se pudo crear la cuenta: '+error.message);return}
  if(data.session){await connectSession(data.session)}else{status('Cuenta creada. Revisa tu correo y confirma el registro; luego inicia sesión aquí.','success')}
 };
 $('cloudResend').onclick=async()=>{
  const email=$('cloudEmail').value.trim();
  if(!email){status('Escribe el correo con el que creaste tu cuenta.');return}
  status('Enviando un nuevo enlace de confirmación…');
  const {error}=await client.auth.resend({type:'signup',email,options:{emailRedirectTo:'https://innovagenciacreativa-crypto.github.io/aulanotas/'}});
  if(error){status('No se pudo reenviar el enlace: '+error.message);return}
  status('Enlace enviado. Revisa tu correo y abre el mensaje más reciente.','success');
 };
 $('cloudSignIn').onclick=async()=>{
  const email=$('cloudEmail').value.trim(),password=$('cloudPassword').value;
  if(!email||!password){status('Completa correo y contraseña.');return}
  status('Iniciando sesión…');
  const {data,error}=await client.auth.signInWithPassword({email,password});
  if(error){status('No se pudo iniciar sesión: '+error.message);return}
  await connectSession(data.session);
 };
 $('cloudSignOut').onclick=async()=>{const {error}=await client.auth.signOut();if(error)status('No se pudo cerrar sesión: '+error.message);else{user=null;buttons();status('Sesión cerrada. Los datos locales permanecen en este dispositivo.')}};
}
window.AulaNotasCloud={scheduleSave};
init();
})();