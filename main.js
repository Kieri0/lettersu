"use strict";
const $ = selector => document.querySelector(selector);
const story = JSON.parse($("#content").textContent);
const main = $("main");
const viewer = $("#viewer");
const music = wireMusic($("#music"), $("#soundtrack"));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const sky = nightSky($("#sky"), reduce);
const letterIndex = story.memories.length + 1;
const questionIndex = letterIndex + 1;
const endIndex = questionIndex + 1;
let page = 0;
let letterScroll = 0;

$("#recipient").textContent = story.name;
$("#nickname").textContent = story.nickname + "!";
$("#signature").textContent = story.signature;
// Keep the author's wording, paragraph breaks and punctuation exactly.
const opening = story.letter.split("\n", 1)[0];
const greeting = opening.match(/^.+?!+(?=\s)/)?.[0] ?? opening;
$("#greeting").textContent = greeting;
$("#letter").append(story.letter.slice(greeting.length));

function picture(number, alt) {
  const image = new Image();
  const zoom = document.createElement("button");
  image.draggable = false;
  image.alt = alt || "Photo " + number;
  zoom.className = "picture";
  if (!story.photos[number]) {
    zoom.textContent = "Photo " + number;
    zoom.disabled = true;
    return zoom;
  }
  image.src = story.photos[number];
  zoom.setAttribute("aria-label", "Enlarge photo. " + image.alt);
  zoom.append(image);
  zoom.addEventListener("click", () => {
    viewer.querySelector("img")?.remove();
    viewer.append(image.cloneNode());
    viewer.showModal();
  });
  return zoom;
}
viewer.addEventListener("click", () => viewer.close());

const memories = story.memories.map(({photos, alt}) =>
  photos.map((n, i) => picture(n, alt?.[i]))
);

// Echo the first selfie and the helmet photo above the question.
for (const number of [1, 6]) {
  if (!story.photos[number]) continue;
  const print = new Image();
  print.alt = "";
  print.src = story.photos[number];
  $("#keepsakes").append(print);
}

function showMemory(index) {
  const photos = $("#photos");
  const spread = $("#spread");
  photos.replaceChildren(...memories[index]);
  photos.classList.toggle("pair", photos.children.length === 2);
  spread.classList.toggle("reverse", index % 2 === 1);
  spread.setAttribute("aria-label", `Memory ${index + 1} of ${memories.length}`);
  const quote = $("#excerpt");
  quote.replaceChildren();
  const parts = (story.memories[index].excerpt || "").split("*");
  parts.forEach((part, i) => {
    if (i % 2 === 0) quote.append(part);
    else {
      const emphasis = document.createElement("em");
      emphasis.textContent = part;
      quote.append(emphasis);
    }
  });
  spread.classList.toggle("solo", !quote.textContent);
}

function reading() {
  return page === letterIndex && main.scrollHeight - main.scrollTop - main.clientHeight > 12;
}
function updateNext() {
  $("#next").hidden = page === questionIndex;
  const label = page === endIndex ? "Start again"
    : page === letterIndex ? (reading() ? "Read on" : "Finish")
    : page === letterIndex - 1 ? "Read letter" : "Next";
  if ($("#next").textContent !== label) $("#next").textContent = label;
}
main.addEventListener("scroll", updateNext, {passive: true});
const observer = new ResizeObserver(updateNext);
observer.observe(main);
observer.observe($("#letter-page"));

function show(target) {
  if (viewer.open || target < 0 || target > endIndex || target === page) return;
  const previous = page;
  if (page === letterIndex) letterScroll = main.scrollTop;
  page = target;
  if (page === 0) {
    letterScroll = 0;
    music.reset();
  } else if (previous === 0) {
    // This runs in the reader's opening gesture, including on mobile.
    music.play();
  }
  const view = !page ? "cover" : page < letterIndex ? "memories"
    : page === letterIndex ? "letter-page" : page === questionIndex ? "question" : "finale";
  document.body.dataset.view = view;
  $("nav").hidden = !page;
  for (const section of main.children) section.hidden = section.id !== view;
  const active = document.getElementById(view);
  if (view === "memories") showMemory(page - 1);
  if (view === "question") resetNo();
  sky.change(view, page);
  main.scrollTop = page === letterIndex ? letterScroll : 0;
  updateNext();
  active.querySelector("[tabindex]").focus({preventScroll:true});
  if (!reduce.matches) {
    active.animate([{opacity: .15}, {opacity: 1}], {duration: 340, easing: "ease-out"});
  }
}

function next() {
  if (page === questionIndex) return;
  if (reading()) {
    main.scrollBy({top: main.clientHeight * .8, behavior: reduce.matches ? "instant" : "smooth"});
  } else {
    show(page === endIndex ? 0 : page + 1);
  }
}
$("#open").addEventListener("click", () => show(1));
$("#yes").addEventListener("click", () => {
  if (page === questionIndex) show(endIndex);
});

// Keep every escape inside the answer area, clear of Yes even at full size.
const answers = $("#answers");
const no = $("#no");
const yes = $("#yes");
function resetNo() {
  no.style.removeProperty("left");
  no.style.removeProperty("top");
}
window.addEventListener("resize", resetNo);
function dodge(event) {
  event.preventDefault();
  if (page !== questionIndex) return;
  const w = answers.clientWidth, h = answers.clientHeight;
  const halfW = no.offsetWidth / 2, halfH = no.offsetHeight / 2;
  const yx = yes.offsetLeft, yy = yes.offsetTop;
  const fullSize = Number(getComputedStyle(yes).getPropertyValue("--growth"));
  const safeX = halfW + yes.offsetWidth * fullSize / 2 + 8;
  const safeY = halfH + yes.offsetHeight * fullSize / 2 + 8;
  const startX = no.offsetLeft, startY = no.offsetTop;
  const destinations = [];
  for (let i = 0; i <= 8; i++) {
    const x = halfW + 4 + (w - 2 * halfW - 8) * i / 8;
    for (let j = 0; j <= 5; j++) {
      const y = halfH + 4 + (h - 2 * halfH - 8) * j / 5;
      if (Math.abs(x - yx) < safeX && Math.abs(y - yy) < safeY) continue;
      const distance = Math.hypot(startX - x, startY - y);
      if (distance > Math.min(w * .3, 115)) destinations.push({x, y});
    }
  }
  if (!destinations.length) return;
  const pick = destinations[Math.floor(Math.random() * destinations.length)];
  no.style.left = pick.x + "px";
  no.style.top = pick.y + "px";
}
no.addEventListener("pointerenter", event => {
  if (event.pointerType === "mouse") dodge(event);
});
no.addEventListener("pointerdown", dodge);
no.addEventListener("click", event => {
  // A keyboard or assistive click has no preceding pointerdown.
  if (event.detail === 0) dodge(event);
});
$("#next").addEventListener("click", next);
$("#back").addEventListener("click", () => show(page - 1));
document.addEventListener("keydown", event => {
  if (viewer.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowRight" && page !== endIndex) {
    event.preventDefault();
    next();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    show(page - 1);
  }
});

let touch = null;
main.addEventListener("touchstart", event => {
  touch = event.touches.length === 1 && !event.target.closest("#answers") ? event.touches[0] : null;
}, {passive:true});
main.addEventListener("touchcancel", () => touch = null);
main.addEventListener("touchend", event => {
  if (!touch || event.touches.length || viewer.open) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) < 54 || Math.abs(dx) <= Math.abs(dy) * 1.6) return;
  if (event.cancelable) event.preventDefault();
  if (dx > 0) show(page - 1);
  else if (page !== endIndex && !reading()) next();
}, {passive:false});
