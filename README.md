# Moonlake for NeoWall

Живые обои по мотивам Озера лунного отражения из Bloodborne: озеро без гор и архитектуры, низкая бирюзовая дымка, живая рельефная вода, тёмные облака с серебряно-синими кромками, медные просветы на восходе и закате. Звёзды и созвездия проступают после заката. Солнце восходит слева и заходит справа. Шейдер рассчитан на NeoWall 0.11.1 (4 прохода, HDR-сцена + bloom).

![Moonlake: сутки](preview.jpg)

## Особенности

- Живая вода с отражением неба, Луны и облаков.
- Астрономическое небо по локальному времени: положение Солнца и Луны, звёзды, созвездия.
- Круглая центральная Луна с картой NASA LROC (севером вверх).
- **Кровавая луна** с 00:00 до 03:00 по локальным часам NeoWall, переходы по 16 секунд.

## Установка

Скопируйте все четыре файла из `shaders/` в папку шейдеров NeoWall:

```sh
mkdir -p ~/.config/neowall/shaders
cp shaders/moonlake.glsl shaders/moonlake.neowall \
   shaders/moonlake-noise.png shaders/moonlake-lroc.jpg \
   ~/.config/neowall/shaders/
```

Можно положить их и в подпапку, например `~/.config/neowall/shaders/moonlake/`, — тогда в конфиге указывайте абсолютный путь:

```text
shader /home/USER/.config/neowall/shaders/moonlake/moonlake.neowall
```

Иначе укажите шейдер в блоке `default` или `output` файла `~/.config/neowall/config.vibe`, заменив существующую строку `shader` или `path`:

```text
shader moonlake.neowall
```

Затем выполните `neowall reload`. Для пробного кадра без смены обоев:

```sh
neowall render moonlake.neowall --at 22:00 -o night.png
```

## Координаты

По умолчанию расчёт положения светил и звёзд настроен на Москву. Координаты и часовой пояс заданы в начале `shaders/moonlake.glsl` (`LAT`, `LON`, `TZ`).

## Кредиты

Карта Луны — LRO colour map, NASA SVS CGI Moon Kit (svs.gsfc.nasa.gov/4720).
