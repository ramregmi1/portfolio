'use strict';
function traceSort(values, algorithm) {
  const a=values.slice(), frames=[]; let comparisons=0,swaps=0;
  function snapshot(active=[],message='',done=false){frames.push({a:a.slice(),active,comparisons,swaps,message,done});}
  function compare(i,j){comparisons++;snapshot([i,j],'Comparing '+a[i]+' and '+a[j]);return a[i]>a[j];}
  function swap(i,j){[a[i],a[j]]=[a[j],a[i]];swaps++;snapshot([i,j],'Swapped values');}
  snapshot([],'Ready to sort.');
  if(algorithm==='bubble'){
    for(let end=a.length-1;end>0;end--){let changed=false;for(let j=0;j<end;j++)if(compare(j,j+1)){swap(j,j+1);changed=true;}if(!changed)break;}
  }else if(algorithm==='insertion'){
    for(let i=1;i<a.length;i++)for(let j=i;j>0;j--){if(compare(j-1,j))swap(j-1,j);else break;}
  }else if(algorithm==='selection'){
    for(let i=0;i<a.length-1;i++){let min=i;for(let j=i+1;j<a.length;j++)if(compare(min,j))min=j;if(min!==i)swap(i,min);}
  }else throw Error('Unknown algorithm');
  snapshot([],'Sorted! All values are in ascending order.',true);return frames;
}
if(typeof module!=='undefined')module.exports={traceSort};
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id), pick=$('algorithm'),bars=$('bars'),play=$('play');
 const descriptions={bubble:['Bubble sort','Adjacent values are compared and swapped until the largest values move to the end.','Best O(n), average/worst O(n²)'],insertion:['Insertion sort','Each value moves left into its correct place in the already-sorted part.','Best O(n), average/worst O(n²)'],selection:['Selection sort','Select the smallest remaining value and swap it into the next position.','Best/average/worst O(n²)']};
 let values=[],frames=[],position=0,timer=null;
 function stop(){if(timer!==null){clearTimeout(timer);timer=null;}play.textContent='Play';}
 function reset(){stop();frames=traceSort(values,pick.value);position=0;render();}
 function randomize(){values=Array.from({length:14},()=>Math.floor(Math.random()*85)+10);reset();}
 function render(){const f=frames[position];bars.replaceChildren();for(let i=0;i<f.a.length;i++){const bar=document.createElement('div');bar.className='bar'+(f.done?' complete':f.active.includes(i)?' active':'');bar.style.height=f.a[i]+'%';bar.textContent=f.a[i];bars.append(bar);}bars.setAttribute('aria-label','Array: '+f.a.join(', '));$('comparisons').textContent=f.comparisons;$('swaps').textContent=f.swaps;$('steps').textContent=position+' / '+(frames.length-1);$('message').textContent=f.message;$('back').disabled=position===0;$('step').disabled=position===frames.length-1;const d=descriptions[pick.value];$('algorithmName').textContent=d[0];$('explanation').textContent=d[1];$('complexity').textContent=d[2];}
 function tick(){if(position>=frames.length-1){stop();return;}position++;render();timer=setTimeout(tick,1100-Number($('speed').value)*100);}
 play.onclick=()=>{if(timer!==null){stop();return;}if(position===frames.length-1)position=0;play.textContent='Pause';tick();};
 $('step').onclick=()=>{stop();if(position<frames.length-1)position++;render();};
 $('back').onclick=()=>{stop();if(position>0)position--;render();};
 $('shuffle').onclick=randomize;$('reset').onclick=reset;pick.onchange=reset;randomize();
}
