// Check primary text pairs in each theme. This is not a full accessibility audit.
const css = require("node:fs").readFileSync("css/tokens.css","utf8");
const tokens = {};
const luminance = hex => hex.match(/../g).reduce((sum,pair,index)=>{
  const n = parseInt(pair,16)/255;
  const linear = n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4;
  return sum + linear * [.2126,.7152,.0722][index];
},0);
for(const block of css.split("@media")[0].split("}").filter(s=>s.trim())){
  for(const [,name,value] of block.matchAll(/--([a-z]+):#([0-9a-f]+);/g)){
    tokens[name]=luminance(value.length===3?value.replace(/./g,c=>c+c):value);
  }
  const check=(fg,bg)=>{
    const a=tokens[fg], b=tokens[bg];
    const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    if(!(ratio>=4.5)) throw Error([fg,bg,ratio].join(" "));
    return ratio;
  };
  const ratios=["paper","surface","wash"].flatMap(bg=>["ink","muted","accent"].map(fg=>check(fg,bg)));
  console.log(block.split("{")[0].trim(),"minimum",Math.min(...ratios,check("white","rust")).toFixed(2));
}
