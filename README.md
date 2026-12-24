# Moonlake

A live wallpaper for NeoWall inspired by the Lake of Moons in Bloodborne.

![Moonlake: day and night](preview.jpg)

## Requirements

- NeoWall 0.11.1 or newer
- everything else is in this repository

## Installation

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

To install it locally instead, copy `wallpaper-engine/moonlake/` somewhere
outside the repository, then in Wallpaper Engine open Wallpaper Editor and drag
`index.html` onto *Create Wallpaper*.

`wallpaper-engine/build.py` regenerates `moonlake/shaders.js` (the four passes
as WebGL 2 fragment shaders) from `shaders/moonlake.glsl`:

```sh
python3 wallpaper-engine/build.py
```

The web version keeps the passes, their resolutions (Scene 1:1, Bright and Blur
0.25) and the RGBA16F HDR targets of the NeoWall shader, so it looks the same:
`iDate` comes from the local clock and `iTime` counts seconds since the
wallpaper started. It renders the same frame as `neowall render` to within
0.02/255 on average.

## Configuration

The sky is computed for Moscow time by default. Latitude, longitude and time zone
live at the very top of `shaders/moonlake.glsl` — `LAT`, `LON` and `TZ`.

## Credits

Lunar map: LRO colour map, [NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720).
