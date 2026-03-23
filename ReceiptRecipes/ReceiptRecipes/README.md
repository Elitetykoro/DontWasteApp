# Receipt Recipes — React Native (Expo)

A mobile app that scans grocery receipts and suggests quick & easy recipes from what you bought.

---

## Setup from scratch

### Step 1 — Install Node.js
Download and install from: https://nodejs.org (choose the LTS version)

### Step 2 — Install Expo CLI
Open your terminal and run:
```
npm install -g expo-cli
```

### Step 3 — Install the Expo Go app on your phone
- iPhone: https://apps.apple.com/app/expo-go/id982107779
- Android: https://play.google.com/store/apps/details?id=host.exp.exponent

### Step 4 — Get your Anthropic API key
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Go to API Keys and create a new key
4. Copy the key — you'll need it in the next step

### Step 5 — Add your API key
Create a file called `.env` in the project root folder with this content:
```
EXPO_PUBLIC_ANTHROPIC_API_KEY=your_api_key_here
```
Replace `your_api_key_here` with the key you copied.

### Step 6 — Install project dependencies
In your terminal, navigate to this folder and run:
```
npm install
```

### Step 7 — Start the app
```
npm start
```
This opens a QR code in your terminal. Scan it with the Expo Go app on your phone.

---

## How to use the app

1. **Scan tab** — take a photo of a grocery receipt with your camera, or upload one from your photo library. Tap "Scan receipt" to extract food items using AI.
2. **Ingredients tab** — review the scanned items, delete non-food items, or add ingredients manually.
3. **Recipes tab** — tap "Generate quick recipes" to get 3 quick & easy meal ideas based on your ingredients. Tap "Show steps" on any recipe for cooking instructions.

---

## Project structure

```
ReceiptRecipes/
  app/
    _layout.jsx       — Tab navigation setup
    index.jsx         — Scan screen
    ingredients.jsx   — Ingredients list screen
    recipes.jsx       — Recipes screen
  constants/
    api.js            — Anthropic API calls
  .env                — Your API key (create this yourself)
  app.json            — Expo config
  package.json        — Dependencies
```

---

## Building for the app stores (later)

When you're ready to publish:
```
npm install -g eas-cli
eas build --platform all
```
This creates installable `.ipa` (iOS) and `.apk` (Android) files.

---

## Troubleshooting

- **"Module not found"** — run `npm install` again
- **Camera not working** — make sure you accepted the permission prompt on your phone
- **API errors** — double-check your `.env` file has the correct API key
- **Expo Go shows error** — try shaking your phone and tapping "Reload"
