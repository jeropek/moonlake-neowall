// Moonlake for Wallpaper Engine (web wallpaper).
// The same four passes, RGBA16F HDR targets and textures as the neowall shader:
// Scene (full size) -> Bright (1/4) -> Blur (1/4) -> Image (screen).
const canvas = document.getElementById('canvas');
const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false });

const settings = { fps: 30 }; // safe limit until Wallpaper Engine reports the user's setting
window.wallpaperPropertyListener = {
    applyGeneralProperties: function (properties) {
        if (properties.fps) settings.fps = properties.fps;
    }
};

const vertexSource = `#version 300 es
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const BLOOM_SCALE = 0.25; // the "scale 0.25" of the Bright and Blur passes
const IMAGES = { noise: 'moonlake-noise.png', lroc: 'moonlake-lroc.jpg' };
const images = { noise: null, lroc: null };
let S = null; // everything that lives on the GPU

function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
    }
    return shader;
}

function makeProgram(fragmentSource) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.error(gl.getProgramInfoLog(p));
    }
    const u = {};
    for (const name of ['iResolution', 'iTime', 'iDate', 'iChannel0', 'iChannel1']) {
        u[name] = gl.getUniformLocation(p, name); // null if the pass does not use it
    }
    return { program: p, u: u };
}

function makeTexture(w, h, internal, type, wrap) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
}

function makeTarget(w, h) {
    const tex = makeTexture(w, h, S.hdr ? gl.RGBA16F : gl.RGBA8, S.hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex: tex, fbo: fbo, w: w, h: h };
}

function uploadImage(slot) {
    const img = images[slot];
    if (!img || !S) return;
    gl.bindTexture(gl.TEXTURE_2D, S[slot]);
    // Wallpaper Engine images keep file row order (top row at v = 0), the same
    // orientation neowall binds them with.
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    S.uploaded[slot] = true;
}

function loadImages() {
    for (const slot in IMAGES) {
        const img = new Image();
        img.onload = function () {
            images[slot] = img;
            uploadImage(slot);
        };
        img.src = IMAGES[slot];
    }
}

function sizeTargets() {
    const w = Math.max(1, canvas.width);
    const h = Math.max(1, canvas.height);
    if (S.scene) {
        for (const name of ['scene', 'bright', 'blur']) {
            gl.deleteTexture(S[name].tex);
            gl.deleteFramebuffer(S[name].fbo);
        }
    }
    S.scene = makeTarget(w, h);
    S.bright = makeTarget(Math.max(1, Math.round(w * BLOOM_SCALE)), Math.max(1, Math.round(h * BLOOM_SCALE)));
    S.blur = makeTarget(Math.max(1, Math.round(w * BLOOM_SCALE)), Math.max(1, Math.round(h * BLOOM_SCALE)));
}

function resize() {
    const w = Math.max(1, Math.round(window.innerWidth));
    const h = Math.max(1, Math.round(window.innerHeight));
    if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        if (S) sizeTargets();
    }
}

function setup() {
    const hdr = gl.getExtension('EXT_color_buffer_float') !== null ||
                gl.getExtension('EXT_color_buffer_half_float') !== null;
    S = {
        hdr: hdr,
        pass: {
            scene: makeProgram(MOONLAKE_SHADERS.Scene),
            bright: makeProgram(MOONLAKE_SHADERS.Bright),
            blur: makeProgram(MOONLAKE_SHADERS.Blur),
            image: makeProgram(MOONLAKE_SHADERS.Image)
        },
        vao: gl.createVertexArray(),
        noise: makeTexture(1, 1, gl.RGBA8, gl.UNSIGNED_BYTE, gl.REPEAT),
        lroc: makeTexture(1, 1, gl.RGBA8, gl.UNSIGNED_BYTE, gl.REPEAT),
        uploaded: { noise: false, lroc: false }
    };
    canvas.width = 0; // force resize() to size the targets
    canvas.height = 0;
    resize();
    for (const slot of ['noise', 'lroc']) {
        if (images[slot]) uploadImage(slot);
    }
}

function setUniforms(p, w, h, time, date, ch0, ch1) {
    gl.useProgram(p.program);
    if (p.u.iResolution) gl.uniform3f(p.u.iResolution, w, h, 1.0);
    if (p.u.iTime) gl.uniform1f(p.u.iTime, time);
    if (p.u.iDate) gl.uniform4f(p.u.iDate, date[0], date[1], date[2], date[3]);
    if (p.u.iChannel0) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, ch0);
        gl.uniform1i(p.u.iChannel0, 0);
    }
    if (p.u.iChannel1) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, ch1);
        gl.uniform1i(p.u.iChannel1, 1);
    }
}

function drawPass(p, target, ch0, ch1, time, date) {
    gl.bindVertexArray(S.vao);
    if (target) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
        gl.viewport(0, 0, target.w, target.h);
        setUniforms(p, target.w, target.h, time, date, ch0, ch1);
    } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        setUniforms(p, canvas.width, canvas.height, time, date, ch0, ch1);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// iDate, as neowall fills it: year, month (1..12), day, seconds of the local day.
function localDate() {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate(),
            now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000];
}

// Seconds since the wallpaper started, the same clock neowall drives the
// shader with: it sets the drifting water and the star twinkle. The water
// does not repeat, so the time is not wrapped; float32 stays exact enough for
// weeks of running (about 1 ms resolution after a day).
const startTime = performance.now() / 1000;
function shaderTime() {
    return performance.now() / 1000 - startTime;
}

function render() {
    if (!S) return;
    const t = shaderTime();
    const date = localDate();
    const noise = S.noise;
    const lroc = S.lroc;
    drawPass(S.pass.scene, S.scene, noise, lroc, t, date);
    drawPass(S.pass.bright, S.bright, S.scene.tex, noise, t, date);
    drawPass(S.pass.blur, S.blur, S.bright.tex, noise, t, date);
    drawPass(S.pass.image, null, S.scene.tex, S.blur.tex, t, date);
}

canvas.addEventListener('webglcontextlost', function (event) {
    event.preventDefault(); // lets the browser restore the context
});
canvas.addEventListener('webglcontextrestored', function () {
    S = null;
    setup();
});
window.addEventListener('resize', resize);

setup();
loadImages();

let last = performance.now() / 1000;
let fpsThreshold = 0;
function loop() {
    window.requestAnimationFrame(loop);
    const now = performance.now() / 1000;
    const dt = Math.min(now - last, 1);
    last = now;
    const interval = 1 / settings.fps;
    fpsThreshold += dt;
    if (fpsThreshold < interval) return;
    fpsThreshold %= interval;
    render();
}
window.requestAnimationFrame(loop);
