const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');

function fixture() {
  const film = {film_id:'film-1', chapters:['Chapter 1','Chapter 2'], shots:[
    {id:'a', chapter:'Chapter 1', text:'A woman opens the door.', review:'approved', selected_job:'take-a'},
    {id:'b', chapter:'Chapter 1', text:'She leaves.'},
    {id:'c', chapter:'Chapter 2', text:'Street.'}
  ]};
  const window = {}, undo = {};
  let click;
  const document = {getElementById:()=>undo,addEventListener:(event,cb)=>{click=cb;}};
  vm.runInNewContext(fs.readFileSync('studio/static/director-tools.js','utf8'), {window,document});
  const tools = window.createDirectorTools({
    get:()=>film, escape:String, chapter:s=>s.chapter, toast:assert.fail,
    save:async()=>tools.saved(),
  });
  tools.sync();
  const action = tool => {
    const btn={dataset:{tool},closest:()=>({dataset:{id:'a',chapter:'Chapter 1'}})};
    return click({target:{closest:()=>btn}});
  };
  return {film,tools,action,undo};
}

test('Scene tools preserve authored text and display review and reference actions',()=>{
  const {film,tools}=fixture();
  const before=JSON.stringify(film);
  const html=tools.controls(film.shots[0],0,2);
  assert.match(html,/data-tool="review"/);
  assert.match(html,/data-tool="refs"/);
  assert.match(html,/Aprovada/);
  assert.equal(JSON.stringify(film),before);
});

test('Reorder scenes and chapters and undo without losing take selection',async()=>{
  const {film,action,tools,undo}=fixture();
  const before=JSON.stringify(film);
  await action('down');
  assert.equal(film.shots.map(s=>s.id).join(''),'bac');
  await action('chapter-down');
  assert.equal(film.shots.map(s=>s.id).join(''),'cba');
  await action('undo');
  await action('undo');
  assert.equal(JSON.stringify(film),before);
  assert.equal(undo.disabled,true);
  await action('down');
  film.film_id='film-2';
  tools.sync();
  assert.equal(undo.disabled,true);
});

test('Edit invalidates prior approval',()=>{
  const {film,tools}=fixture();
  tools.invalidate(film.shots[0]);
  assert.equal(film.shots[0].selected_job,'');
  assert.equal(film.shots[0].review,'draft');
});
