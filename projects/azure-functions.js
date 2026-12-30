(function(){
'use strict';
function greet(name){return name?'Hello, '+name+'. This HTTP triggered function executed successfully.':'This HTTP triggered function executed successfully. Pass a name in the query string or in the request body for a personalized response.';}
if(typeof module!=='undefined')module.exports={greet};
if(typeof document==='undefined')return;
const get=id=>document.getElementById(id);
get('function-demo').addEventListener('submit',event=>{event.preventDefault();const name=get('name').value,mode=get('request-mode').value;get('request').textContent=mode==='query'?'GET /api/HttpExample'+(name?'?name='+encodeURIComponent(name):''):'POST /api/HttpExample\nContent-Type: application/json\n\n'+JSON.stringify(name?{name}:{},null,2);get('response').textContent='HTTP 200 OK (simulated)\n\n'+greet(name);});
})();
