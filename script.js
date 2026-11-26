// ok so this is all the js. if u break it tell me BEFORE u push pls
// TODO split this into multiple files?? (arav says no)

var plates = { L: '+', R: '+' };   // + or - for the left and right plate
var cur = -1;                      // which part we're on, -1 = home screen
let inDetail = false;              // used let here bc arav wanted to try it, dont change
var wallOff = false, glossy = false;
var flipTimer = null;
//var beads = [];  // dont need this anymore, we just use querySelectorAll


// shreyasi wrote the text, arav pasted it in
// order matters!! 0 = top sheet ... 5 = plates, same as the data-i in the html
var parts = [
  { name: "Clear Top Sheet", sub: "The window you actually look through.",
    p1: "This is the very top layer, a thin sheet of clear plastic (or glass on some devices) that covers every capsule. On its underside there's a see-through conductive coating that acts as the top electrode, so the capsules sit in an electric field between it and the plates below. Mostly, though, it just lets light in and lets the ink show through.",
    p2: "The surface is matte, closer to paper than to a phone screen. Room light hits it and scatters softly in every direction instead of bouncing back in one hard beam. That's the reason you can read an e-reader outside in bright sun, while a glossy phone turns into a mirror. Flip the toggle and watch where the light goes." },
  { name: "Flexible Capsule Wall", sub: "A tiny bubble that keeps everything where it belongs.",
    p1: "Every capsule is a little ball, around the width of a human hair, with a thin flexible shell. Millions of them are packed side by side in one layer between the top sheet and the plates. Each shell keeps its own oil and its own beads sealed inside, so nothing leaks into the neighbors.",
    p2: "Without the walls the beads would wander, mix together and turn the whole page into a muddy gray. Because the shell is flexible, the sheet can bend a bit without cracking, which helps when your e-reader gets thrown in a backpack. Try removing the walls and see how fast the beads give up on staying organized." },
  { name: "Clear Oil", sub: "The liquid the beads swim through.",
    p1: "Inside each capsule the beads float in a clear oil. It's see-through on purpose, so all you notice is the beads and never the liquid. It works a bit like a snow globe: the flakes move through the water, but only when something pushes them, and here that something is an electric field.",
    p2: "Here's the part that surprises people. Once the beads have settled, nothing pulls on them anymore, and the oil keeps them from drifting. So the screen only needs power to change the page, not to hold it. That's why an e-reader can sit on a shelf for weeks and still show the same page, and why the battery lasts so long. Unplug it in the experiment and see." },
  { name: "White Ink Beads", sub: "Titanium dioxide, with a positive charge.",
    p1: "The white beads are made of titanium dioxide, the same stuff that makes white paint and sunscreen so bright. Each bead is tiny and carries a positive charge. When light hits one, it gets thrown back out in lots of directions, and your eye reads all that bounced light as white paper.",
    p2: "Opposite charges attract and like charges repel. Make the plate under the capsule positive and it shoves the white beads upward until they're pressed against the top sheet, so that spot turns white. Switch it to negative and the plate pulls them back down, out of sight. Hit the button and follow the rays." },
  { name: "Black Ink Beads", sub: "Carbon black, with a negative charge.",
    p1: "The black beads are carbon black, which is basically very fine soot. They carry a negative charge, the opposite of the white ones. When light lands on a black bead, most of it gets soaked up instead of bounced back, so that patch of screen looks dark.",
    p2: "Since they're negative, they do the reverse of the white beads. A positive plate pulls them down, and a negative plate pushes them up toward the surface. Meanwhile the white beads are heading the other direction, so the two colors pass each other inside the oil. Capsules under a letter end up with black on top, and the ones around it stay white." },
  { name: "Bottom Electric Plates", sub: "Where the page actually gets decided.",
    p1: "Under all the capsules is a grid of small metal pads. The screen's chip sets each pad to positive or negative, one at a time. Every pixel sits over its own pad, with a bunch of capsules above it, so each spot on the screen can be a different shade.",
    p2: "A positive pad pushes white beads up and pulls black ones down, which gives white. Negative does the opposite and gives black. In this experiment the capsule's plate is split in two, so the left and right halves can disagree. When they do, each half shows a different color, and your eye blends them into gray. Photos on an e-reader get their shades that way." }
  // { name: "Electronic Paper History", sub: "...", p1: "", p2: "" }   <- ran out of time lol
];


