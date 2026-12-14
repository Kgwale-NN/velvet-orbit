# Velvet Orbit

A React Native restaurant ordering app and a separate dashboard for restaurant staff.

[Open the screen designs](docs/design.svg) · [Read the build plan](docs/plan.md)

## Progress

Section 5 adds a shopping cart. Guests can edit meals, change quantities, remove a meal or clear the cart. Checkout shows a sign-in reminder. Accounts and checkout are planned for later sections. The cart stays in memory until the app reloads.

## Run the mobile app

Install Node.js with npm. Open a terminal in the project folder and run these commands.

```sh
cd mobile
npm ci
npm start
```

Open the QR code on a phone with a compatible version of Expo Go on the same Wi-Fi network.

## Try the first screen

Tap **Sides** to see Parmesan chips and rainbow salad. Open either dish and tap **Back to menu**. Sides stays selected. Tap **All** to see all six dishes again.

1. [App.js](mobile/App.js) chooses the first screen.
2. [HomeScreen.js](mobile/src/screens/HomeScreen.js) remembers the selected category and which dish or guide is open.
3. [AppButton.js](mobile/src/components/AppButton.js) gets two instructions from the screen. `title` tells it what to say and `onPress` tells it what to do.
4. [GlassCard.js](mobile/src/components/GlassCard.js) wraps whatever we put inside it in a rounded, translucent panel.
5. [colors.js](mobile/src/theme/colors.js) keeps the colours together. Try changing `plum` and see which parts of the screen change.

## How the menu works

[menu.js](mobile/src/data/menu.js) holds the sample dishes. Each one has a unique ID, name, category, price, description and local photo.

[CategoryFilter.js](mobile/src/components/CategoryFilter.js) tells the home screen which button you tapped. For example, when you tap **Sides**, the following line picks only dishes whose category is Sides.

```js
menu.filter(item => item.category === category)
```

The home screen uses a `FlatList` to show one [FoodCard](mobile/src/components/FoodCard.js) per matching dish. [ItemScreen.js](mobile/src/screens/ItemScreen.js) reuses that card without the **View item** button.

## Try a custom order

1. Open the smoky beef burger. Chips are included. Choose garden salad instead and the price stays R95.
2. Leave **No drink** selected. Pick **Extra cheddar** and remove lettuce. Each burger now costs R107.
3. Tap **+** once. **Add to cart** shows R214 because both burgers get the same extras.
4. Add them and check the menu shows two items. Open the burger again to start a fresh order.

[OptionGroup.js](mobile/src/components/OptionGroup.js) lets you choose one side or drink. With `multiple` turned on, you can pick several extras or ingredients to remove. Tap a selected extra again to undo it.

[pricing.js](mobile/src/utils/pricing.js) adds the drink and extras to the base price once per meal. [QuantitySelector.js](mobile/src/components/QuantitySelector.js) changes the number of meals. The item screen multiplies those two numbers to show the total.

Photos are included under the [Unsplash License](https://unsplash.com/license). Original images include [burger](https://images.unsplash.com/photo-1568901346375-23c9450c58cd), [pizza](https://images.unsplash.com/photo-1574071318508-1cdbab80d002), [fries](https://images.unsplash.com/photo-1573080496219-bb080dd4f877), [cake](https://images.unsplash.com/photo-1578985545062-69928b1d9587), [coffee](https://images.unsplash.com/photo-1461023058943-07fcbe16d735), [salad](https://images.unsplash.com/photo-1512621776951-a57141f2eefd).

## Try the cart

1. Add two burgers with extra cheddar and one plain burger. Tap **View cart**. The two entries should total R309.
2. Tap **Edit meal** on the plain burger. Add bacon, then tap **Back to cart**. The total should still be R309. Repeat and choose **Save changes** to see R327.
3. Change the quantity, remove a meal or tap **Clear cart**. You can cancel before clearing everything.

[CartScreen.js](mobile/src/screens/CartScreen.js) shows one [CartItem](mobile/src/components/CartItem.js) for each entry. Each entry has a unique ID so two burgers can have different toppings. [cart.js](mobile/src/utils/cart.js) uses that ID to update or remove only the entry you chose.

Run `node mobile/tests/cart.test.mjs` from the project folder with Node.js 24 to check the cart calculations and edits.

## How to read the project

Think of a screen as a whole page and a component as a piece you can use again. For example, the menu can use the same food card for every dish. Each card gets its own photo, name, description and price.

We will add these folders as we build.

| Folder | What belongs here |
| --- | --- |
| docs/ | Designs and planning notes |
| mobile/src/screens/ | Customer pages |
| mobile/src/components/ | Reusable pieces such as buttons and food cards |
| mobile/src/data/ | Sample menu items |
| mobile/src/theme/ | Colours, spacing and text styles |
| mobile/src/services/ | Code that talks to the database |
| mobile/src/utils/ | Small calculations such as order totals |
| mobile/assets/ | Local pictures and icons |
| admin/ | Separate staff dashboard |
