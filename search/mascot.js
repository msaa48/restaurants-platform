/* SHG AI — الوش المتحرك (فيكتور)
   نفس وش العمّ صاحب العمامة المعتمد في search/faces/guide.png، لكن مبني أجزاء:
   عينين، حواجب، بق، خدود، دنين (S و G)، مناخير (h)، راس وعمامة.
   كل جزء بيتحرك بباراميتر رقمي، والحالات الخمس بتتحوّل بينها بانتقال ناعم مش قطع.
   الصور الـ PNG زي ما هي؛ ده ملف زيادة مش بديل.

   الاستخدام:
     SOHAGMascot.mount(el)   ->  {set,state,blink,talk,seek,destroy}
     SOHAGMascot.svg()       ->  الماركب كنص SVG
   الحالات: idle / think / found / empty / error */
(function (global) {
  'use strict';

  var INK = '#035565';        /* نفس لون الخط في المرجع rgb(3,85,101) */
  var CREAM = '#FDFBF6';      /* نفس البيچ في المرجع rgb(253,251,246) */

  /* مراكز مقيسة على guide.png (320) ÷ 0.75 = شبكة 240 */
  var G = {
    faceX: 120, mouthY: 159.5,
    eyeLY: 126, eyeLX: 89, eyeLRX: 15.6, eyeLRY: 15.2,
    eyeRY: 126, eyeRX: 151.5, eyeRRX: 17.2, eyeRRY: 16,
    browLY: 108, browLX0: 70, browLX1: 97.5,
    browRY: 108, browRX0: 133, browRX1: 166.5,
    neckX: 120, neckY: 202
  };

  /* الحالات: كل رقم باراميتر، والتويين بيعمل بينها ليرب */
  var STATES = {
    idle: {
      eye: 1, squint: 0, happy: 0, gx: 0, gy: 0,
      browYL: 0, browYR: 0, browTL: 0, browTR: 0,
      mw: 33, mdip: 13.5, mopen: 3, mx: 0,
      cheek: 1, tear: 0, tilt: 0, sway: 1, noseY: 0, mdy: 0
    },
    think: {
      eye: 1, squint: 0.10, happy: 0, gx: -3.6, gy: -4.4,
      browYL: -1.5, browYR: -6, browTL: 2, browTR: -10,
      mw: 14, mdip: 9, mopen: 4, mx: 10, mdy: 6.5,
      cheek: 0.85, tear: 0, tilt: -2.6, sway: 0.5, noseY: 0
    },
    found: {
      eye: 1, squint: 1, happy: 1, gx: 0, gy: 0,
      browYL: -3.5, browYR: -3.5, browTL: -5, browTR: 5,
      mw: 34, mdip: 14, mopen: 18, mx: 0, mdy: 5.5,
      cheek: 1.3, tear: 0, tilt: 0, sway: 0.4, noseY: -1
    },
    empty: {
      eye: 1, squint: 0.06, happy: 0, gx: 0, gy: 3.8,
      browYL: -1, browYR: -1, browTL: -14, browTR: 14,
      mw: 21, mdip: -4, mopen: 3, mx: 0, mdy: 14,
      cheek: 0.7, tear: 1, tilt: 2.6, sway: 0.6, noseY: 1
    },
    error: {
      eye: 1.13, squint: 0, happy: 0, gx: 0, gy: 0,
      browYL: -8, browYR: -8, browTL: 0, browTR: 0,
      mw: 12, mdip: 2, mopen: 24, mx: 0,
      cheek: 0.9, tear: 0, tilt: 0, sway: 0.3, noseY: 0, mdy: 7
    }
  };

  /* تدرّج الانتقال لكل باراميتر: [يبدأ عند كام من المدة، يخلص عند كام].
     الستارة دي هي اللي بتخلي العين تقفل الأول وبعدها تبقى شيرات، مش الاتنين مع بعض. */
  var STAGE = {
    squint: [0, 0.48], happy: [0.42, 1],
    mopen: [0.08, 1], mdip: [0.05, 1],
    tear: [0.45, 1], tilt: [0, 1]
  };
  var DUR = 420;

  var uid = 0;
  var rm = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)');

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clone(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeBack(t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  var BOUNCY = { mopen: 1, mdip: 1 };

  /* ---------- أشكال ---------- */

  /* العين: منحنى فوق وتحت، والقوس بيوصل ٧٥٪ من تحكم الكنترول فبنضرب في ١.٣٤ */
  function eyePath(cx, cy, rx, ry, open) {
    var top = ry * 1.34, bot = ry * 1.34 * clamp(open, 0, 1.35);
    return 'M' + (cx - rx) + ' ' + cy +
      'C' + (cx - rx * 0.93) + ' ' + (cy - top) + ' ' + (cx + rx * 0.93) + ' ' + (cy - top) + ' ' + (cx + rx) + ' ' + cy +
      'C' + (cx + rx * 0.93) + ' ' + (cy + bot) + ' ' + (cx - rx * 0.93) + ' ' + (cy + bot) + ' ' + (cx - rx) + ' ' + cy + 'Z';
  }

  /* شيرة العين المبتسمة: اليسرى > واليمنى < */
  function chevronPath(cx, cy, dir) {
    return 'M' + (cx - 8.5 * dir) + ' ' + (cy - 8.5) + 'L' + (cx + 7 * dir) + ' ' + cy + 'L' + (cx - 8.5 * dir) + ' ' + (cy + 8.5);
  }

  /* خط الشفّة: dip = نزلة البق الحقيقية في النص */
  function lipPath(cx, cy, w, dip) {
    var c = cy + dip * 1.33;
    return 'M' + (cx - w) + ' ' + cy + 'C' + (cx - w * 0.75) + ' ' + c + ' ' + (cx + w * 0.75) + ' ' + c + ' ' + (cx + w) + ' ' + cy;
  }

  function mouthFillPath(cx, cy, w, dip, open) {
    var c = cy + (dip + open) * 1.33;
    return lipPath(cx, cy, w, dip) + 'C' + (cx + w * 0.75) + ' ' + c + ' ' + (cx - w * 0.75) + ' ' + c + ' ' + (cx - w) + ' ' + cy + 'Z';
  }

  function cheekMarks(side) {
    var s = '';
    for (var i = 0; i < 3; i++) {
      var x = (side < 0 ? 71 : 169) + side * -i * 6.2;
      s += '<path d="M' + x + ' 156 L' + (x + side * 5) + ' 146" />';
    }
    return s;
  }

  /* ---------- الماركب ---------- */

  function svgMarkup(id) {
    var g = G;
    return '' +
      '<svg class="shg-mascot" viewBox="0 0 240 240" width="100%" height="100%" role="img" aria-label="وش SHG AI" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><clipPath id="' + id + '-mouthclip"><path id="' + id + '-clip" d="' + mouthFillPath(g.faceX, g.mouthY, 33.5, 23, 3) + '"/></clipPath></defs>' +
      '<g id="' + id + '-root">' +
        '<g id="' + id + '-head">' +
          '<path id="' + id + '-face" d="M120 94 C158 94 187 116 190 150 C190 180 156 202 120 202 C84 202 50 180 50 150 C53 116 82 94 120 94 Z" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/>' +
          '<g id="' + id + '-earL" transform="translate(0 -1)" fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M53 110 C44 101 30 103 28 113 C26 123 38 126 44 130 C51 135 50 147 41 150 C32 153 26 148 25 141" stroke-width="6.4"/>' +
            '<path d="M37 117 C32 117 31 125 36 127" stroke-width="3.4"/>' +
          '</g>' +
          '<g id="' + id + '-earR" transform="translate(0 -1)" fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M204 110 C194 102 182 108 181 120 C180 136 192 148 203 145 C213 142 214 132 213 126 L196 126" stroke-width="6.4"/>' +
            '<path d="M192 121 C187 121 186 129 191 130" stroke-width="3.4"/>' +
          '</g>' +
          '<g id="' + id + '-cheekL" fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-width="3.4">' + cheekMarks(-1) + '</g>' +
          '<g id="' + id + '-cheekR" fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-width="3.4">' + cheekMarks(1) + '</g>' +
          '<path id="' + id + '-browL" d="M70 114 Q85 103 98 111" fill="none" stroke="' + INK + '" stroke-width="6.2" stroke-linecap="round"/>' +
          '<path id="' + id + '-browR" d="M133 111 Q152 102 166.5 114" fill="none" stroke="' + INK + '" stroke-width="6.2" stroke-linecap="round"/>' +
          '<g id="' + id + '-eyeL">' +
            '<path id="' + id + '-eyeLring" d="' + eyePath(g.eyeLX, g.eyeLY, g.eyeLRX, g.eyeLRY, 1) + '" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="4.8" stroke-linejoin="round"/>' +
            '<g id="' + id + '-eyeLpupil">' +
              '<circle cx="' + (g.eyeLX + 1.9) + '" cy="' + (g.eyeLY - 0.6) + '" r="10.2" fill="' + INK + '"/>' +
              '<circle cx="' + (g.eyeLX + 5.4) + '" cy="' + (g.eyeLY - 4.2) + '" r="4.4" fill="' + CREAM + '"/>' +
              '<circle cx="' + (g.eyeLX - 1) + '" cy="' + (g.eyeLY + 4.2) + '" r="1.9" fill="' + CREAM + '"/>' +
            '</g>' +
            '<path id="' + id + '-eyeLhappy" d="' + chevronPath(g.eyeLX, g.eyeLY, 1) + '" fill="none" stroke="' + INK + '" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>' +
          '</g>' +
          '<g id="' + id + '-eyeR">' +
            '<path id="' + id + '-eyeRring" d="' + eyePath(g.eyeRX, g.eyeRY, g.eyeRRX, g.eyeRRY, 1) + '" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="4.8" stroke-linejoin="round"/>' +
            '<path id="' + id + '-eyeRtail" d="M162 133 C168 137 173 135 172 129" fill="none" stroke="' + INK + '" stroke-width="4.8" stroke-linecap="round"/>' +
            '<g id="' + id + '-eyeRpupil">' +
              '<circle cx="' + (g.eyeRX - 1.6) + '" cy="' + (g.eyeRY - 0.4) + '" r="10.6" fill="' + INK + '"/>' +
              '<circle cx="' + (g.eyeRX + 2.2) + '" cy="' + (g.eyeRY - 4.4) + '" r="4.6" fill="' + CREAM + '"/>' +
              '<circle cx="' + (g.eyeRX - 4.6) + '" cy="' + (g.eyeRY + 4.4) + '" r="2" fill="' + CREAM + '"/>' +
            '</g>' +
            '<path id="' + id + '-eyeRhappy" d="' + chevronPath(g.eyeRX, g.eyeRY, -1) + '" fill="none" stroke="' + INK + '" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>' +
          '</g>' +
          '<g id="' + id + '-nose" fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-width="6.6">' +
            '<path d="M110.5 130 C110 141 110 152 110.5 159"/>' +
            '<path d="M110.5 143 C114 134 129 136 130 146 L130 159.5"/>' +
          '</g>' +
          '<g id="' + id + '-mouth">' +
            '<path id="' + id + '-mouthFill" fill="' + INK + '" opacity="0" d=""/>' +
            '<ellipse id="' + id + '-tongue" cx="120" cy="180" rx="15" ry="6" fill="' + CREAM + '" clip-path="url(#' + id + '-mouthclip)" opacity="0"/>' +
            '<path id="' + id + '-lipLine" d="' + lipPath(g.faceX, g.mouthY, 33.5, 23) + '" fill="none" stroke="' + INK + '" stroke-width="4.2" stroke-linecap="round"/>' +
            '<path id="' + id + '-lip" d="" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
            '<path id="' + id + '-chin" d="" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
          '</g>' +
          '<path id="' + id + '-tear" d="M159 148 C153 157 151 162 155 166 C159 170 165 166 164 160 C163 154 161 151 159 148 Z" fill="' + CREAM + '" stroke="' + INK + '" stroke-width="3.2" stroke-linejoin="round" opacity="0"/>' +
        '</g>' +
        '<g id="' + id + '-turban">' +
          '<path id="' + id + '-turbanDome" stroke-width="5.2" d="M50 106 C47 86 56 70 70 57 C86 44 104 38 120 37 C138 38 158 45 173 60 C184 72 191 88 190 105 C188 110 180 108 174 103 C150 92 90 92 66 104 C60 108 52 111 50 106 Z" fill="' + CREAM + '" stroke="' + INK + '" stroke-linejoin="round"/>' +
          '<g fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-width="3.4">' +
            '<path d="M60 80 C70 72 84 64 98 59 C112 54 132 50 148 51 C160 52 172 58 180 68"/>' +
            '<path d="M64 93.5 C76 86 90 79 104 73 C118 67 134 63 150 63.5 C164 64 176 70 184 80"/>' +
            '<path d="M64 99.5 C76 93 90 88 104 84 C118 80 134 78 150 79.5 C164 81 176 86 186 95"/>' +
            '<path d="M98 47 C97 54 94 61 88 68"/>' +
          '</g>' +
        '</g>' +
        '</g>' +
      '</g>' +
      '</svg>';
  }

  function mount(el, opts) {
    opts = opts || {};
    var id = 'shgm' + (++uid);
    el.innerHTML = svgMarkup(id);
    var $ = function (n) { return el.querySelector('#' + id + '-' + n); };
    var R = {
      root: $('root'), head: $('head'), turban: $('turban'),
      browL: $('browL'), browR: $('browR'),
      eyeLring: $('eyeLring'), eyeRring: $('eyeRring'),
      eyeLpupil: $('eyeLpupil'), eyeRpupil: $('eyeRpupil'),
      eyeLhappy: $('eyeLhappy'), eyeRhappy: $('eyeRhappy'), eyeRtail: $('eyeRtail'),
      nose: $('nose'),
      mouthFill: $('mouthFill'), lipLine: $('lipLine'), clip: $('clip'),
      tongue: $('tongue'), lip: $('lip'), chin: $('chin'),
      cheekL: $('cheekL'), cheekR: $('cheekR'), tear: $('tear')
    };
    var len = { L: R.eyeLhappy.getTotalLength(), R: R.eyeRhappy.getTotalLength() };
    R.eyeLhappy.setAttribute('stroke-dasharray', len.L);
    R.eyeRhappy.setAttribute('stroke-dasharray', len.R);

    var cur = clone(STATES.idle);
    var tw = { from: clone(cur), to: clone(cur), start: 0, active: false, dur: DUR };
    var t = 0, state = 'idle', talking = false;
    var blinkAt = 2200 + Math.random() * 2600, blinkStart = -9999, blinkCur = 0;

    function blinkPulse(dt) {
      if (dt < 0 || dt > 380) return 0;
      var p = dt / 380;
      return p < 0.4 ? Math.sin((p / 0.4) * Math.PI / 2) : Math.cos(((p - 0.4) / 0.6) * Math.PI / 2);
    }

    function paramsAt(ms) {
      if (!tw.active) return clone(tw.to);
      var out = {};
      for (var k in tw.to) {
        var st = STAGE[k] || [0, 1];
        var p = clamp((ms / tw.dur - st[0]) / (st[1] - st[0]), 0, 1);
        var e = BOUNCY[k] ? easeBack(p) : easeInOut(p);
        out[k] = lerp(tw.from[k], tw.to[k], e);
      }
      return out;
    }

    function render() {
      var p = cur;
      var breathe = Math.sin(t / 1150) * 0.0075;
      var sway = Math.sin(t / 1650) * 1.15 * (p.sway === undefined ? 1 : p.sway);
      var tilt = p.tilt + sway;
      R.root.setAttribute('transform',
        'translate(' + G.neckX + ' ' + G.neckY + ') rotate(' + tilt.toFixed(3) + ') scale(' + (1 + breathe).toFixed(4) + ') translate(' + (-G.neckX) + ' ' + (-G.neckY) + ')');

      var open = clamp(p.eye * (1 - blinkCur), 0.03, 1.35);
      var sq = clamp(open * (1 - p.squint * 0.97), 0.03, 1.35);
      R.eyeLring.setAttribute('d', eyePath(G.eyeLX, G.eyeLY, G.eyeLRX, G.eyeLRY, sq));
      R.eyeRring.setAttribute('d', eyePath(G.eyeRX, G.eyeRY, G.eyeRRX, G.eyeRRY, sq));

      var pup = clamp(open * 1.5, 0, 1) * (1 - p.happy);
      R.eyeLpupil.setAttribute('transform', 'translate(' + p.gx + ' ' + p.gy + ')');
      R.eyeRpupil.setAttribute('transform', 'translate(' + p.gx + ' ' + p.gy + ')');
      R.eyeLpupil.setAttribute('opacity', pup.toFixed(3));
      R.eyeRpupil.setAttribute('opacity', pup.toFixed(3));
      R.eyeLring.setAttribute('opacity', (1 - p.happy).toFixed(3));
      R.eyeRring.setAttribute('opacity', (1 - p.happy).toFixed(3));
      R.eyeRtail.setAttribute('opacity', (1 - p.happy).toFixed(3));

      R.eyeLhappy.setAttribute('stroke-dashoffset', (len.L * (1 - p.happy)).toFixed(2));
      R.eyeRhappy.setAttribute('stroke-dashoffset', (len.R * (1 - p.happy)).toFixed(2));
      R.eyeLhappy.setAttribute('opacity', clamp(p.happy * 2, 0, 1).toFixed(3));
      R.eyeRhappy.setAttribute('opacity', clamp(p.happy * 2, 0, 1).toFixed(3));

      R.browL.setAttribute('transform', 'translate(0 ' + p.browYL.toFixed(2) + ') rotate(' + p.browTL.toFixed(2) + ' ' + G.browLX0 + ' ' + G.browLY + ')');
      R.browR.setAttribute('transform', 'translate(0 ' + p.browYR.toFixed(2) + ') rotate(' + p.browTR.toFixed(2) + ' ' + G.browRX1 + ' ' + G.browRY + ')');
      R.nose.setAttribute('transform', 'translate(0 ' + p.noseY.toFixed(2) + ')');

      var mopen = Math.max(0, p.mopen + (talking ? 9 + 7 * Math.sin(t / 95) : 0));
      var mx = G.faceX + p.mx, my = G.mouthY + (p.mdy || 0);
      /* حماية: البق ما يطلعش في المناخير (المناخير بتخلص عند ١٥٩.٥) */
      var mtop = my + Math.min(p.mdip, 0);
      if (mtop < 166) my += 166 - mtop;
      R.lipLine.setAttribute('d', lipPath(mx, my, p.mw, p.mdip));
      var fillD = mouthFillPath(mx, my, p.mw, p.mdip, mopen);
      R.mouthFill.setAttribute('d', fillD);
      R.clip.setAttribute('d', fillD);
      R.mouthFill.setAttribute('opacity', clamp((mopen - 2) / 5, 0, 1).toFixed(3));
      R.tongue.setAttribute('opacity', (clamp((mopen - 11) / 10, 0, 1) * clamp((p.mdip - 4) / 6, 0, 1)).toFixed(3));
      R.tongue.setAttribute('cx', mx);
      R.tongue.setAttribute('cy', my + p.mdip + mopen * 0.82);
      R.tongue.setAttribute('rx', Math.max(6, p.mw * 0.46));
      R.tongue.setAttribute('ry', Math.max(2, mopen * 0.26));

      var under = my + p.mdip + mopen + 2, uw = p.mw * 0.5;
      R.lip.setAttribute('d', 'M' + (mx - uw) + ' ' + under + 'Q' + mx + ' ' + (under + 6) + ' ' + (mx + uw) + ' ' + under);
      R.chin.setAttribute('d', 'M' + (mx - uw * 0.55) + ' ' + (under + 9) + 'Q' + mx + ' ' + (under + 13) + ' ' + (mx + uw * 0.55) + ' ' + (under + 9));
      var closed = clamp(1 - (mopen - 6) / 6, 0, 1).toFixed(3);
      R.lip.setAttribute('opacity', closed);
      R.chin.setAttribute('opacity', closed);

      R.cheekL.setAttribute('opacity', clamp(p.cheek, 0, 1).toFixed(3));
      R.cheekR.setAttribute('opacity', clamp(p.cheek, 0, 1).toFixed(3));
      R.cheekL.setAttribute('transform', 'translate(77 151) scale(' + p.cheek.toFixed(3) + ') translate(-77 -151)');
      R.cheekR.setAttribute('transform', 'translate(163 151) scale(' + p.cheek.toFixed(3) + ') translate(-163 -151)');
      R.tear.setAttribute('opacity', clamp(p.tear, 0, 1).toFixed(3));
      R.tear.setAttribute('transform', 'translate(0 ' + ((1 - clamp(p.tear, 0, 1)) * -6).toFixed(2) + ')');
    }

    function step(dt) {
      t += dt;
      if (tw.active) {
        cur = paramsAt(t - tw.start);
        if (t - tw.start >= tw.dur) { tw.active = false; cur = clone(tw.to); }
      }
      if (state !== 'found' && t > blinkAt) { blinkStart = t; blinkAt = t + 2400 + Math.random() * 3400; }
      blinkCur = blinkPulse(t - blinkStart);
    }

    var raf = null, last = 0;
    function loop(now) {
      var dt = last ? Math.min(now - last, 60) : 16;
      last = now;
      step(dt);
      render();
      raf = global.requestAnimationFrame(loop);
    }

    var still = rm && rm.matches;
    if (still) { render(); } else { raf = global.requestAnimationFrame(loop); }

    var api = {
      el: el,
      set: function (name) {
        if (!STATES[name] || name === state) return api;
        tw.from = clone(cur); tw.to = clone(STATES[name]); tw.start = t; tw.active = true;
        state = name;
        if (still) { cur = clone(tw.to); render(); }
        return api;
      },
      get state() { return state; },
      blink: function () { blinkStart = t; if (still) { blinkCur = 1; render(); } return api; },
      talk: function (on) { talking = !!on; if (still) render(); return api; },
      /* للاختبار والتصوير: يوقف الزمن عند لحظة معينة من الانتقال */
      seek: function (name, ms) {
        tw.from = clone(cur); tw.to = clone(STATES[name] || STATES.idle);
        tw.start = t - (ms || 0); tw.active = true; state = name;
        blinkCur = 0; blinkStart = -9999;
        step(0); render();
        if (raf) { global.cancelAnimationFrame(raf); raf = null; }
        return api;
      },
      destroy: function () { if (raf) global.cancelAnimationFrame(raf); raf = null; el.innerHTML = ''; }
    };
    return api;
  }

  global.SOHAGMascot = {
    mount: mount,
    svg: function () { return svgMarkup('shgm' + (++uid)); },
    states: Object.keys(STATES),
    STATES: STATES,
    INK: INK, CREAM: CREAM
  };
})(window);