// how far to zoom for each part. we just kept tweaking numbers til it looked ok
// DONT ask how these were figured out, trial and error for like 2 hrs
var zoomTargets = [
  'scale(2.3) translate(-243px, -1px)',
  'scale(1.4) translate(-123px, -79px)',
  'scale(1.5) translate(-143px, -85px)',
  'scale(1.3) translate(-99px, -15px)',
  'scale(1.4) translate(-123px, -59px)',
  'scale(1.35) translate(-111px, -72px)'
];
//var zoomTargets = ['scale(2)', 'scale(2)', 'scale(2)', 'scale(2)', 'scale(2)', 'scale(2)'];  // v1, it zoomed into nothing lmao


// bead positions [x, y, which side]. adeesh did these by hand so pls dont touch
var wpos = [[364,126,'L'],[391,123,'L'],[419,128,'L'],[372,150,'L'],[400,149,'L'],[426,153,'L'],[386,174,'L'],
            [441,125,'R'],[468,127,'R'],[496,123,'R'],[449,151,'R'],[476,148,'R'],[500,152,'R'],[462,175,'R']];

var rs = [10, 9, 11, 8, 10, 9, 11, 10, 8, 9, 11, 10, 9, 8];   // radiuses, diff sizes so it looks less fake


// makes ONE bead. col is 'w' or 'b', ox is how far to shift it sideways (for the neighbour capsules)
function makeBead(parent, p, i, col, ox) {
  var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');   // has to be NS or the svg ignores it, took forever to find this
  var x = p[0], y = p[1];

  // nudge the black ones a bit so they dont sit exactly under the white ones
  if (col == 'b') { x = x + ((i * 5) % 7 - 3); y = y + ((i * 3) % 5 - 2); }

  c.setAttribute('cx', x + ox);
  c.setAttribute('cy', y);
  c.setAttribute('r', col == 'w' ? rs[i] : rs[(i + 5) % 14]);
  c.setAttribute('fill', col == 'w' ? '#f4f7fa' : '#04070b');
  if (col == 'b') c.setAttribute('stroke', '#386194');   // stroke so u can see the black ones on the dark bg
  c.setAttribute('class', 'bead');

  c.side = p[2];
  c.col = col;
  c.dy = 490 - 2 * y;   // how far down to move when its sunk. the 490 is magic dont ask
  c.dx = ((i * 7) % 9 - 4) * 38;   // random-ish sideways drift for the no walls thing
  c.wy = ((i * 5) % 7 - 3) * 14;
  //c.dx = Math.random() * 100;  // tried this but they went to a diff place every time

  c.style.transitionDelay = (col == 'w' ? (i * 43) % 121 : (i * 61 + 17) % 121) + 'ms';   // so they dont all move at once, looks way better
  parent.appendChild(c);
}


// make the beads for the main capsule
for (var i = 0; i < wpos.length; i++) {
  makeBead(document.querySelector('#g4'), wpos[i], i, 'w', 0);
  makeBead(document.querySelector('#g5'), wpos[i], i, 'b', 0);
}
//for (var i = 0; i < 14; i++) { makeBead(document.querySelector('#g4'), wpos[i], i, 'w', 0); }   // old loop

// and the 4 faded ones on the sides (copies shifted over)
var offs = [-380, -190, 190, 380];

for (var j = 0; j < offs.length; j++) {
  for (var i2 = 0; i2 < wpos.length; i2++) {   // i2 bc i was already used up there and it broke
    makeBead(document.querySelector('#nb'), wpos[i2], i2, 'w', offs[j]);
    makeBead(document.querySelector('#nb'), wpos[i2], i2, 'b', offs[j]);
  }
}


