/* Mainstreet Acres — hero dust motes + sun rays (GPU shader).
   WebGL so it runs on every phone and browser (WebGPU isn't on all of them yet).
   Drawn with mix-blend-mode: screen, so black = no change to the photo.
   Pauses off screen; skipped entirely for "reduce motion". */
(function () {
  "use strict";
  var canvas = document.querySelector("canvas.dust");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { if (canvas) canvas.remove(); return; }
  var gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) { canvas.remove(); return; }

  var fs = [
    "precision mediump float;uniform vec2 r;uniform float t;",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "void main(){",
    " vec2 uv=gl_FragCoord.xy/r; vec2 p=uv*vec2(r.x/r.y,1.);",
    " vec2 s=vec2(.92*r.x/r.y,1.2); vec2 d=p-s; float ang=atan(d.y,d.x);",
    " float rays=.55+.45*sin(ang*16.+t*.12)*sin(ang*6.-t*.08);",
    " float fall=smoothstep(1.7,.05,length(d));",
    " vec3 col=vec3(1.,.8,.52)*rays*fall*.2;",
    " float dust=0.;",
    " for(int i=0;i<3;i++){",
    "  float fi=float(i); float sc=7.+fi*6.;",
    "  vec2 q=p*sc+vec2(t*(.06+fi*.03),-t*(.035+fi*.02));",
    "  vec2 id=floor(q); vec2 f=fract(q)-.5; float rnd=h(id+fi*13.);",
    "  vec2 o=vec2(h(id+1.7),h(id+4.3))-.5;",
    "  float m=smoothstep(.07-fi*.015,.0,length(f-o*.6))*step(.8,rnd);",
    "  float tw=.45+.55*sin(t*1.3+rnd*40.);",
    "  dust+=m*tw*(.55+fi*.2);",
    " }",
    " col+=vec3(1.,.88,.66)*dust*(.25+fall*.9);",
    " gl_FragColor=vec4(col,1.);",
    "}"
  ].join("\n");

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t");
  var visible = true, start = performance.now();

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function frame(now) {
    if (!visible) return;
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, (now - start) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  size();
  window.addEventListener("resize", size);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { var was = visible; visible = en[0].isIntersecting; if (visible && !was) requestAnimationFrame(frame); }).observe(canvas);
  }
  requestAnimationFrame(frame);
})();
