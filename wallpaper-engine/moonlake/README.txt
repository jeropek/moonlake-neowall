Moonlake — the NeoWall shader as a Wallpaper Engine web wallpaper (WebGL 2).

Files:
  index.html           the wallpaper
  app.js               WebGL 2 host: 4 passes, RGBA16F render targets
  shaders.js           the four passes, as WebGL 2 fragment shaders
  moonlake-noise.png   iChannel0 (water noise), copy from shaders/
  moonlake-lroc.jpg    iChannel1 (LRO moon map), copy from shaders/

Install: copy this folder somewhere outside the repository, then in
Wallpaper Engine open Wallpaper Editor and drag index.html onto
Create Wallpaper.

Workshop: https://steamcommunity.com/sharedfiles/filedetails/?id=3862475292

Differences from NeoWall:
  * iDate (year, month, day, seconds of the local day) comes from the local
    clock of the browser; iTime counts seconds since the wallpaper started.
  * Everything else is the same: the same 4 passes, the same resolutions
    (Scene 1:1, Bright and Blur 0.25), the same textures, HDR RGBA16F. Checked
    against `neowall render` — 0.02/255 average difference.
  * If the driver has no floating point render targets (no
    EXT_color_buffer_float/half_float), the passes fall back to 8 bit; the
    image is the same, but the bloom is weaker (HDR values are clipped).