// ok this works dont touch it
function setBeads() {
  var all = document.querySelectorAll('.bead');
  for (var i = 0; i < all.length; i++) {
    var b = all[i];

    // white goes up on + , black goes up on - . the == == thing is confusing but it works
    var up = (plates[b.side] == '+') == (b.col == 'w');
    var x = 0, y = up ? 0 : b.dy;

    if (wallOff) { x = b.dx; y = y + b.wy; }
    b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    //b.style.top = y + 'px';   // doesnt work on svg. learned that the hard way
  }
}


// puts text in the little caption under the diagram
function say(t) { document.querySelector('#note').textContent = t; }


// updates EVERYTHING on screen to match plates. call this after changing plates or nothing happens
function refresh() {
  setBeads();
  //console.log('plates', plates);
  document.querySelector('#symL').textContent = plates.L;
  document.querySelector('#symR').textContent = plates.R;

  // show the bounce rays only if that side is +
  document.querySelector('#bL').style.opacity = plates.L == '+' ? 1 : 0;
  document.querySelector('#bR').style.opacity = plates.R == '+' ? 1 : 0;

  document.querySelector('#btnWhite').classList.toggle('on', plates.L == '+' && plates.R == '+');
  document.querySelector('#btnBlack').classList.toggle('on', plates.L == '–' && plates.R == '–');   // this is a long dash not a normal minus!! copy paste it
  // TODO make the gray state look better
  document.querySelector('#btnGray').classList.toggle('on', plates.L != plates.R);

  // these buttons only exist on the plates page so check first or it errors
  var pl = document.querySelector('#pbL');
  if (pl) pl.textContent = 'Left Plate: ' + plates.L;
  var pr = document.querySelector('#pbR');
  if (pr) pr.textContent = 'Right Plate: ' + plates.R;

  if (cur == 5) {
    if (plates.L == plates.R && plates.L == '+') say("Plus and plus: white beads rise on both sides, so the page is white.");
    else if (plates.L == plates.R) say("Minus and minus: black beads rise on both sides, so the page is black.");
    else say("One plus, one minus: each half shows a different color, and together they look gray.");
  }
}


function setExtras() {
  document.querySelector('#scatter').style.opacity = (cur == 0 && !glossy) ? 1 : 0;
  document.querySelector('#glare').style.opacity = (cur == 0 && glossy) ? 1 : 0;
  document.querySelector('#wallRect').style.opacity = wallOff ? 0.1 : 1;   // fix later, looks weird in firefox
  //document.querySelector('#wallRect').style.display = wallOff ? 'none' : 'block';   // this made it just vanish, too harsh
}


// flips the page white/black every 2.4 secs for the oil page
function startFlip() {
  clearInterval(flipTimer);   // clear first or it stacks and goes crazy fast
  flipTimer = setInterval(function () {
    var s = plates.L == '+' ? '–' : '+';
    plates.L = s; plates.R = s;
    refresh();
  }, 2400);   // was 1000 but too fast, made shreyasi dizzy
}


// unused now, arav was gonna use it for the spin thing
function spinBeads() {
  var b = document.querySelectorAll('.bead');
  for (var i = 0; i < b.length; i++) { b[i].style.transform += ' rotate(20deg)'; }
}


// highlights the button u clicked and un-highlights the others
function pick(btn) {
  var bs = document.querySelectorAll('#ctrl button');
  for (var i = 0; i < bs.length; i++) bs[i].classList.remove('on');
  btn.classList.add('on');
}


// makes the buttons under the diagram for each page. yes its a giant if else, we know
function buildControls(idx) {
  var box = document.querySelector('#ctrl');
  if (idx == 0) {
    box.innerHTML = '<button class="btn-new on" data-a="0">Matte E-Ink Surface</button><button class="btn-new" data-a="1">Glossy Phone Glass</button>';
    say("Matte: the light scatters softly in every direction, so nothing blinds you.");
  } else if (idx == 1) {
    box.innerHTML = '<button class="btn-new on" data-a="0">Normal Wall</button><button class="btn-new" data-a="1">Remove Capsule Walls</button>';
    say("The wall keeps every bead inside its own capsule.");
  } else if (idx == 2) {
    box.innerHTML = '<button class="btn-new on" data-a="0">Power On (Flipping Page)</button><button class="btn-new" data-a="1">Unplug Battery (0% Power)</button>';
    say("Power is on, so the page keeps flipping between white and black.");
  } else if (idx == 3) {
    box.innerHTML = '<button class="btn-new" data-a="0">Flip Bottom Charge (+ / –)</button>';
    say("The plate is positive, so the white beads sit on top and bounce light back to your eye.");
  } else if (idx == 4) {
    box.innerHTML = "<button class='btn-new' data-a='0'>Flip Bottom Charge (– / +)</button>";   // double quotes here bc single quotes inside, dont ask
    say("White page for now. Flip the charge and the black beads come up to the surface.");
  } else {
    // idx 5, the plates page. the text gets filled in by refresh()
    box.innerHTML = '<button class="btn-new" id="pbL" data-a="L"></button><button class="btn-new" id="pbR" data-a="R"></button>';
  }
}


