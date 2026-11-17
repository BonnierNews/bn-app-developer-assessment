# BN Nyheter

En liten nyhetsapp som visar en lista med nyhetspuffar. Repot består av en backend och tre
likvärdiga klienter:

| Mapp | Innehåll |
|------|----------|
| `api/` | Node.js/Express-backend som levererar nyheter och kategorier som JSON |
| `android/` | Android-app i Kotlin och Jetpack Compose |
| `ios/` | iOS-app i Swift och SwiftUI |
| `react-native/` | React Native-app (Expo, TypeScript) |

Alla tre klienterna har samma funktionalitet: de hämtar första sidan med nyheter, visar
laddnings-, fel- och tomt läge, stödjer pull-to-refresh och öppnar artikeln i webbläsaren vid tryck.

## API

Starta backenden först. Den lyssnar på port 3000.

```bash
cd api
npm install
npm start
```

### `GET /api/news`

| Parameter | Beskrivning | Standard |
|-----------|-------------|----------|
| `page` | Sidnummer, börjar på 1 | `1` |
| `pageSize` | Antal puffar per sida, max 50 | `10` |
| `category` | Kategorins `slug`, t.ex. `sport` | alla |

```json
{
  "items": [
    {
      "id": "art-001",
      "title": "Regeringen presenterar ny plan för bostadsbyggandet",
      "lead": "Målet är 300 000 nya bostäder till 2030. …",
      "imageUrl": "https://picsum.photos/seed/bn1/800/450",
      "isPremium": false,
      "url": "https://www.example.com/artikel/1",
      "category": { "slug": "sverige", "name": "Sverige" },
      "publishedAt": "2026-11-17T11:56:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 10,
  "totalItems": 30,
  "hasMore": true
}
```

`imageUrl` kan vara `null`. `publishedAt` är alltid UTC i ISO 8601 och räknas fram relativt
anropstillfället så att datan alltid ser färsk ut. Ogiltiga parametrar ger `400` med
`{ "error": "…" }`.

### `GET /api/categories`

```json
{ "items": [{ "slug": "sverige", "name": "Sverige" }, …] }
```

## Android

Kräver Android Studio (eller Android SDK) och JDK 17.

```bash
cd android
./gradlew testDebugUnitTest   # enhetstester
./gradlew installDebug        # installera på emulator
```

Appen anropar `http://10.0.2.2:3000`, vilket är värddatorn sett från emulatorn. Okrypterad
trafik tillåts bara mot `10.0.2.2` och `localhost` (`res/xml/network_security_config.xml`).

## iOS

Kräver Xcode 16 eller senare. Projektfilen genereras från `project.yml` med
[XcodeGen](https://github.com/yonaskolb/XcodeGen) men är incheckad, så det räcker att öppna
`ios/BNNews.xcodeproj`. Kör efter att ha lagt till eller tagit bort filer:

```bash
cd ios
xcodegen generate
xcodebuild test -project BNNews.xcodeproj -scheme BNNews -destination 'platform=iOS Simulator,name=iPhone 17 Pro'
```

Appen anropar `http://localhost:3000`. App Transport Security tillåter bara okrypterad trafik
mot lokala adresser (`NSAllowsLocalNetworking`).

## React Native

```bash
cd react-native
npm install
npm test            # enhetstester
npm run typecheck
npm run lint
npm start           # starta Expo och öppna i simulator/emulator
```

Appen anropar `http://localhost:3000` på iOS och `http://10.0.2.2:3000` på Android.
