(function(){
'use strict';
function selectQuestions(bank,topics,count,rng=Math.random){
 const pool=bank.filter(q=>topics.includes(q.topic));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 return pool.slice(0,count);
}
function summarize(answers){
 const topics={};const missed=[];
 for(const {q,answer} of answers){const item=topics[q.topic]||{total:0,correct:0};item.total++;if(answer===q.answer)item.correct++;else missed.push({q,answer});topics[q.topic]=item;}
 return {total:answers.length,correct:answers.length-missed.length,topics,missed};
}
if(typeof module!=='undefined')module.exports={selectQuestions,summarize};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const topics=[...new Set(bank.map(q=>q.topic))].sort();
const create=(tag,txt)=>{const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;return node;};
for(const topic of topics){const label=create('label');label.className='topic-choice';const input=create('input');input.type='checkbox';input.checked=true;input.value=topic;label.append(input,create('span',topic));$('topics').append(label);}
const choices=()=>[...$('topics').querySelectorAll('input:checked')].map(x=>x.value);
function availability(){const total=bank.filter(q=>choices().includes(q.topic)).length;$('count').max=Math.max(1,total);if(Number($('count').value)>total)$('count').value=Math.max(1,total);$('start').disabled=total===0;$('availability').textContent=total+' questions available.';}
$('topics').addEventListener('change',availability);
for(const [id,checked] of [['select-all',true],['clear-all',false]])$(id).addEventListener('click',()=>{$('topics').querySelectorAll('input').forEach(x=>x.checked=checked);availability();});
let round=[],answers=[],mode='study',index=0;
function setup(){ $('setup').hidden=false;$('round').hidden=true;$('summary').hidden=true;availability(); }
function showQuestion(){const q=round[index];$('progress').textContent='Question '+(index+1)+' of '+round.length+' · '+q.topic;$('prompt').textContent=q.question;$('options').replaceChildren();q.options.forEach(option=>{const label=create('label');const input=create('input');input.type='radio';input.name='option';input.value=option[0];input.required=true;label.append(input,create('span',option));$('options').append(label);});$('answer-form').hidden=false;$('feedback').hidden=true;$('next').hidden=true;$('prompt').focus();}
function finish(){const s=summarize(answers);$('round').hidden=true;$('summary').hidden=false;$('score').textContent=s.correct+' / '+s.total+' correct ('+Math.round(100*s.correct/s.total)+'%)';$('breakdown').replaceChildren();for(const topic of Object.keys(s.topics).sort()){const t=s.topics[topic];$('breakdown').append(create('li',topic+': '+t.correct+' / '+t.total));}$('missed').replaceChildren();if(!s.missed.length)$('missed').append(create('p','Perfect score! No missed questions.'));for(const {q,answer} of s.missed){const d=create('details');d.append(create('summary',q.question),create('p','Your answer: '+q.options.find(x=>x[0]===answer)),create('p','Correct: '+q.options.find(x=>x[0]===q.answer)),create('p',q.explanation));$('missed').append(d);}$('score').focus();}
function next(){index++;if(index>=round.length)finish();else showQuestion();}
$('setup').addEventListener('submit',e=>{e.preventDefault();const n=Number($('count').value);if(!Number.isInteger(n)||n<1)return;round=selectQuestions(bank,choices(),n);if(!round.length)return;answers=[];index=0;mode=$('mode').value;$('setup').hidden=true;$('round').hidden=false;$('summary').hidden=true;showQuestion();});
$('answer-form').addEventListener('submit',e=>{e.preventDefault();const checked=$('options').querySelector('input:checked');if(!checked||answers.length!==index)return;const q=round[index],answer=checked.value;answers.push({q,answer});if(mode==='exam'){next();return;}$('answer-form').hidden=true;$('feedback').hidden=false;$('feedback').textContent=(answer===q.answer?'Correct! ':'Not quite. Correct answer: '+q.answer+'. ')+q.explanation;$('next').textContent=index+1===round.length?'See results':'Next question';$('next').hidden=false;$('next').focus();});
$('next').addEventListener('click',next);$('cancel').addEventListener('click',setup);$('restart').addEventListener('click',setup);availability();
})();