// added this at 1am, dont touch
function runExp(btn) {
  var a = btn.getAttribute('data-a');   // data-a is 0 or 1 (or L / R on the last page)
  if (cur == 0) {
    pick(btn);
    glossy = (a == '1');
    setExtras();
    if (glossy) say("Glossy glass: the light bounces off in one hard beam, straight into your eye.");
    else say("Matte: the light scatters softly in every direction, so nothing blinds you.");
  } else if (cur == 1) {
    pick(btn);
    wallOff = (a == '1');
    setExtras();
    setBeads();
    if (wallOff) say("No walls, so nothing stops the beads from drifting out of formation.");
    else say("The wall keeps every bead inside its own capsule.");
  } else if (cur == 2) {
    pick(btn);
    if (a == '1') {
      clearInterval(flipTimer);   // stops the flipping = "unplugged"
      say("No power means nothing pushes the beads, so they stay put and the page stays readable.");
    } else {
      startFlip();
      say("Power is on, so the page keeps flipping between white and black.");
    }
  } else if (cur == 3) {
    plates.L = (plates.L == '+') ? '–' : '+';
    plates.R = plates.L;
    refresh();
    if (plates.L == '+') say("The plate is positive, so the white beads sit on top and bounce light back to your eye.");
    else say("The plate is negative, so the white beads sank and the black ones took over the top.");
  } else if (cur == 4) {
    // same as the one above but with diff text. could probably combine them but its 1am
    plates.L = (plates.L == '+') ? '–' : '+';
    plates.R = plates.L;
    refresh();
    if (plates.L == '+') say("White page again. The black beads got pulled back down.");
    else say("The black beads rushed to the top and soaked up the light, so it looks black.");
  } else if (cur == 5) {
    if (a == 'L') plates.L = (plates.L == '+') ? '–' : '+';
    else plates.R = (plates.R == '+') ? '–' : '+';
    refresh();
  }
}



// goes to a detail page. idx = 0 to 5
function showDetail(idx) {
  var p = parts[idx];
  cur = idx;
  inDetail = true;

  // reset everything so stuff from the last page doesnt carry over
  plates.L = '+'; plates.R = '+';
  wallOff = false; glossy = false;
  clearInterval(flipTimer);

  document.querySelector('#home').classList.remove('active');
  document.querySelector('#detail').classList.add('active');

  // move the svg over to the detail page (only if its not there already)
  var slot = document.querySelector('#svgSlot');
  if (!slot.contains(document.querySelector('#diagramWrap'))) slot.appendChild(document.querySelector('#diagramWrap'));
  //slot.innerHTML = document.querySelector('#diagramWrap').innerHTML;   // copied the svg instead of moving it, broke all the beads lol

  document.querySelector('#diagram').classList.add('detail-mode');

  // highlight only the part we're on
  var hs = document.querySelectorAll('.hotspot');
  for (var i = 0; i < hs.length; i++) {
    hs[i].classList.toggle('sel', hs[i].getAttribute('data-i') == idx);
    hs[i].classList.remove('peek');
  }

  // on these pages the beads should still be kinda visible
  if (idx == 1 || idx == 2 || idx == 5) {
    document.querySelector('#g4').classList.add('peek');
    document.querySelector('#g5').classList.add('peek');
  }

  var showRays = (idx == 0 || idx == 3 || idx == 4);
  document.querySelector('#rays').classList.toggle('on', showRays);
  document.querySelector('#eye').classList.toggle('on', showRays);

  // idk why this needs the timeout but it breaks without it
  setTimeout(function () {
    document.querySelector('#zoom').style.transform = zoomTargets[idx];
  }, 50);
  //document.querySelector('#zoom').style.transform = zoomTargets[idx];   // no timeout = no animation?? weird

  // fill in all the text
  document.querySelector('#dTitle').textContent = p.name;
  document.querySelector('#dSub').textContent = p.sub;
  document.querySelector('#dP1').textContent = p.p1;
  document.querySelector('#dP2').textContent = p.p2;

  // the +5 % 6 is a trick for going backwards without getting -1, mr patel taught us it
  document.querySelector('#prevBtn').textContent = '← Previous: ' + parts[(idx + 5) % 6].name;
  document.querySelector('#nextBtn').textContent = 'Next: ' + parts[(idx + 1) % 6].name + ' →';

  buildControls(idx);
  if (idx == 2) startFlip();
  setExtras();
  refresh();
  window.scrollTo(0, 0);   // go back to top bc otherwise it stays scrolled down
}


