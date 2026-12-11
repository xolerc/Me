/* XOLERIC PRO MAX — interaction layer. Does not edit or replace any text. */
(function () {
  'use strict';
  var reduce = false, coarse = false;
  try {
    reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  } catch (e) {}
  var fine = !coarse && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var glow, pointerX = -500, pointerY = -500, glowX = -500, glowY = -500, raf = 0;
  var alive = true;

  function addGlow() {
    if (!fine || reduce || !document.body) return;
    glow = document.createElement('div');
    glow.className = 'pm-cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    function draw() {
      raf = 0;
      if (!alive || !glow) return;
      glowX += (pointerX - glowX) * .14;
      glowY += (pointerY - glowY) * .14;
      glow.style.transform = 'translate3d(' + glowX.toFixed(1) + 'px,' + glowY.toFixed(1) + 'px,0) translate(-50%,-50%)';
      if (Math.abs(pointerX-glowX) > .5 || Math.abs(pointerY-glowY) > .5) raf = requestAnimationFrame(draw);
    }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      pointerX=e.clientX; pointerY=e.clientY;
      glow.classList.add('is-active');
      if (!raf) raf=requestAnimationFrame(draw);
    }, {passive:true});
    window.addEventListener('pointerleave', function(){ if(glow) glow.classList.remove('is-active'); }, {passive:true});
    document.addEventListener('visibilitychange', function(){ alive=!document.hidden; if(!alive && raf){cancelAnimationFrame(raf);raf=0;} });
  }

  function enhanceCards() {
    var cards = document.querySelectorAll('.project-card');
    cards.forEach(function(card) {
      if (card.dataset.pmReady) return;
      card.dataset.pmReady = '1';
      if (fine && !reduce) {
        card.addEventListener('pointermove', function(e) {
          var r=card.getBoundingClientRect();
          var x=(e.clientX-r.left)/Math.max(r.width,1);
          var y=(e.clientY-r.top)/Math.max(r.height,1);
          card.style.setProperty('--pm-x',(x*100).toFixed(1)+'%');
          card.style.setProperty('--pm-y',(y*100).toFixed(1)+'%');
          card.style.setProperty('--pm-ry',((x-.5)*10).toFixed(2)+'deg');
          card.style.setProperty('--pm-rx',((.5-y)*8).toFixed(2)+'deg');
          card.classList.add('pm-hover');
        }, {passive:true});
        card.addEventListener('pointerleave', function(){
          card.classList.remove('pm-hover');
          card.style.setProperty('--pm-rx','0deg');
          card.style.setProperty('--pm-ry','0deg');
        }, {passive:true});
      }
    });
  }

  function enhanceButtons() {
    if (!fine || reduce) return;
    document.querySelectorAll('.btn').forEach(function(button) {
      if (button.dataset.pmButtonReady) return;
      button.dataset.pmButtonReady = '1';
      button.addEventListener('pointermove', function(e) {
        if (e.pointerType !== 'mouse') return;
        var r = button.getBoundingClientRect();
        button.style.setProperty('--pm-x', ((e.clientX-r.left)/Math.max(r.width,1)*100).toFixed(1)+'%');
        button.style.setProperty('--pm-y', ((e.clientY-r.top)/Math.max(r.height,1)*100).toFixed(1)+'%');
      }, {passive:true});
      button.addEventListener('pointerleave', function() {
        button.style.setProperty('--pm-x','50%');
        button.style.setProperty('--pm-y','50%');
      }, {passive:true});
    });
  }

  function revealElements() {
    var selectors = '.about-content, .section-head, .cube-stage, .contact-box, .site-footer .footer-nav, .site-footer .footer-social';
    var nodes = document.querySelectorAll(selectors);
    if (reduce || !('IntersectionObserver' in window)) {
      nodes.forEach(function(n){ n.classList.add('pm-visible'); });
      return;
    }
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('pm-visible');
          io.unobserve(entry.target);
        }
      });
    }, {threshold:.12, rootMargin:'0px 0px -5% 0px'});
    nodes.forEach(function(n){
      if (!n.classList.contains('pm-reveal')) n.classList.add('pm-reveal');
      io.observe(n);
    });
  }

  function init() {
    addGlow();
    enhanceCards();
    enhanceButtons();
    revealElements();
    var grid=document.getElementById('projectsGrid');
    if (grid && window.MutationObserver) {
      var mo=new MutationObserver(function(){ enhanceCards(); });
      mo.observe(grid,{childList:true,subtree:true});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();