/* Project-local illustration layer. Scroll Craft's engine remains untouched. */
(() => {
  'use strict';
  const svg = document.querySelector('#blueprint');
  if (!svg) return;
  const ink = '#f3f0e7', accent = '#eab66b';
  const text = (x,y,s,cls='bp-label',anchor='start') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${s}</text>`;
  const line = d => `<path class="bp-line" d="${d}"/>`;
  const amber = d => `<path class="bp-amber" d="${d}"/>`;
  const rect = (x,y,w,h,cls='bp-panel',r=8) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  const phone = (x,y,w=110,h=190) => `<g>${rect(x,y,w,h,'bp-device',15)}${line(`M${x+34} ${y+14}h${w-68}M${x+40} ${y+h-12}h${w-80}`)}${rect(x+12,y+35,w-24,h-65,'bp-screen',3)}</g>`;
  const database = (x,y,w=110,h=100) => `<g class="bp-database"><path d="M${x} ${y}v${h}c0 28 ${w} 28 ${w} 0V${y}"/><ellipse cx="${x+w/2}" cy="${y}" rx="${w/2}" ry="21"/><path d="M${x} ${y+h*.45}c0 28 ${w} 28 ${w} 0M${x} ${y+h*.78}c0 28 ${w} 28 ${w} 0"/></g>`;
  const check = (x,y) => amber(`M${x} ${y}l9 9 20-22`);
  const arrow = (x,y) => amber(`M${x} ${y}h50m-12-10 12 10-12 10`);
  const scenes = [
    // A real problem enters the picture, then becomes a brief.
    `<g data-bp-plane="far">${line('M80 85h110M80 85v40M540 300h-110M540 300v-40')}</g>
     <g data-bp-plane="near"><path class="bp-panel" d="M72 110h205v125H157l-35 30v-30H72z"/>${text(100,157,'What needs')}${text(100,192,'to change?')}
     ${arrow(291,174)}${rect(374,75,178,225)}${text(396,118,'A useful brief','bp-label')}${line('M396 145h130M396 189h130M396 233h130')}${text(396,173,'People','bp-small')}${text(396,217,'Problem','bp-small')}${text(396,261,'Outcome','bp-small')}</g>
     ${text(320,355,'A question becomes a direction.','bp-caption','middle')}`,
    // Workflow shows concrete production steps, not arbitrary floating nodes.
    `${text(32,47,'Map the work before building it.','bp-label')}
     <g data-bp-plane="near">${rect(32,104,156,124)}${text(110,145,'Request','bp-label','middle')}${line('M62 169h96M62 190h65')}
     ${arrow(202,165)}${rect(267,104,156,124)}${text(345,145,'Production','bp-label','middle')}${line('M297 167h96M297 190h96')}${arrow(437,165)}
     <path class="bp-device" d="M508 116l45-20 51 20v84l-51 24-45-24zM508 116l45 22 51-22M553 138v86"/>
     ${text(553,264,'Delivery','bp-label','middle')}</g>
     ${line('M111 240v54h234v-54')}${text(32,335,'Who owns each step?','bp-small')}${text(32,370,'What happens when a step fails?','bp-small')}`,
    // Exploded planes have actual responsibilities and separate depth.
    `<g data-bp-plane="far"><path class="bp-slab" d="M40 246l176-70 161 70-176 70z"/><path class="bp-side" d="M40 246v18l161 70 176-70v-18l-176 70z"/></g>
     <g data-bp-plane="middle"><path class="bp-slab" d="M40 176l176-70 161 70-176 70z"/><path class="bp-side" d="M40 176v18l161 70 176-70v-18l-176 70z"/></g>
     <g data-bp-plane="near"><path class="bp-slab bp-top" d="M40 106l176-70 161 70-176 70z"/><path class="bp-side" d="M40 106v18l161 70 176-70v-18l-176 70z"/>
     ${line('M377 106h30M377 176h30M377 246h30')}${text(425,113,'Interface')}${text(425,183,'Business rules')}${text(425,253,'Data')}${text(320,365,'Separate layers. Clear responsibilities.','bp-caption','middle')}</g>`,
    // The wireframe is explicitly a concept, not a counterfeit real application.
    `<g data-bp-plane="near">${phone(70,40,156,270)}${rect(96,95,104,28,'bp-highlight',3)}${line('M96 151h104M96 177h70M96 216h104')}${rect(96,239,104,36,'bp-highlight',3)}
     ${line('M239 109h55M239 180h55M239 256h55')}${text(315,116,'Navigate')}${text(315,187,'Understand')}${text(315,263,'Take action')}
     ${text(320,365,'Interface study, not a product screenshot.','bp-caption','middle')}</g>`,
    // A request has a visible source, boundary and destination.
    `<g data-bp-plane="far">${line('M153 169H495M495 287H153')}${amber('M480 159l15 10-15 10M168 277l-15 10 15 10')}</g>
     <g data-bp-plane="near">${phone(38,88,115,190)}${rect(57,146,77,52,'bp-highlight',3)}${text(96,314,'App','bp-label','middle')}
     ${rect(260,121,121,107)}${text(320,165,'API','bp-label','middle')}${text(320,200,'Validate','bp-small','middle')}
     ${database(495,140,110,105)}${text(550,314,'Database','bp-label','middle')}
     ${text(320,51,'One action travels through the system.','bp-label','middle')}${text(320,370,'Request out. Result back.','bp-caption','middle')}</g>
     <circle data-bp-packet cx="153" cy="169" r="7" fill="${accent}"/>`,
    // Duplicate path joins one record. It actually communicates idempotency.
    `${text(32,48,'Retry the request. Keep one record.','bp-label')}
     ${rect(32,100,180,70)}${text(122,143,'First request','bp-label','middle')}${rect(32,237,180,70)}${text(122,280,'Same request','bp-label','middle')}
     ${line('M212 135h61v69h87M212 272h61v-68')}${amber('M346 194l14 10-14 10')}
     ${rect(378,119,214,175)}${text(402,159,'Saved once')}${line('M402 181h165M402 214h105M402 244h130')}${check(545,260)}
     ${text(320,365,'Illustrative rule, demonstrated below.','bp-caption','middle')}`,
    // Deliverable branches to actual platform shapes; maintenance loops back.
    `<g data-bp-plane="far">${line('M226 185h65V99h130M291 185v104h130')}${amber('M410 89l11 10-11 10M410 279l11 10-11 10')}</g>
     <g data-bp-plane="near"><path class="bp-device" d="M46 137l82-37 82 37v100l-82 38-82-38zM46 137l82 38 82-38M128 175v100"/>${check(114,212)}${text(128,315,'Release','bp-label','middle')}
     ${phone(447,35,72,129)}${text(543,105,'Mobile','bp-small')}
     ${rect(416,231,169,104,'bp-device',4)}${line('M416 255h169M480 335v18M449 353h108')}${text(500,297,'Web','bp-label','middle')}
     ${text(320,387,'Ship, support, improve.','bp-caption','middle')}</g>`
  ];
  const names = ['A question becomes a brief','Map a workflow','Define the layers','Design the interaction','Follow a request','Handle a retry','Deliver a working product'];
  const descriptions = [
    'A question about what needs to change points to a brief defining people, problem and outcome.',
    'A request passes through production to delivery. Ownership and failure paths are considered.',
    'Three separated architectural layers: interface, business rules and data.',
    'An illustrative mobile wireframe explains navigation, understanding and action.',
    'An app sends a request through an API to a database, then receives a result.',
    'A first request and the same request retried converge on one saved record.',
    'A release reaches mobile and web, followed by support and improvement.'
  ];
  svg.setAttribute('viewBox','0 0 640 410');
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  svg.classList.add('bp-descriptive');
  svg.innerHTML = `<defs><linearGradient id="bp-metal" x2=".8" y2="1"><stop stop-color="#ffe1a3"/><stop offset=".4" stop-color="#bc8847"/><stop offset="1" stop-color="#604826"/></linearGradient><linearGradient id="bp-glass" x2="1" y2="1"><stop stop-color="#87947a"/><stop offset=".45" stop-color="#344332"/><stop offset="1" stop-color="#18231b"/></linearGradient><filter id="bp-shadow" x="-30%" y="-30%" width="170%" height="190%"><feDropShadow dx="5" dy="9" stdDeviation="5" flood-color="#000" flood-opacity=".45"/></filter><pattern id="bp-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="#394033" stroke-width=".5" fill="none"/></pattern></defs><rect width="640" height="410" fill="url(#bp-grid)" opacity=".32"/>` + scenes.map((s,i)=>`<g class="bp-scene" data-bp-scene="${i}" opacity="${i===0?1:0}">${s}</g>`).join('');
  const groups = [...svg.querySelectorAll('.bp-scene')];
  let last=-1;
  function render(value) {
    const v=Math.max(0,Math.min(6,Number(value)||0));
    // Quick handoffs avoid overlaying two contradictory diagrams or ghost labels.
    const active=Math.min(6,Math.floor(v+.5));
    const phase=v-active;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('motion-paused');
    groups.forEach((g,i)=>{
      g.style.display=i===active?'':'none';
      if(i===active){g.setAttribute('opacity','1');g.setAttribute('transform',reduced?'translate(0 0)':`translate(0 ${Math.max(-1,Math.min(1,phase*3))*4})`)}
    });
    const group=groups[active];
    group.querySelectorAll('[data-bp-plane]').forEach(g=>{
      const depth={far:-15,middle:12,near:45}[g.dataset.bpPlane]||0;
      g.setAttribute('transform',reduced?'translate(0 0)':`translate(0 ${phase*depth})`);
    });
    const packet=group.querySelector('[data-bp-packet]');
    if(packet){const t=Math.max(0,Math.min(1,(phase+.5)));packet.setAttribute('cx',String(t<.5?153+t*684:495-(t-.5)*684));packet.setAttribute('cy',t<.5?'169':'287')}
    svg.dataset.state=v.toFixed(3);svg.dataset.scVerifyState=JSON.stringify({scene:active,offset:reduced?0:Number(phase.toFixed(2))});
    if(active!==last){svg.setAttribute('aria-label',descriptions[active]);const status=document.querySelector('#stageStatus');if(status)status.textContent=names[active];last=active}
  }
  function requestPhase(index,replay){render(replay?5:4);const g=groups[replay?5:4];const packet=g.querySelector('[data-bp-packet]');if(packet){packet.setAttribute('cx',[100,320,550,100][index]);packet.setAttribute('cy',index===3?'287':'169')}document.querySelector('#stageStatus').textContent=replay?'Same request. One record.':['Read input','Validate input','Save local record','Return result'][index];svg.dataset.scVerifyState=JSON.stringify({scene:replay?5:4,requestPhase:index});}
  window.BlueprintScenes={render,requestPhase,names,descriptions};
  document.querySelectorAll('.step').forEach(step=>{
    const index=Number(step.dataset.step),figure=document.createElement('div');
    figure.className='static-blueprint';
    figure.innerHTML=`<svg class="bp-descriptive" viewBox="0 0 640 410" role="img" aria-label="${descriptions[index]}">${scenes[index]}</svg>`;
    step.prepend(figure);
  });
  render(0);
})();
