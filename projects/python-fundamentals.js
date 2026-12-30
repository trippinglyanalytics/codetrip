(function(){
'use strict';
function compare(target){
 if(!Number.isInteger(target)||target<1||target>100)throw new RangeError('Choose an integer from 1 to 100.');
 const linear=[];for(let n=1;n<=100;n++){linear.push(n);if(n===target)break;}
 const binary=[];let lo=1,hi=100;
 while(lo<=hi){const mid=Math.floor((lo+hi)/2);binary.push(mid);if(mid===target)break;if(mid<target)lo=mid+1;else hi=mid-1;}
 return {linear,binary};
}
if(typeof module!=='undefined')module.exports={compare};
if(typeof document==='undefined')return;
const form=document.getElementById('search-form'),results=document.getElementById('results');
form.addEventListener('submit',event=>{event.preventDefault();const target=Number(document.getElementById('target').value);if(!Number.isInteger(target)||target<1||target>100)return;const {linear,binary}=compare(target);results.textContent='Target: '+target+'\n\nLinear search: '+linear.length+' comparisons\nPath: '+linear.join(' → ')+'\n\nBinary search: '+binary.length+' comparisons\nPath: '+binary.join(' → ');});
})();
