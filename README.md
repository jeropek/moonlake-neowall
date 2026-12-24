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
live at the very top of `shaders/moonlake.glsl` — `LAT`, `LON` and `TZ`.

## Credits

Lunar map: LRO colour map, [NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720).
