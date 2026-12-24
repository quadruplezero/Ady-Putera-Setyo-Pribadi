// Ikon: Prof. Cicak di depan ledakan tabrakan.
const d=[...Array(28)].map((_,i)=>{const r=i%2?118:172,a=i*Math.PI/14;return(i?'L':'M')+(130+r*Math.cos(a)).toFixed(0)+' '+(135+r*Math.sin(a)).toFixed(0)}).join('');
module.exports={mimik:'gosong',latar:'#ff8a3c',penuh:'-14 -14 288 288',depan:'-85 -72 430 430',belakang:`<path d="${d}z" fill="#ffe48a"/>`};
