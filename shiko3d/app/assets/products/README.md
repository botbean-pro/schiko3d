# Product photos

Put each photo in its product's folder, named after what it shows plus a
number. The site finds them by name, so no code changes are needed. Until a
photo is there, the site shows a striped placeholder.

    name-1.jpg   <- cover photo (shown first)
    name-2.jpg
    name-3.jpg   <- as many as you like

.jpg, .png, .webp all work. Use lowercase with dashes, no spaces.

## minecraft-keychains/

| Option         | Files                                                       |
| -------------- | ----------------------------------------------------------- |
| Sword          | `sword-1.jpg`, `sword-2.jpg`, `sword-3.jpg`                 |
| Pickaxe        | `pickaxe-1.jpg`, `pickaxe-2.jpg`, `pickaxe-3.jpg`           |
| Axe            | `axe-1.jpg`, `axe-2.jpg`, `axe-3.jpg`                       |
| Sword 3-pack   | `sword-3pack-1.jpg`, `sword-3pack-2.jpg`, `sword-3pack-3.jpg`       |
| Pickaxe 3-pack | `pickaxe-3pack-1.jpg`, `pickaxe-3pack-2.jpg`, `pickaxe-3pack-3.jpg` |
| Axe 3-pack     | `axe-3pack-1.jpg`, `axe-3pack-2.jpg`, `axe-3pack-3.jpg`             |

## harry-potter-keychain/

| Option              | Files                            |
| ------------------- | -------------------------------- |
| Harry Potter design | `hp-text-1.jpg`, `hp-text-2.jpg` |
| Platform 9¾ design  | `platform-1.jpg`, `platform-2.jpg` |

## hogwarts-pen-stand/

`main-1.jpg`, `main-2.jpg`, ...

## Tips

- Square photos look best (they're shown in square boxes).
- Big photos straight from a phone are fine: the site makes smaller copies by
  itself. Around 1400 px wide is the most it ever shows.
- Adding a new option or product? Add it in `app/data/products.ts` with
  `photos("folder", "name")`.
