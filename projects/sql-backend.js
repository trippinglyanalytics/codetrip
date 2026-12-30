(function(){
'use strict';
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
function fillRows(table,rows){
 const body=table.querySelector('tbody');body.replaceChildren();
 for(const row of rows){const tr=document.createElement('tr');for(const value of row){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}body.append(tr);}
}
fillRows($('customers-table'),sqlDemo.customers);fillRows($('orders-table'),sqlDemo.orders);
function show(){const q=sqlDemo.queries[Number($('query-picker').value)];$('query-code').textContent=q.sql;$('query-explanation').textContent=q.explanation;const head=$('query-result').querySelector('thead');head.replaceChildren();const row=document.createElement('tr');for(const name of q.columns){const th=document.createElement('th');th.textContent=name;th.scope='col';row.append(th);}head.append(row);fillRows($('query-result'),q.rows);$('result-count').textContent=q.rows.length+' result '+(q.rows.length===1?'row':'rows');}
$('query-picker').addEventListener('change',show);show();
})();
