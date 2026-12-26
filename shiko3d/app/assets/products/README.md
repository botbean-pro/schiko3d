# Product photos

Put each photo in its product's folder, named after what it shows plus a
number. The site finds them by name, so no code changes are needed. Until a
photo is there, the site shows a striped placeholder.

    name-1.jpg   <- cover photo (shown first)
    name-2.jpg
    name-3.jpg   <- as many as you like

.jpg, .png, .webp all work. Use lowercase with dashes, no spaces.

## minecraft-keychains/

| Option         | Files                                          |
| -------------- | ---------------------------------------------- |
| Sword          | `sword.jpg` (cover), `sword-4.jpg`             |
| Pickaxe        | `pickaxe.jpg` (cover), `pickaxe-5.jpg`         |
| Axe            | `axe.jpg` (cover), `axe-4.jpg`                 |
| Sword 3-pack   | `sword-3pack.jpg`                              |
| Pickaxe 3-pack | `pickaxe-3pack.jpg`                            |
| Axe 3-pack     | `axe-3pack.jpg`                                |
| Floating       | `sword-cutout.png`, `pickaxe-cutout.png`, `axe-cutout.png` |

A file without a number comes first.

## harry-potter-keychain/

| Option              | Files                            |
| ------------------- | -------------------------------- |
| Harry Potter design | `hp-text-1.jpg`, `hp-text-2.jpg` |
| Platform 9¾ design  | `platform-1.jpg`, `platform-2.jpg` |

## hogwarts-pen-stand/

| Color       | Files                                    |
| ----------- | ---------------------------------------- |
| Ice Blue    | `main-1.jpg` to `main-5.jpg`             |
| Black       | `black-1.jpg` to `black-5.jpg`           |
| White       | `white-1.jpg` to `white-5.jpg`           |
| Navy Blue   | `navy-blue-1.jpg` to `navy-blue-5.jpg`   |
| Mint Green  | `mint-green-1.jpg` to `mint-green-5.jpg` |
| Olive Green | `olive-green-1.jpg` to `olive-green-5.jpg` |
| Floating    | `main-cutout.png`, `navy-blue-cutout.png`, `olive-green-cutout.png` |

## Tips

- Square photos look best (they're shown in square boxes).
- Big photos straight from a phone are fine: the site makes smaller copies by
  itself. Around 1400 px wide is the most it ever shows.
- Adding a new option or product? Add it in `app/data/products.ts` with
  `photos("folder", "name")`.
