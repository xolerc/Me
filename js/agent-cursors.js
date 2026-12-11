(function () {
  'use strict';

  var started = false;
  var cancelled = false;
  var timers = [];
  var cursors = [];
  var reducedMotion = false;
  var finePointer = false;

  try {
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  } catch (error) {
    return;
  }

  function center(element, x, y) {
    var rect = element.getBoundingClientRect();
    return {
      x: rect.left + rect.width * (x === undefined ? 0.5 : x),
      y: rect.top + rect.height * (y === undefined ? 0.5 : y)
    };
  }

  function createCursor(className, start) {
    var cursor = document.createElement('span');
    cursor.className = 'agent-cursor ' + className;
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<svg viewBox="0 0 22 26" focusable="false"><path d="M2 1.5 18.5 13l-7 .8-3.7 6.4z" fill="currentColor" stroke="#080910" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    cursor.style.transform = 'translate3d(' + start.x + 'px,' + start.y + 'px,0)';
    document.body.appendChild(cursor);
    cursors.push(cursor);
    return cursor;
  }

  function moveAlong(cursor, points, delay) {
    timers.push(setTimeout(function () {
      if (!cancelled) cursor.classList.add('is-visible');
    }, delay + 70));

    points.forEach(function (point, index) {
      timers.push(setTimeout(function () {
        if (cancelled) return;
        cursor.style.transform = 'translate3d(' + point.x + 'px,' + point.y + 'px,0)';
      }, delay + 250 + index * 760));
    });

    timers.push(setTimeout(function () {
      cursor.classList.remove('is-visible');
      setTimeout(function () { cursor.remove(); }, 260);
    }, delay + 350 + points.length * 760));
  }

  function cancel() {
    if (cancelled) return;
    cancelled = true;
    timers.forEach(clearTimeout);
    cursors.forEach(function (cursor) { cursor.remove(); });
    cursors.length = 0;
  }

  function start() {
    if (started || cancelled || !finePointer || reducedMotion || window.scrollY > 40 || !document.body) return;

    var portrait = document.querySelector('.hero-art');
    var title = document.querySelector('.hero-name');
    var buttons = document.querySelectorAll('.hero-cta .btn');
    var orbit = document.querySelector('.hero-orbit');
    if (!portrait || !title || buttons.length < 2) return;

    started = true;
    var width = window.innerWidth;
    var height = window.innerHeight;
    var portraitRect = portrait.getBoundingClientRect();
    var titleRect = title.getBoundingClientRect();
    var firstButton = center(buttons[0]);
    var secondButton = center(buttons[1]);
    var portraitTop = { x: portraitRect.left + portraitRect.width * .2, y: portraitRect.top + portraitRect.height * .18 };
    var portraitBottom = { x: portraitRect.left + portraitRect.width * .82, y: portraitRect.top + portraitRect.height * .82 };
    var titleMid = { x: titleRect.left + titleRect.width * .7, y: titleRect.top + titleRect.height * .52 };
    var orbitPoint = orbit && getComputedStyle(orbit).display !== 'none'
      ? center(orbit, .72, .24)
      : { x: width * .8, y: height * .38 };

    var first = createCursor('agent-cursor--violet', { x: -32, y: height * .34 });
    var second = createCursor('agent-cursor--ice', { x: width + 32, y: height * .22 });
    var third = createCursor('agent-cursor--rose', { x: width * .58, y: height + 30 });

    moveAlong(first, [portraitTop, portraitBottom, firstButton, { x: width * .58, y: -34 }], 0);
    moveAlong(second, [orbitPoint, titleMid, secondButton, { x: width + 34, y: height * .72 }], 170);
    moveAlong(third, [portraitBottom, titleMid, secondButton, { x: width * .78, y: height + 32 }], 340);
    window.addEventListener('scroll', cancel, { once: true, passive: true });
  }

  window.AgentCursors = { start: start };
})();
