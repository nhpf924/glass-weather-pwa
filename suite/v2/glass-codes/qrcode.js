/* Glass QR — local QR encoder, no network needed.
   Byte mode (UTF-8), error-correction level M, versions 1-10
   (up to 213 bytes). Written for Project Glass. */
(function (global) {
"use strict";
var TOTAL = [0,26,44,70,100,134,172,196,242,292,346];
var EC_PER_BLOCK = [0,10,16,26,18,24,16,18,22,22,26];
var BLOCKS = [0,1,1,1,2,2,4,4,4,5,5];
var ALIGN = [null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
var REMAINDER = [0,0,7,7,7,7,7,0,0,0,0];

/* GF(256) with primitive polynomial x^8+x^4+x^3+x^2+1 */
var EXP = new Array(512), LOG = new Array(256);
(function(){var x=1;for(var i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&0x100)x^=0x11d;}
 for(var j=255;j<512;j++)EXP[j]=EXP[j-255];})();
function gfMul(a,b){return (a&&b)?EXP[LOG[a]+LOG[b]]:0;}

function rsDivisor(deg){
  var result=[];for(var i=0;i<deg-1;i++)result.push(0);result.push(1);
  var root=1;
  for(var i=0;i<deg;i++){
    for(var j=0;j<result.length;j++){
      result[j]=gfMul(result[j],root);
      if(j+1<result.length)result[j]^=result[j+1];
    }
    root=gfMul(root,2);
  }
  return result;
}
function rsRemainder(data,div){
  var result=div.map(function(){return 0;});
  data.forEach(function(b){
    var factor=b^result.shift();
    result.push(0);
    div.forEach(function(coef,i){result[i]^=gfMul(coef,factor);});
  });
  return result;
}

function utf8(str){
  var out=[];
  for(var i=0;i<str.length;i++){
    var c=str.codePointAt(i); if(c>0xffff)i++;
    if(c<0x80)out.push(c);
    else if(c<0x800)out.push(0xc0|(c>>6),0x80|(c&63));
    else if(c<0x10000)out.push(0xe0|(c>>12),0x80|((c>>6)&63),0x80|(c&63));
    else out.push(0xf0|(c>>18),0x80|((c>>12)&63),0x80|((c>>6)&63),0x80|(c&63));
  }
  return out;
}

function dataCodewords(bytes,version){
  var dataCw=TOTAL[version]-EC_PER_BLOCK[version]*BLOCKS[version];
  var capBits=dataCw*8, bits=[];
  function push(val,len){for(var i=len-1;i>=0;i--)bits.push((val>>>i)&1);}
  push(4,4);                       /* byte mode */
  push(bytes.length,version<10?8:16);
  bytes.forEach(function(b){push(b,8);});
  if(bits.length>capBits)throw new Error("Too much text for QR");
  push(0,Math.min(4,capBits-bits.length));       /* terminator */
  while(bits.length%8)bits.push(0);
  var pads=[0xec,0x11],pi=0;
  while(bits.length<capBits){push(pads[pi++%2],8);}
  var out=[];
  for(var i=0;i<bits.length;i+=8){
    var b=0;for(var j=0;j<8;j++)b=(b<<1)|bits[i+j];out.push(b);
  }
  return out;
}

function interleave(data,version){
  var blocks=BLOCKS[version],ecLen=EC_PER_BLOCK[version];
  var shortLen=Math.floor(TOTAL[version]/blocks);
  var longCount=TOTAL[version]%blocks;
  var div=rsDivisor(ecLen),blockData=[],blockEc=[],k=0;
  for(var i=0;i<blocks;i++){
    var datLen=shortLen-ecLen+(i>=blocks-longCount?1:0);
    var block=data.slice(k,k+datLen);k+=datLen;
    blockData.push(block);blockEc.push(rsRemainder(block,div));
  }
  var out=[],maxLen=Math.max.apply(null,blockData.map(function(b){return b.length;}));
  for(var i=0;i<maxLen;i++)blockData.forEach(function(b){if(i<b.length)out.push(b[i]);});
  for(var i=0;i<ecLen;i++)blockEc.forEach(function(b){out.push(b[i]);});
  return out;
}

function encode(text){
  var bytes=utf8(String(text)),version=0;
  for(var v=1;v<=10;v++){
    var cap=(TOTAL[v]-EC_PER_BLOCK[v]*BLOCKS[v])*8;
    if(4+(v<10?8:16)+bytes.length*8<=cap){version=v;break;}
  }
  if(!version)throw new Error("Too much text for QR (max about 213 characters)");
  var codewords=interleave(dataCodewords(bytes,version),version);
  var size=version*4+17;
  var mod=[],fn=[];
  for(var y=0;y<size;y++){mod.push(new Array(size).fill(0));fn.push(new Array(size).fill(false));}
  function set(x,y,dark){if(x>=0&&x<size&&y>=0&&y<size){mod[y][x]=dark?1:0;fn[y][x]=true;}}
  /* timing */
  for(var i=0;i<size;i++){set(i,6,i%2===0);set(6,i,i%2===0);}
  /* finders + separators */
  function finder(cx,cy){
    for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){
      var d=Math.max(Math.abs(dx),Math.abs(dy));
      set(cx+dx,cy+dy,d!==2&&d!==4);
    }
  }
  finder(3,3);finder(size-4,3);finder(3,size-4);
  /* alignment */
  var centers=ALIGN[version];
  centers.forEach(function(cy){centers.forEach(function(cx){
    if((cx===6&&cy===6)||(cx===6&&cy===size-7)||(cx===size-7&&cy===6))return;
    for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)
      set(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
  });});
  /* reserve format info + dark module */
  for(var i=0;i<9;i++){if(!fn[8][i])set(i,8,false);if(!fn[i][8])set(8,i,false);}
  for(var i=0;i<8;i++){set(size-1-i,8,false);set(8,size-1-i,false);}
  set(8,size-8,true);
  /* version info */
  if(version>=7){
    var rem=version;
    for(var i=0;i<12;i++)rem=(rem<<1)^(((rem>>>11)&1)*0x1f25);
    var vbits=(version<<12)|rem;
    for(var i=0;i<18;i++){
      var bit=((vbits>>>i)&1)!==0;
      set(size-11+i%3,Math.floor(i/3),bit);
      set(Math.floor(i/3),size-11+i%3,bit);
    }
  }
  /* data placement (unmasked), remembering data positions */
  var bits=[];
  codewords.forEach(function(b){for(var i=7;i>=0;i--)bits.push((b>>>i)&1);});
  for(var i=0;i<REMAINDER[version];i++)bits.push(0);
  var dataPos=[],bi=0;
  for(var right=size-1;right>=1;right-=2){
    if(right===6)right=5;
    for(var vert=0;vert<size;vert++){
      for(var j=0;j<2;j++){
        var x=right-j;
        var upward=((right+1)&2)===0;
        var y=upward?size-1-vert:vert;
        if(!fn[y][x]){mod[y][x]=bi<bits.length?bits[bi++]:0;dataPos.push([x,y]);}
      }
    }
  }
  function maskBit(mask,x,y){
    switch(mask){
      case 0:return (x+y)%2===0;
      case 1:return y%2===0;
      case 2:return x%3===0;
      case 3:return (x+y)%3===0;
      case 4:return (Math.floor(y/2)+Math.floor(x/3))%2===0;
      case 5:return (x*y)%2+(x*y)%3===0;
      case 6:return ((x*y)%2+(x*y)%3)%2===0;
      default:return ((x+y)%2+(x*y)%3)%2===0;
    }
  }
  function drawFormat(mask){
    var data=mask; /* EC level M = 00 */
    var rem=data;
    for(var i=0;i<10;i++)rem=(rem<<1)^(((rem>>>9)&1)*0x537);
    var bits15=((data<<10)|rem)^0x5412;
    function bit(i){return ((bits15>>>i)&1)!==0;}
    for(var i=0;i<=5;i++)set(8,i,bit(i));
    set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));
    for(var i=9;i<15;i++)set(14-i,8,bit(i));
    for(var i=0;i<8;i++)set(size-1-i,8,bit(i));
    for(var i=8;i<15;i++)set(8,size-15+i,bit(i));
    set(8,size-8,true);
  }
  function penalty(){
    var score=0,x,y,run,runColor;
    function linePenalty(get){
      var s=0;run=1;runColor=get(0);
      for(var i=1;i<size;i++){
        if(get(i)===runColor)run++;
        else{if(run>=5)s+=run-2;run=1;runColor=get(i);}
      }
      if(run>=5)s+=run-2;
      return s;
    }
    for(y=0;y<size;y++)score+=linePenalty((function(yy){return function(i){return mod[yy][i];};})(y));
    for(x=0;x<size;x++)score+=linePenalty((function(xx){return function(i){return mod[i][xx];};})(x));
    for(y=0;y<size-1;y++)for(x=0;x<size-1;x++)
      if(mod[y][x]===mod[y][x+1]&&mod[y][x]===mod[y+1][x]&&mod[y][x]===mod[y+1][x+1])score+=3;
    var patA=[1,0,1,1,1,0,1,0,0,0,0],patB=[0,0,0,0,1,0,1,1,1,0,1];
    function patPenalty(get){
      var s=0;
      for(var i=0;i+11<=size;i++){
        var a=true,b=true;
        for(var j=0;j<11;j++){if(get(i+j)!==patA[j])a=false;if(get(i+j)!==patB[j])b=false;}
        if(a||b)s+=40;
      }
      return s;
    }
    for(y=0;y<size;y++)score+=patPenalty((function(yy){return function(i){return mod[yy][i];};})(y));
    for(x=0;x<size;x++)score+=patPenalty((function(xx){return function(i){return mod[i][xx];};})(x));
    var dark=0;mod.forEach(function(row){row.forEach(function(c){dark+=c;});});
    var total=size*size,per=dark*100/total;
    score+=Math.floor(Math.abs(per-50)/5)*10;
    return score;
  }
  var best=null,bestScore=Infinity;
  for(var mask=0;mask<8;mask++){
    dataPos.forEach(function(p){if(maskBit(mask,p[0],p[1]))mod[p[1]][p[0]]^=1;});
    drawFormat(mask);
    var s=penalty();
    if(s<bestScore){bestScore=s;best={mask:mask,modules:mod.map(function(r){return r.slice();})};}
    dataPos.forEach(function(p){if(maskBit(mask,p[0],p[1]))mod[p[1]][p[0]]^=1;});
  }
  return {version:version,size:size,mask:best.mask,modules:best.modules};
}

function toCanvas(text,opts){
  opts=opts||{};
  var qr=encode(text),margin=opts.margin==null?2:opts.margin;
  var scale=opts.scale||8;
  var canvas=opts.canvas||document.createElement("canvas");
  var dim=(qr.size+margin*2)*scale;
  canvas.width=dim;canvas.height=dim;
  canvas.style.width=(opts.width||280)+"px";canvas.style.height=(opts.width||280)+"px";
  canvas.style.imageRendering="pixelated";canvas.style.background="#fff";
  canvas.style.borderRadius="12px";
  var ctx=canvas.getContext("2d");
  ctx.fillStyle="#fff";ctx.fillRect(0,0,dim,dim);
  ctx.fillStyle="#000";
  for(var y=0;y<qr.size;y++)for(var x=0;x<qr.size;x++)
    if(qr.modules[y][x])ctx.fillRect((x+margin)*scale,(y+margin)*scale,scale,scale);
  return canvas;
}

var api={encode:encode,toCanvas:toCanvas};
global.GlassQR=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