// back to the main screen
function goHome() {
  inDetail = false;
  cur = -1;
  clearInterval(flipTimer);
  wallOff = false; glossy = false;
  plates.L = '+'; plates.R = '+';

  document.querySelector('#zoom').style.transform = 'none';
  document.querySelector('#diagram').classList.remove('detail-mode');

  var hs = document.querySelectorAll('.hotspot');
  for (var i = 0; i < hs.length; i++) { hs[i].classList.remove('sel'); hs[i].classList.remove('peek'); }

  // put the svg back where it started
  document.querySelector('#diagramSlot').appendChild(document.querySelector('#diagramWrap'));
  document.querySelector('#detail').classList.remove('active');
  document.querySelector('#home').classList.add('active');
  setExtras();
  refresh();
}



// click stuff
var hs2 = document.querySelectorAll('.hotspot');
for (let k = 0; k < hs2.length; k++) {   // has to be let here or k is always 6, spent an hour on this
  hs2[k].addEventListener('click', function () {
    if (inDetail) return;   // dont let u click other parts when ur already zoomed in
    showDetail(Number(hs2[k].getAttribute('data-i')));
  });
}

// copy pasted from the white one, ugh
document.querySelector('#btnWhite').onclick = function () { plates.L = '+'; plates.R = '+'; refresh(); };
document.querySelector('#btnBlack').onclick = function () { plates.L = '–'; plates.R = '–'; refresh(); };
document.querySelector('#btnGray').onclick = function () { plates.L = '+'; plates.R = '–'; refresh(); };

// click the plates directly on the last page
document.querySelector('#plateL').addEventListener('click', function () {
  if (inDetail && cur == 5) { plates.L = (plates.L == '+') ? '–' : '+'; refresh(); }
});
document.querySelector('#plateR').addEventListener('click', function () {
  if (inDetail && cur == 5) { plates.R = (plates.R == '+') ? '–' : '+'; refresh(); }
});

// one listener on the whole box bc the buttons get remade every page
document.querySelector('#ctrl').addEventListener('click', function (e) {
  var btn2 = e.target.closest('button');
  if (btn2) runExp(btn2);
});

document.querySelector('#backBtn').onclick = function (e) { e.preventDefault(); goHome(); };   // preventDefault or the # makes the page jump
document.querySelector('#prevBtn').onclick = function () { showDetail((cur + 5) % 6); };
document.querySelector('#nextBtn').onclick = function () { showDetail((cur + 1) % 6); };

// keyboard shortcuts (shreyasi's idea, its actually kinda cool)
document.addEventListener('keydown', function (e) {
  if (!inDetail) return;
  if (e.key == 'Escape') goHome();
  else if (e.key == 'ArrowLeft') showDetail((cur + 5) % 6);
  else if (e.key == 'ArrowRight') showDetail((cur + 1) % 6);
  //else if (e.key == ' ') startFlip();   // spacebar thing, scrolled the page instead. scrapped
});


// run once at the start so the page matches the default state
refresh();
setExtras();
//goHome();   // dont need this, it breaks the first load