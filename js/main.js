'use strict';
// 1. Referencias y funciones de calculo: no se necesitan librerias.
const $ = id => document.getElementById(id);
const form = $('film-form');
const number = (value, digits = 1) => new Intl.NumberFormat('es-ES', {maximumFractionDigits: digits}).format(value);
const money = (value, currency = 'EUR') => new Intl.NumberFormat('es-ES', {style:'currency', currency, maximumFractionDigits: 2}).format(value);
let current = null;
let nextId = 4;
const scenarios = [
  {id:1,name:'Estándar',micras:23,ancho:500,preestiro:0,metros:60,precio:2.20,palets:10000},
  {id:2,name:'Preestirado',micras:23,ancho:500,preestiro:200,metros:60,precio:2.20,palets:10000},
  {id:3,name:'Film fino',micras:12,ancho:500,preestiro:200,metros:60,precio:2.70,palets:10000}
];
function estimate(data) {
  const original = data.metros / (1 + data.preestiro / 100);
  const grams = original * (data.ancho / 1000) * data.micras * 0.92;
  const cost = grams / 1000 * data.precio;
  return {grams, cost, annual:cost * data.palets, saving:100 * (1 - 1 / (1 + data.preestiro / 100))};
}
function readForm() {
  return Object.fromEntries(['micras','ancho','preestiro','metros','precio','palets'].map(id => [id, Number($(id).value)]));
}
function status(id, message, type = '') {
  $(id).textContent = message;
  $(id).className = `status ${type}`;
}
function calculate() {
  if (!form.checkValidity()) return false;
  const data = readForm();
  current = {...data, ...estimate(data)};
  $('grams').textContent = `${number(current.grams)} g`;
  $('cost').textContent = money(current.cost);
  $('annual').textContent = money(current.annual);
  $('saving').textContent = `${number(current.saving)} %`;
  $('converted').textContent = '';
  status('api-status','Consulta el tipo de cambio para este resultado.');
  status('form-status','Cálculo actualizado.','success');
  $('save').disabled = false;
  return true;
}
function validateForm() {
  const valid = form.checkValidity();
  $('calculate').disabled = !valid;
  $('save').disabled = true;
  status('form-status',valid ? 'Datos modificados. Pulsa Calcular consumo.' : 'Revisa los campos obligatorios y sus límites.',valid ? '' : 'error');
}
form.addEventListener('input',validateForm);
form.addEventListener('submit',event => {event.preventDefault();calculate();});
// 2. Crear y filtrar filas de forma segura, sin recargar la pagina.
function renderScenarios() {
  const query = $('search').value.toLocaleLowerCase('es').trim();
  const rows = scenarios.filter(s => `${s.name} ${s.micras} µm ${s.preestiro} %`.toLocaleLowerCase('es').includes(query));
  const body = $('scenario-body');body.replaceChildren();
  for (const s of rows) {
    const result = estimate(s);const tr = document.createElement('tr');
    for (const value of [s.name,`${s.micras} µm`,`${s.preestiro} %`,`${number(result.grams)} g`,money(result.cost)]) {
      const td = document.createElement('td');td.textContent=value;tr.append(td);
    }
    const td=document.createElement('td');const button=document.createElement('button');button.type='button';button.textContent='Eliminar';button.setAttribute('aria-label',`Eliminar ${s.name}`);
    button.addEventListener('click',()=>{const index=scenarios.findIndex(item=>item.id===s.id);if(index>=0)scenarios.splice(index,1);renderScenarios();$('search').focus();});td.append(button);tr.append(td);body.append(tr);
  }
  if (!rows.length) {const tr=document.createElement('tr');const td=document.createElement('td');td.colSpan=6;td.textContent='No hay escenarios que coincidan.';tr.append(td);body.append(tr);}
  status('filter-status',`${rows.length} de ${scenarios.length} escenarios`);
}
$('search').addEventListener('input',renderScenarios);
$('save').addEventListener('click',()=>{if(!current || !form.checkValidity())return;scenarios.push({...current,id:nextId,name:`Simulación ${nextId}`});nextId++;$('search').value='';renderScenarios();status('form-status','Escenario añadido a la comparativa.','success');});
calculate();renderScenarios();
// 3. Controles de interfaz y accesibilidad.
function togglePanel(buttonId, panelId, openText, closedText) {
  const button=$(buttonId), panel=$(panelId);
  button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));button.textContent=panel.hidden?closedText:openText;});
}
togglePanel('menu-toggle','navigation','Ocultar menú','Mostrar menú');
togglePanel('help-toggle','help-body','Ocultar explicación','Mostrar explicación');
$('theme').addEventListener('click',()=>{
  const dark=document.documentElement.dataset.theme!=='dark';
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('theme').setAttribute('aria-pressed',String(dark));$('theme').textContent=dark?'Modo claro':'Modo oscuro';
});
const links=[...document.querySelectorAll('nav a')];
function activeLink(id){for(const link of links){if(link.hash===`#${id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}}
for(const link of links)link.addEventListener('click',()=>activeLink(link.hash.slice(1)));
window.addEventListener('hashchange',()=>activeLink(location.hash.slice(1)||'calculadora'));
if(location.hash)activeLink(location.hash.slice(1));
// 4. API publica: peticion asincrona y estados de carga/error.
let requestId=0;
$('currency').addEventListener('change',()=>{requestId++;$('convert').disabled=false;$('converted').textContent='';status('api-status','Moneda modificada. Pulsa Consultar tipo de cambio.');});
form.addEventListener('submit',()=>{requestId++;$('convert').disabled=false;});
$('convert').addEventListener('click',async()=>{
  if(!current)return;
  const currency=$('currency').value;
  const cost=current.cost;
  const id=++requestId;
  $('convert').disabled=true;$('converted').textContent='';status('api-status','Consultando tipos de cambio…');
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
  try {
    const response=await fetch(`https://api.frankfurter.dev/v2/rate/eur/${currency.toLowerCase()}`,{signal:controller.signal});
    if(!response.ok)throw new Error(`HTTP ${response.status}`);
    const data=await response.json();
    if(!Number.isFinite(data.rate)||data.rate<=0||typeof data.date!=='string')throw new Error('Respuesta inválida');
    if(id!==requestId)return;
    $('converted').textContent=`${money(cost)} = ${money(cost*data.rate,currency)}`;
    status('api-status',`Tipo de referencia del ${data.date}: 1 EUR = ${number(data.rate,4)} ${currency}.`,'success');
  } catch(error) {
    if(id===requestId)status('api-status','No se ha podido obtener el tipo de cambio. Comprueba Internet e inténtalo de nuevo.','error');
  } finally {clearTimeout(timeout);if(id===requestId)$('convert').disabled=false;}
});
