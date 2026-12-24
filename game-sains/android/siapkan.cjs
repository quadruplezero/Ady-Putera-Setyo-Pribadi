// Menyiapkan aset aplikasi: HTML mandiri dengan font tertanam, dan ikon dari gambar Prof. Cicak.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const [out,game]=process.argv.slice(2).map(p=>path.resolve(p)),src=fs.readFileSync(game+'/index.html','utf8');
// Tiap game boleh punya android/ikon.cjs sendiri
const I={mimik:'biasa',latar:'#ffc933',penuh:'14 -4 222 222',depan:'-42 -66 334 334',belakang:'',...(fs.existsSync(game+'/android/ikon.cjs')?require(game+'/android/ikon.cjs'):{})};
const font=[500,700,800].map(w=>`@font-face{font-family:"Baloo 2";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,`font/baloo-2-latin-${w}-normal.woff2`)).toString('base64')}) format("woff2")}`).join('\n');
const link=/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/;
if(!link.test(src))throw Error('Tautan font tidak ditemukan');
const html=src.replace(link,()=>`<style>${font}\nbody{user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;overscroll-behavior:none}</style>`);
if(/(src|href)="https?:/.test(html))throw Error('Masih ada berkas dari internet');
fs.mkdirSync(out+'/assets',{recursive:true});fs.writeFileSync(out+'/assets/index.html',html);
const svg=eval('('+src.match(/const cicak=(m=>\{[\s\S]*?<\/svg>`\});/)[1]+')')(I.mimik).replace(/<svg[^>]*>/,t=>t+I.belakang);
(async()=>{const b=await chromium.launch(),p=await b.newPage();
// kotak = bagian gambar yang mengisi seluruh ikon, supaya badan terpotong oleh tepi ikon
const ikon=async(dir,nama,px,kotak,latar)=>{await p.setViewportSize({width:px,height:px});await p.setContent(`<body style="margin:0"><div style="width:${px}px;height:${px}px;overflow:hidden;${latar?'background:'+I.latar+';border-radius:22%':''}">${svg.replace('viewBox="0 0 260 270"',`viewBox="${kotak}" width="${px}" height="${px}"`)}</div></body>`);fs.mkdirSync(`${out}/res/${dir}`,{recursive:true});await p.screenshot({path:`${out}/res/${dir}/${nama}.png`,omitBackground:true})};
for(const[d,k]of[['mdpi',1],['hdpi',1.5],['xhdpi',2],['xxhdpi',3],['xxxhdpi',4]]){await ikon('mipmap-'+d,'ic_launcher',48*k,I.penuh,true);await ikon('mipmap-'+d,'ic_depan',108*k,I.depan,false)}
await b.close()})();
