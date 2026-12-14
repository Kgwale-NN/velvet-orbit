# Velvet Orbit

A React Native restaurant ordering app and a separate dashboard for restaurant staff.

[Open the screen designs](docs/design.svg) · [Read the build plan](docs/plan.md)

## Progress

Section 1 covers the plan and screen sketches. Section 2 adds the welcome screen and a guide that opens and closes.

## Run the mobile app

Install Node.js with npm. Open a terminal in the project folder and run these commands.

```sh
cd mobile
npm ci
npm start
```

Open the QR code on a phone with a compatible version of Expo Go on the same Wi-Fi network.

## Try the first screen

Tap **How to order**. Three steps appear. Tap **Close guide** to hide them again.

1. [App.js](mobile/App.js) chooses the first screen.
2. [WelcomeScreen.js](mobile/src/screens/WelcomeScreen.js) remembers whether the guide is open. The value of `showGuide` starts as `false`. Tapping the button flips it to `true` and tapping again flips it back.
3. [AppButton.js](mobile/src/components/AppButton.js) gets two instructions from the screen. `title` tells it what to say and `onPress` tells it what to do.
4. [GlassCard.js](mobile/src/components/GlassCard.js) wraps whatever we put inside it in a rounded, translucent panel.
5. [colors.js](mobile/src/theme/colors.js) keeps the colours together. Try changing `plum` and see which parts of the screen change.

## How to read the project

Think of a screen as a whole page and a component as a piece you can use again. For example, the menu can use the same food card for every dish. Each card gets its own photo, name, description and price.

We will add these folders as we build.

| Folder | What belongs here |
| --- | --- |
| docs/ | Designs and planning notes |
| mobile/src/screens/ | Customer pages |
| mobile/src/components/ | Reusable pieces such as buttons and food cards |
| mobile/src/theme/ | Colours, spacing and text styles |
| mobile/src/services/ | Code that talks to the database |
| mobile/src/utils/ | Small calculations such as order totals |
| mobile/assets/ | Local pictures and icons |
| admin/ | Separate staff dashboard |
