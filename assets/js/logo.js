// Only remove the connected matte. Enclosed white lettering stays opaque.
export function cutMatte(p,w,h,mode){
 const corners=[0,w-1,w*(h-1),w*h-1];
 const rgb=i=>Array.from(p.subarray(i*4,i*4+3));
 const distance=(i,c)=>Math.max(...c.map((v,k)=>Math.abs(v-p[i*4+k])));
 const base=mode==='white'?[255,255,255]:rgb(corners[0]);
 if(mode==='auto'&&(Math.min(...base)<223||corners.some(i=>p[i*4+3]<250||distance(i,base)>22)))return false;
 const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
 let end=0,changed=0;
 function visit(i){
  if(seen[i])return;
  seen[i]=1;
  const a=i*4+3,d=Math.max(Math.abs(p[a-3]-base[0]),Math.abs(p[a-2]-base[1]),Math.abs(p[a-1]-base[2]));
  if(p[a]&&d>48)return;
  if(p[a]){
   changed++;
   p[a]=Math.round(p[a]*Math.max(0,d-28)/20);
  }
  queue[end++]=i;
 }
 for(let x=0;x<w;x++){visit(x);visit(w*(h-1)+x)}
 for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1)}
 for(let j=0;j<end;j++){
  const i=queue[j];
  if(i%w)visit(i-1);
  if(i%w<w-1)visit(i+1);
  if(i>=w)visit(i-w);
  if(i<w*(h-1))visit(i+w);
 }
 return changed>0&&end<w*h*.99;
}
export async function cleanLogo(file,mode){
 if(mode==='original')return file;
 const img=await createImageBitmap(file);
 const canvas=document.createElement('canvas'),scale=Math.min(1,1280/Math.max(img.width,img.height));
 const w=canvas.width=Math.max(1,Math.round(img.width*scale)),h=canvas.height=Math.max(1,Math.round(img.height*scale));
 const ctx=canvas.getContext('2d');
 ctx.drawImage(img,0,0,w,h);img.close();
 const pixels=ctx.getImageData(0,0,w,h);
 if(!cutMatte(pixels.data,w,h,mode))return file;
 ctx.putImageData(pixels,0,0);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!blob)throw Error('Could not export logo');
 return new File([blob],'club-logo.png',{type:blob.type});
}
export function logoEditor(input,pick,view){
 const box=document.createElement('div');
 box.innerHTML='<label class="field">Logo background<select><option value="auto">Auto · light background</option><option value="white">Remove white</option><option value="solid">Remove solid edge colour</option><option value="original">Keep original</option></select></label><button type="button" class="btn secondary">Clean current logo</button> <small role="status"></small>';
 pick.closest('label')?.after(box);
 if(!box.isConnected)pick.after(box);
 const select=box.querySelector('select'),note=box.querySelector('small');
 if(!view){view=document.createElement('img');view.alt='Logo preview';box.prepend(view)}
 view.style.cssText='display:block;width:100%;height:130px;object-fit:contain;background:linear-gradient(90deg,#10233d 50%,#8094aa 50%);border-radius:12px;margin:10px 0';
 let job,version=0,remote=false;
 function preview(src){view.style.display=src?'block':'none';view.hidden=!src;if(src)view.src=src;else view.removeAttribute('src')}
 function update(){
  const id=++version,file=pick.files[0],url=input.value.trim(),mode=select.value;
  remote=!file&&/^https?:\/\//i.test(url)&&mode!=='original';
  note.textContent='';
  if(!file&&!remote){job=null;preview(/^https?:\/\//i.test(url)?url:'');return}
  note.textContent='Preparing preview…';
  job=(async()=>{
   try{
    let source=file;
    if(!source){
     const response=await fetch(url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(12000)});
     if(!response.ok)throw Error();
     source=await response.blob();
    }
    if(!/^image\/(png|jpeg|webp)$/.test(source.type)||source.size>5242880)throw Error();
    const result=await cleanLogo(source,mode);
    const reader=new FileReader();
    reader.onload=()=>{if(version===id)preview(reader.result)};
    reader.readAsDataURL(result);
    if(version===id)note.textContent=result===source?'Original retained':'Background removed · check before publishing';
    return result===source&&!file?null:result;
   }catch{
    if(version===id){preview('');note.textContent='Upload a local PNG, JPG or WebP under 5 MB or choose Keep original.'}
    return false;
   }
  })();
 }
 pick.onchange=update;
 input.oninput=()=>{pick.value='';version++;job=null;note.textContent='';preview(/^https?:\/\//i.test(input.value)?input.value:'')};
 select.onchange=box.querySelector('button').onclick=update;
 input.oninput();
 return async()=>{const id=version,result=await job;if(id!==version||result===false)throw Error('Check the logo preview before saving.');return result};
}
