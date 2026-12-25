# Moonlake

A live wallpaper for NeoWall and Wallpaper Engine inspired by the Lake of Moons in Bloodborne.

![Moonlake: day and night](preview.jpg)

## Requirements

- NeoWall 0.11.1 or newer
- everything else is in this repository

## NeoWall installation

```sh
cp shaders/* ~/.config/neowall/shaders/
```

In `~/.config/neowall/config.vibe`, set:

```text
shader moonlake.neowall
```

Then reload the wallpaper:

```sh
neowall reload
```

If you'd like to render a frame without touching your desktop:

```sh
neowall render moonlake.neowall --at 00:15 -o bloodmoon.png
```

## Wallpaper Engine

The same shader also runs in Wallpaper Engine as a web wallpaper. It lives in
`wallpaper-engine/moonlake/` and is published in the Steam Workshop:

<https://steamcommunity.com/sharedfiles/filedetails/?id=3862475292>

## Configuration

The sky is computed for Moscow time by default. Latitude, longitude and time zone
live at the very top of `shaders/moonlake.glsl` — `LAT`, `LON` and `TZ`:

```glsl
#define LAT 55.7558
#define LON 37.6173
#define TZ  3.0
```

### Wallpaper Engine version

`wallpaper-engine/moonlake/` has no `.glsl` file: the shader is baked into
`shaders.js`, one copy per pass (Scene, Bright, Blur, Image). `LAT`, `LON` and
`TZ` are repeated in all four copies, so change them in each one — the four
blocks at the top of the pass bodies, `grep -c '#define LAT' shaders.js` prints
4:

```sh
cd wallpaper-engine/moonlake
sed -i 's/^#define LAT .*/#define LAT 59.9343/; s/^#define LON .*/#define LON 30.3351/; s/^#define TZ .*/#define TZ  3.0/' shaders.js
```

The frame rate is a wallpaper property: Wallpaper Engine hands the user's limit
to `app.js` (`applyGeneralProperties`). Until it does, `app.js` uses
`const settings = { fps: 30 }` at the top of the file.

The bloom size is `BLOOM_SCALE = 0.25` in `app.js` — the `scale 0.25` of the
Bright and Blur passes in `shaders/moonlake.neowall`.

## Credits

Lunar map: LRO colour map, [NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720).
