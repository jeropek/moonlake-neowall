# Moonlake

Живые обои для NeoWall по мотивам Озера лунного отражения из Bloodborne.

![Moonlake: сутки](preview.jpg)

## Что нужно

- NeoWall 0.11.1 или новее
- всё остальное — в файлах репозитория

## Установка

```sh
cp shaders/* ~/.config/neowall/shaders/
```

В `~/.config/neowall/config.vibe` укажите:

```text
shader moonlake.neowall
```

и перезагрузите обои:

```sh
neowall reload
```

Если хочется посмотреть кадр, не трогая рабочий стол:

```sh
neowall render moonlake.neowall --at 00:15 -o bloodmoon.png
```

## Настройка

По умолчанию небо считается по московскому времени. Широта, долгота и часовой пояс — в самом начале
`shaders/moonlake.glsl`, переменные `LAT`, `LON`, `TZ`.

## Кредиты

Карта Луны — LRO colour map, [NASA SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720).
