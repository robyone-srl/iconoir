# Iconoir

[![Version](https://img.shields.io/github/v/release/iconoir-icons/iconoir?style=flat-square)](https://github.com/iconoir-icons/iconoir/releases)
[![Project Stars](https://img.shields.io/github/stars/iconoir-icons/iconoir?style=flat-square)](https://github.com/iconoir-icons/iconoir)
[![License](https://img.shields.io/github/license/iconoir-icons/iconoir?style=flat-square)](https://github.com/iconoir-icons/iconoir/blob/main/LICENSE)
[![Discord](https://img.shields.io/discord/998909400234348615?color=5865f2&label=discord&style=flat-square)](https://discord.gg/txXcKCAmKW)

Iconoir is an open-source (MIT) library with 1,383 SVG icons, 288 of them also in a solid variant (1,671 SVGs in total), designed on a 24x24 pixels grid.

The official website is [iconoir.com](https://iconoir.com). Other domains using the Iconoir name are not affiliated with the project.

## Informazioni sul fork

Questo fork, rispetto alla repository originale, contiene le seguenti icone:

1. Piede: `iconoir-foot`
1. Osso: `iconoir-bone`

Contiene anche il [plugin WordPress](./packages/iconoir-wordpress) per scegliere le icone dal backend.

## Come allineare il fork alla repository originale

Effettua il merge del ramo "upstream/main" nel ramo "origin/main". Se ci sono conflitti nei file CSS generati, accetta pure quelli in arrivo.

È necessario ricompilare i file CSS per includere le icone personalizzate. Con una console nella root della repository, esegui i seguenti comandi.
```
pnpm install
pnpm run build css
```

## React

A React library is available under the name `iconoir-react`.

For more details, see the package [README](./packages/iconoir-react).

## React Native

A React Native library is available under the name `iconoir-react-native`.

For more details, see the package [README](./packages/iconoir-react-native).

## Vue

A Vue library is available under the name `@iconoir/vue`.

For more details, see the package [README](./packages/iconoir-vue).

## Flutter

A Flutter library is available under the name `iconoir_flutter`.

For more details, see the package [README](./packages/iconoir-flutter).

## Framer

Iconoir is happily part of [Framer](https://framer.com).

To start using the icons: On the top menu, `Insert` > `Graphics` > `Iconoir`.

You can switch between icons from the right sidebar in the editor.

## CSS

Import the CSS file:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/iconoir-icons/iconoir@main/css/iconoir.css" />
```

Here is an example in HTML:

```html
<i class="iconoir-hand-brake"></i>
```

The class must always be "iconoir-" and then the name of the icon. You can find the names of the icons [here](https://iconoir.com).

The icons are `display: inline-block` and default to the current font size. You can control this
by adjusting the `::before` styles of the element (which is where the icons are added as a mask).

## Figma

The library is available in the Figma community [here](https://www.figma.com/community/file/983248991460488027/Iconoir-Pack).

## Swift Package

To add `Iconoir-swift` to your Xcode project, follow these steps:

1. In Xcode, open your project and navigate to _File_ > _Swift Packages_ > _Add Package Dependency..._
2. Enter the repository URL: `https://github.com/iconoir-icons/iconoir-swift.git`
3. Choose the branch or version you want to add, and click _Next_.
4. Select the target where you want to use the package, then click _Finish_.

### UIKit

```swift
import UIKit
import Iconoir

let imageView = UIImageView(image: Iconoir.bell.asUIImage)
```

### SwiftUI

```swift
import SwiftUI
import Iconoir

struct ContentView: View {
    var body: some View {
        Iconoir.bell.asImage
            .foregroundColor(.blue)
            .font(.system(size: 24))
    }
}
```

## License

MIT License.