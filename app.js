(function(){
'use strict';
var KEY='aqualoop_planner_v1';
var CR=['Market demand','Technical feasibility','Profit potential','Uniqueness','Fit with our skills'];
var STG=['Idea generation','Screening','Concept development','Commercial feasibility','Product development','Test marketing','Commercialization'];
var FIN=['Cost of materials and production','Company pricing objectives (profit, share, survival)','Fit with the rest of the marketing mix','Brand image and positioning','Warranty and after-sales cost'];
var FEX=['Customer demand and willingness to pay','Competitor prices and offers','Economic conditions (inflation, exchange rates)','Taxes, duties and regulations','Reseller and retailer margins'];
var DIST={direct:['Direct','Sell through our own website and pop-ups. Higher margin and full customer data, but we handle shipping and reach is smaller.'],indirect:['Indirect','Sell through retailers and online marketplaces. Wider reach, but resellers take a margin and we control less.'],dual:['Dual','Use both channels. Broadest reach, but needs careful pricing to avoid channel conflict.']};
function def(){return{ideas:[
 {id:1,name:'AquaLoop UV bottle',desc:'Self-cleaning bottle that sterilises water with UV-C light',s:[9,7,8,8,7]},
 {id:2,name:'Solar clip-on cap',desc:'Solar-charged cap that reminds you to drink',s:[6,8,5,5,8]},
 {id:3,name:'Subscription filters',desc:'Monthly refill filters for any bottle',s:[7,9,6,3,9]}],
 w:[5,4,5,3,3],stage:2,pr:{price:29,comp:35,cost:11,fixed:12000},f:{},dist:'dual',next:4}}
var S;
try{S=JSON.parse(localStorage.getItem(KEY))||def()}catch(e){S=def()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function $(i){return document.getElementById(i)}
function esc(t){return String(t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function num(v){v=parseFloat(v);return isFinite(v)&&v>=0?v:0}
function total(i){var sw=0,t=0;S.w.forEach(function(w,k){sw+=w;t+=w*i.s[k]});return sw?t/(sw*10)*100:0}
function ranked(){return S.ideas.slice().sort(function(a,b){return total(b)-total(a)})}
function money(n){return '$'+n.toFixed(2)}

var editId=null;
function renderIdeas(){
 $('ideaList').innerHTML=S.ideas.length?S.ideas.map(function(i){return '<div class="card"><b>'+esc(i.name)+'</b><p>'+esc(i.desc||'No description')+'</p><div class="row"><button class="sm ghost" data-ed="'+i.id+'">Edit</button><button class="sm danger" data-del="'+i.id+'">Delete</button></div></div>'}).join(''):'<p class="note">No ideas yet. Add your first one above.</p>';
}
$('ideaForm').addEventListener('submit',function(e){
 e.preventDefault();var n=$('iName').value.trim(),d=$('iDesc').value.trim();if(!n)return;
 if(editId){S.ideas.forEach(function(i){if(i.id===editId){i.name=n;i.desc=d}})}
 else S.ideas.push({id:S.next++,name:n,desc:d,s:[5,5,5,5,5]});
 cancelEdit();save();all();
});
function cancelEdit(){editId=null;$('ideaForm').reset();$('iSave').textContent='Add idea';$('iCancel').hidden=true}
$('iCancel').onclick=cancelEdit;
$('ideaList').addEventListener('click',function(e){
 var t=e.target,ed=t.getAttribute('data-ed'),dl=t.getAttribute('data-del');
 if(ed){var i=S.ideas.filter(function(x){return x.id==ed})[0];editId=i.id;$('iName').value=i.name;$('iDesc').value=i.desc;$('iSave').textContent='Save changes';$('iCancel').hidden=false;$('iName').focus()}
 if(dl&&confirm('Delete this idea?')){S.ideas=S.ideas.filter(function(x){return x.id!=dl});save();all()}
});

function renderRank(){
 var r=ranked();
 $('ranking').innerHTML=r.length?r.map(function(i,k){var t=total(i);return '<div class="rank"><b>#'+(k+1)+'</b><span class="nm">'+esc(i.name)+'</span><span class="meter"><i style="width:'+t+'%"></i></span><span>'+t.toFixed(0)+'%</span></div>'}).join(''):'';
}
function renderScore(){
 var h='<tr><th>Idea</th>'+CR.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr><tr><th>Weight (1–5)</th>'+S.w.map(function(w,k){return '<td><input type="number" min="1" max="5" value="'+w+'" data-w="'+k+'" aria-label="Weight for '+CR[k]+'"></td>'}).join('')+'</tr>';
 S.ideas.forEach(function(i){h+='<tr><td>'+esc(i.name)+'</td>'+i.s.map(function(v,k){return '<td><input type="number" min="1" max="10" value="'+v+'" data-i="'+i.id+'" data-k="'+k+'" aria-label="'+esc(i.name)+' '+CR[k]+'"></td>'}).join('')+'</tr>'});
 $('scoreTable').innerHTML=h;renderRank();
}
$('scoreTable').addEventListener('change',function(e){
 var t=e.target,v=Math.min(t.hasAttribute('data-w')?5:10,Math.max(1,num(t.value)||1));t.value=v;
 if(t.hasAttribute('data-w'))S.w[+t.getAttribute('data-w')]=v;
 else S.ideas.forEach(function(i){if(i.id==t.getAttribute('data-i'))i.s[+t.getAttribute('data-k')]=v});
 save();renderRank();renderSummary();
});

function renderStages(){
 $('stageList').innerHTML=STG.map(function(s,k){return '<li class="'+(k<S.stage?'done':k===S.stage?'cur':'')+'"><button data-st="'+k+'">'+(k<S.stage?'✓ ':'')+(k+1)+'. '+s+'</button></li>'}).join('');
 $('barFill').style.width=((S.stage+1)/STG.length*100)+'%';
}
$('stageList').addEventListener('click',function(e){var k=e.target.getAttribute('data-st');if(k!==null){S.stage=+k;save();renderStages();renderSummary()}});

function calc(){var p=S.pr,m=p.price-p.cost;return{m:m,pct:p.price?m/p.price*100:0,diff:p.comp?(p.price-p.comp)/p.comp*100:0,bep:m>0?Math.ceil(p.fixed/m):null}}
function renderPricing(){
 var c=calc(),p=S.pr,v;
 if(!p.comp)v='Enter a competitor price to compare.';
 else if(c.diff<-1)v='You are '+Math.abs(c.diff).toFixed(0)+'% cheaper than the competitor: good for winning share, check the margin.';
 else if(c.diff>1)v='You are '+c.diff.toFixed(0)+'% more expensive than the competitor: you need clear extra value to justify it.';
 else v='Your price matches the competitor.';
 if(c.m<=0)v+=' Warning: your price does not cover unit cost.';
 $('priceOut').innerHTML='<div class="stat"><span>Profit per unit</span><b>'+money(c.m)+'</b></div><div class="stat"><span>Margin</span><b>'+c.pct.toFixed(1)+'%</b></div><div class="stat"><span>Vs competitor</span><b>'+(c.diff>0?'+':'')+c.diff.toFixed(1)+'%</b></div><div class="stat"><span>Break-even units</span><b>'+(c.bep===null?'n/a':c.bep.toLocaleString())+'</b></div><div class="stat verdict">'+v+'</div>';
 renderChart();
}
[['price','price'],['comp','comp'],['cost','cost'],['fixed','fixed']].forEach(function(a){
 $(a[0]).value=S.pr[a[1]];
 $(a[0]).addEventListener('input',function(){S.pr[a[1]]=num(this.value);save();renderPricing();renderSummary()});
});

function renderChart(){
 var p=S.pr,c=calc(),W=600,H=300,L=55,B=30,T=15,R=15;
 var mx=c.bep?c.bep*2:1000,rev=p.price*mx,tc=p.fixed+p.cost*mx,my=Math.max(rev,tc,1);
 function X(u){return L+u/mx*(W-L-R)}function Y(d){return H-B-d/my*(H-B-T)}
 function line(a,b,col,dash){return '<line x1="'+X(0)+'" y1="'+Y(a)+'" x2="'+X(mx)+'" y2="'+Y(b)+'" stroke="'+col+'" stroke-width="2.5" '+(dash?'stroke-dasharray="6 4"':'')+'/>'}
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Break-even chart"><line x1="'+L+'" y1="'+(H-B)+'" x2="'+(W-R)+'" y2="'+(H-B)+'" stroke="#888"/><line x1="'+L+'" y1="'+T+'" x2="'+L+'" y2="'+(H-B)+'" stroke="#888"/>';
 s+=line(0,rev,'#0a8f8f')+line(p.fixed,tc,'#c2410c')+line(p.fixed,p.fixed,'#888',1);
 s+='<text x="'+L+'" y="'+(H-10)+'">0</text><text x="'+(W-R-60)+'" y="'+(H-10)+'">'+Math.round(mx).toLocaleString()+' units</text><text x="2" y="'+(T+8)+'">$'+Math.round(my).toLocaleString()+'</text>';
 if(c.bep)s+='<circle cx="'+X(c.bep)+'" cy="'+Y(c.bep*p.price)+'" r="6" fill="#facc15" stroke="#000"/><text x="'+(X(c.bep)-40)+'" y="'+(Y(c.bep*p.price)-12)+'">Break-even: '+c.bep.toLocaleString()+'</text>';
 s+='</svg><p class="note"><b style="color:#0a8f8f">Revenue</b> · <b style="color:#c2410c">Total cost</b> · <span>Fixed cost (dashed)</span>'+(c.bep?'':' · No break-even: raise the price above unit cost.')+'</p>';
 $('chart').innerHTML=s;
}

function renderFactors(){
 function mk(list,pre){return list.map(function(t,k){var id=pre+k;return '<label class="chk"><input type="checkbox" data-f="'+id+'"'+(S.f[id]?' checked':'')+'>'+t+'</label>'}).join('')}
 $('fIn').innerHTML=mk(FIN,'i');$('fEx').innerHTML=mk(FEX,'e');fCount();
}
function fCount(){var n=Object.keys(S.f).filter(function(k){return S.f[k]}).length;$('fCount').textContent=n+' of '+(FIN.length+FEX.length)+' factors considered.'}
$('factors').addEventListener('change',function(e){var f=e.target.getAttribute('data-f');if(f){S.f[f]=e.target.checked;save();fCount();renderSummary()}});

function renderDist(){
 $('distPick').innerHTML=Object.keys(DIST).map(function(k){return '<div class="card'+(S.dist===k?' sel':'')+'"><label class="chk"><input type="radio" name="dist" value="'+k+'"'+(S.dist===k?' checked':'')+'><b>'+DIST[k][0]+'</b></label><p>'+DIST[k][1]+'</p></div>'}).join('');
}
$('distPick').addEventListener('change',function(e){S.dist=e.target.value;save();renderDist();renderSummary()});

function renderSummary(){
 var r=ranked(),c=calc(),p=S.pr,top=r[0],done=function(pre,l){return l.filter(function(t,k){return S.f[pre+k]})};
 $('sumBody').className='sum';
 $('sumBody').innerHTML='<h3>AquaLoop: product plan</h3>'+
 '<p><b>Top idea:</b> '+(top?esc(top.name)+' ('+total(top).toFixed(0)+'% weighted score)':'none yet')+'</p>'+
 '<h3>Idea ranking</h3><ul>'+r.map(function(i){return '<li>'+esc(i.name)+': '+total(i).toFixed(0)+'%</li>'}).join('')+'</ul>'+
 '<h3>Stage</h3><p>Current stage: <b>'+STG[S.stage]+'</b> (stage '+(S.stage+1)+' of 7)</p>'+
 '<h3>Pricing</h3><p>Our price '+money(p.price)+' vs competitor '+money(p.comp)+' ('+(c.diff>0?'+':'')+c.diff.toFixed(1)+'%). Unit cost '+money(p.cost)+', profit '+money(c.m)+' per unit ('+c.pct.toFixed(1)+'% margin).</p>'+
 '<p>Fixed costs $'+p.fixed.toLocaleString()+'. Break-even: <b>'+(c.bep===null?'not reachable at this price':c.bep.toLocaleString()+' units')+'</b>.</p>'+
 '<h3>Pricing factors considered</h3><p>Internal: '+(done('i',FIN).join('; ')||'none')+'.</p><p>External: '+(done('e',FEX).join('; ')||'none')+'.</p>'+
 '<h3>Distribution</h3><p><b>'+DIST[S.dist][0]+':</b> '+DIST[S.dist][1]+'</p>';
}

function all(){renderIdeas();renderScore();renderStages();renderPricing();renderFactors();renderDist();renderSummary()}
$('export').onclick=function(){
 var b=new Blob([JSON.stringify(S,null,2)],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(b);a.download='aqualoop-plan.json';a.click();URL.revokeObjectURL(a.href);
};
$('print').onclick=function(){window.print()};
$('reset').onclick=function(){if(confirm('Reset all data to the sample plan?')){S=def();save();['price','comp','cost','fixed'].forEach(function(k){$(k).value=S.pr[k]});all()}};
all();
})();
