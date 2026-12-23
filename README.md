# Moonlake for NeoWall

Живые обои по мотивам Озера лунного отражения из Bloodborne: низкие волны, туман над водой, отражение Луны и небо, которое меняется в течение суток. Звёзды и созвездия проступают после заката. Шейдер рассчитан на NeoWall 0.11.1.

![Moonlake: день, сумерки и ночь](preview.jpg)

## Установка

Скопируйте все три файла из `shaders/` в папку шейдеров NeoWall:

```sh
mkdir -p ~/.config/neowall/shaders
cp shaders/moonlake.glsl shaders/moonlake.neowall shaders/moonlake-noise.png ~/.config/neowall/shaders/
```

Укажите шейдер в нужном блоке `default` или `output` файла `~/.config/neowall/config.vibe`, заменив существующую строку `shader` или `path`:

```text
shader moonlake.neowall
```

Затем выполните `neowall reload`. Для пробного кадра без смены обоев:

```sh
neowall render shaders/moonlake.neowall --at 22:00 -o night.png
```

По умолчанию расчёт положения светил и звёзд настроен на Москву. Координаты и часовой пояс заданы в начале `shaders/moonlake.glsl` (`LAT`, `LON`, `TZ`).
