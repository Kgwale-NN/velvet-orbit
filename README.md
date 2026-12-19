# Velvet Orbit

**Task 5 · React Native restaurant app**

[Download the Android APK (74.8 MB)](https://github.com/Kgwale-NN/velvet-orbit/releases/download/demo-50508866605/VelvetOrbit.apk) · [Release and checksum](https://github.com/Kgwale-NN/velvet-orbit/releases/tag/demo-50508866605) · [Staff dashboard](https://velvet-orbit-api.onrender.com/admin)

Browse a menu, customise a meal, place a demo order and follow its delivery. Restaurant staff can manage the menu and review sales in a separate browser dashboard.

[Design and navigation](docs/design.md) · [Build plan](docs/plan.md) · [Assessment walkthrough](docs/submission.md)

## Android app preview

<p align="center">
  <a href="docs/screenshots/welcome.png"><img src="docs/screenshots/welcome.png" width="24%" alt="Velvet Orbit welcome screen with Browse the menu and Log in buttons"></a>
  <a href="docs/screenshots/menu.png"><img src="docs/screenshots/menu.png" width="24%" alt="Menu with the featured smoky beef burger and category filters"></a>
  <a href="docs/screenshots/meal.png"><img src="docs/screenshots/meal.png" width="24%" alt="Burger details with quantity controls and the Add to cart button"></a>
  <a href="docs/screenshots/cart.png"><img src="docs/screenshots/cart.png" width="24%" alt="Guest cart with the R95 burger and a prompt to sign in for checkout"></a>
</p>

## Assessment links

- [Staff dashboard](https://velvet-orbit-api.onrender.com/admin) · [Public menu API](https://velvet-orbit-api.onrender.com/menu)
- [Design files and prototype screens](docs/figma/) · [Wireframes](docs/figma/07-Wireframes.svg) · [User flow](docs/figma/05-User-flow.svg)
- [Demo steps and assessment checklist](docs/submission.md)

Uninstall an older demo APK before installing this release. Each assessment build uses a separate signing key.

The Android app connects to Render by default. The free demo can take a minute to wake up. The hosted backend requires PostgreSQL to retain accounts and orders across web service restarts. The free database expires on 17 January 2027. Export the data and migrate or upgrade before then. Use fictional details. Staff credentials are supplied privately.

### Payment options

Select a test card to simulate an order. To try PayPal, select **PayPal Sandbox**, approve with a sandbox buyer account in the browser, return to the app and tap **Confirm payment**. The app displays the test value in USD at a fixed R20 per USD. No live payments are taken. The server checks the order and captured payment before issuing a receipt.

Set `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` on the server for sandbox checkout. Render supplies the public return URL. Other hosts need `PUBLIC_URL`. Staff setup reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the server environment. Keep all credentials out of the mobile app and Git.

## Project folders

- [frontend/mobile](frontend/mobile/) contains the React Native app. Start with [App.tsx](frontend/mobile/App.tsx). Files ending in `.tsx` draw the screen. Files ending in `.ts` handle data and calculations.
- [frontend/mobile/src/types](frontend/mobile/src/types/) describes the information each screen expects, such as a meal or a receipt.
- [frontend/admin](frontend/admin/) contains the staff dashboard. Node.js removes the TypeScript annotations before sending the scripts to the browser.
- [backend](backend/) contains the Node.js API written in TypeScript, PostgreSQL and SQLite code and server tests. The server imports the same menu data, validation and pricing helpers as the mobile app.

### Backend folders

Start with [server.ts](backend/src/server.ts). Node.js runs the TypeScript files directly.

| Folder | Purpose |
| --- | --- |
| [src/routes](backend/src/routes/) | Receives app requests and serves the admin dashboard |
| [src/services](backend/src/services/) | Handles accounts, menu items, orders and reports |
| [src/database](backend/src/database/) | Connects to PostgreSQL or local SQLite and creates tables |
| [scripts](backend/scripts/) | Grants and revokes staff access |
| [tests](backend/tests/) | Checks the API with temporary databases |

To check the backend from the project root, run these commands once you have Node.js 24.

```powershell
npm.cmd --prefix backend ci
npm.cmd --prefix backend run typecheck
npm.cmd --prefix backend test
```

## Before you start

- The mobile app uses Expo and TypeScript. Both apps share a Node.js server with PostgreSQL on Render or SQLite on your computer.
- Use made-up details and a unique test password. Test cards and PayPal Sandbox use no real money. No food is dispatched.
- Install Node.js 24 with npm. Download the repository or run the following commands in a terminal.

```sh
git clone https://github.com/Kgwale-NN/velvet-orbit.git
cd velvet-orbit
```

## How the frontend connects

The mobile app chooses the server address in [api.ts](frontend/mobile/src/services/api.ts). Its [HTTP client](frontend/mobile/src/services/http.ts) sends requests to [the API routes](backend/src/routes/api.ts). The admin dashboard uses the same server at /admin.

Run `node --test backend/tests/connection.test.ts` to check the mobile client against a temporary server. The test uses an in-memory database.

## Database setup

Use Node 24. Run `npm ci --prefix backend` before running tests or the local server. Local development uses SQLite when `DATABASE_URL` is unset. On Render, set the build command to `npm ci --prefix backend --omit=dev`, the start command to `node backend/src/server.ts`, and save the internal PostgreSQL connection URL in `DATABASE_URL` on the web service. Never commit the URL.

A web service restart ends active sessions. Sign back in with your registered email and password. Accounts from a discarded SQLite file must be registered again.

## Run the mobile app

For the hosted demo, start Expo in frontend/mobile. For a local backend instead, start a terminal at the project root and leave the server running.

```sh
node backend/src/server.ts
```

In a second terminal at the project root, start Expo.

```sh
cd frontend/mobile
npm ci
npm run typecheck
npm run typecheck:admin
npm start
```

To use the local server, set EXPO_PUBLIC_API_URL in frontend/mobile/.env.local before starting Expo. Use http://10.0.2.2:4000 on the Android emulator or http://127.0.0.1:4000 on the iOS simulator. For a physical phone, follow the steps below.

### Testing on a phone

Use only made-up information and a unique demo password. This local development server uses HTTP without encryption. Keep it on a trusted private network and never expose it to the internet.

1. Connect the phone and computer to the same private Wi-Fi. Run `ipconfig` in PowerShell and find the Wi-Fi IPv4 address.
2. Stop the server with Ctrl+C. Replace the example address in `$env:HOST = "192.168.1.20"` with your computer's address and run that command in PowerShell. Run `node backend/src/server.ts` again in that terminal.
3. Create `frontend/mobile/.env.local` with the line `EXPO_PUBLIC_API_URL=http://192.168.1.20:4000` using the same address. Restart Expo and scan the QR code with a compatible Expo Go app.
4. Stop the development server after testing. Remove the local URL override when switching back to Render.

## Open the admin dashboard

1. Start or restart the server with `node backend/src/server.ts`. Register a demo account in the mobile app using **Sign in** and **Sign up**.
2. In a second terminal at the project root, run `node backend/scripts/admin.ts grant staff@example.com`. Replace the example email with the email of the account you registered. Only grant access to a trusted account you control.
3. Open [the local dashboard](http://127.0.0.1:4000/admin) and sign in with that account. If the server is bound to your Wi-Fi address, use that address instead of 127.0.0.1.
4. Choose **Restaurant details** to enter the name, address, phone and opening hours. Choose **Add dish** or **Edit dish** to set a name, description, category and whole rand price. Pick one of six built-in photos and a meal option set. Uncheck **Available to order** to hide a sold-out dish. Delete removes a dish while keeping past receipts.
5. Pull down on the phone menu to refresh. When offline, the phone can display a previous or starter menu. Checkout checks the current database prices and availability before saving an order.

To remove access, run `node backend/scripts/admin.ts revoke staff@example.com` with the registered email. The server checks the admin role on every dashboard data request. There is no default admin account. Refreshing the dashboard signs you out of the page.

The [admin folder](frontend/admin/) holds the page, styling and button actions. [catalog.ts](backend/src/services/catalog.ts) creates the first menu and handles edits. The app loads public dishes from `GET /menu`. The dashboard uses `GET /admin/catalog` to see sold-out dishes as well.

## Track an order and check the charts

1. Restart the server after updating the project. Place a demo order in the mobile app. Keep the receipt number.
2. In the admin dashboard, select **Orders & sales**. Use **Refresh orders** to load new orders. Search by receipt number, customer name or email, or filter by status.
3. Select **View order** to check the meals, extras, contact details and delivery address. Use **Update status** to move from Received to Preparing, then Out for delivery and Delivered. Staff can also cancel an active order after confirmation. Delivered and Cancelled are final.
4. In the mobile app, sign in as the customer and tap **Orders**. Pull down to refresh. **Upcoming orders** shows active deliveries. **Past orders** shows delivered and cancelled orders.
5. Tap an order card to see all meals, extras and the delivery address. The photo represents the first meal and the count includes every portion. Customers only see their own receipts.

The daily sales chart covers today and the previous six days in South African time. Total sales and the top five dishes cover all dates. Two burgers on one receipt count as two portions. Cancelled orders stay in history and the order count but contribute nothing to sales or dish rankings. Search and status filters affect only the history list.

The server calculates the report in [history.ts](backend/src/services/history.ts). The browser draws the charts in [orders.ts](frontend/admin/orders.ts). The mobile app displays receipts in [OrderHistoryScreen.tsx](frontend/mobile/src/screens/OrderHistoryScreen.tsx).

## Try registration and login

Add a burger, tap **Cart**, then **Sign in to check out** and **Sign up**. Enter your name, surname, contact number, delivery address, email and a password of at least eight characters. Choose a test card and tap **Sign up**. The same burger should be there when you return. Open **Settings**, tap **Sign out** and sign in again with the same email and password.

- [AuthScreen.tsx](frontend/mobile/src/screens/AuthScreen.tsx) switches between login and [single-page sign-up](frontend/mobile/src/components/SignUpForm.tsx). [auth.ts](frontend/mobile/src/services/auth.ts) sends the form to the configured server.
- [accounts.ts](backend/src/services/accounts.ts) assigns a unique user ID and stores a salted password hash. The test card is saved as a label ID. Never enter real payment information.
- [api.ts](backend/src/routes/api.ts) issues a temporary session token. Signing out invalidates it on the server. Restarting the server or waiting an hour ends the session. Reloading the app forgets the token.
- Accounts stay in `backend/velvet.sqlite`, which Git ignores. A different computer will have its own database.

Run `node backend/tests/accounts.test.ts` from the project root to test registration, login, session access and account persistence using temporary data.

## Try Settings and edit your profile

1. Guests see **Menu**, **Cart** and **Settings**. Tap **Settings** to sign in or register. Once signed in, open **Settings** and tap **My profile** to edit your details.
2. Change your name and tap the back arrow. The greeting should stay the same.
3. Edit your name, surname, email or phone in **My profile** and tap **Save changes**. Use **Delivery address** and **Payment methods** to update your checkout defaults.
4. Open **Theme** to choose Blush or Pearl. Open **Notifications** and turn on the switch for in-app order updates. These preferences are saved per account on this device.
5. Select **Sign out**, confirm and sign back in. If you changed your email, use the new one with the same password.

[ProfileScreen.tsx](frontend/mobile/src/screens/ProfileScreen.tsx) keeps a draft while you type. The [profile editors](frontend/mobile/src/components/ProfileFields.tsx) use the same validation rules as registration. The server uses the signed-in session to find your account. Changing your email keeps your user ID the same.

## Try the first screen

Tap **Sides** to see Parmesan chips and rainbow salad. Open either dish and tap the top-left back arrow. Sides stays selected. Tap **All** to see all six dishes again.

1. [App.tsx](frontend/mobile/App.tsx) chooses the first screen.
2. [HomeScreen.tsx](frontend/mobile/src/screens/HomeScreen.tsx) remembers the selected category and which dish or guide is open.
3. [AppButton.tsx](frontend/mobile/src/components/AppButton.tsx) gets two instructions from the screen. `title` tells it what to say and `onPress` tells it what to do.
4. [GlassCard.tsx](frontend/mobile/src/components/GlassCard.tsx) wraps whatever we put inside it in a rounded, translucent panel.
5. [colors.ts](frontend/mobile/src/theme/colors.ts) keeps the colours together. Try changing `accent` and see which parts of the screen change.

## How the menu works

[menu.ts](frontend/mobile/src/data/menu.ts) pairs menu items with local photos. [menuItems.ts](frontend/mobile/src/data/menuItems.ts) supplies the starter dishes and meal options.

[CategoryFilter.tsx](frontend/mobile/src/components/CategoryFilter.tsx) tells the home screen which button you tapped. For example, when you tap **Sides**, the following line picks only dishes whose category is Sides.

```js
menu.filter(item => item.category === category)
```

The home screen uses a `FlatList` to show one [FoodCard](frontend/mobile/src/components/FoodCard.tsx) per matching dish. [ItemScreen.tsx](frontend/mobile/src/screens/ItemScreen.tsx) reuses that card when you tap a dish. Swipe the featured photos or tap **Menu** to jump to the categories.

## Try a custom order

1. Open the smoky beef burger. Chips are included. Choose garden salad instead and the price stays R95.
2. Leave **No drink** selected. Pick **Extra cheddar** and remove lettuce. Each burger now costs R107.
3. Tap **+** once. **Add to cart** shows R214 because both burgers get the same extras.
4. Add them and check the menu shows two items. Open the burger again to start a fresh order.

[OptionGroup.tsx](frontend/mobile/src/components/OptionGroup.tsx) lets you choose one side or drink. With `multiple` turned on, you can pick several extras or ingredients to remove. Tap a selected extra again to undo it.

[pricing.ts](frontend/mobile/src/utils/pricing.ts) adds the drink and extras to the base price once per meal. [QuantitySelector.tsx](frontend/mobile/src/components/QuantitySelector.tsx) changes the number of meals. The item screen multiplies those two numbers to show the total.

Photos are included under the [Unsplash License](https://unsplash.com/license). Original images include [burger](https://images.unsplash.com/photo-1568901346375-23c9450c58cd), [pizza](https://images.unsplash.com/photo-1574071318508-1cdbab80d002), [fries](https://images.unsplash.com/photo-1573080496219-bb080dd4f877), [cake](https://images.unsplash.com/photo-1578985545062-69928b1d9587), [coffee](https://images.unsplash.com/photo-1461023058943-07fcbe16d735), [salad](https://images.unsplash.com/photo-1512621776951-a57141f2eefd).

## Try the cart

1. Add two burgers with extra cheddar and one plain burger. Tap **Cart**. The two entries should total R309.
2. Tap **Edit** on the plain burger. Add bacon, then tap the top-left back arrow to return to the cart. The total should still be R309. Repeat and choose **Save changes** to see R327.
3. Tap the trash icon, then **Undo** within seven seconds. The meal should return with its original options. Tap **Clear** to try the confirmation prompt.
4. Tap the shopping bag to add more meals, or use the pink checkout button below the total.

[CartScreen.tsx](frontend/mobile/src/screens/CartScreen.tsx) shows one [CartItem](frontend/mobile/src/components/CartItem.tsx) for each entry. Each entry has a unique ID so two burgers can have different toppings. [cart.ts](frontend/mobile/src/utils/cart.ts) uses that ID to update or remove only the entry you chose.

Run `node --test frontend/mobile/tests/cart.test.ts frontend/mobile/tests/registration.test.ts` from the project folder with Node.js 24 to check cart edits, totals and registration fields.

## Try checkout

1. Add two R95 burgers with R12 extra cheddar each and one R35 iced latte. Open the cart. The total should be R249.
2. If you are a guest, tap **Sign in to check out** and sign in or register. Tap **Checkout** in the cart.
3. Check the saved address and test card. Erase the address and tap **Place order** to see the address reminder. Tap **Use saved address** to restore it.
4. Try another drop-off address and select the other test card. Check the meal choices and R249 total. Tap **Place order** once.
5. The confirmation screen shows an order number, delivery address and total. Tap the top-left back arrow to return to the menu and check the cart is empty. Your saved profile defaults stay the same.

## How an order gets saved

1. [The mobile order service](frontend/mobile/src/services/orders.ts) sends the meal IDs, quantities, choices, address, test card ID and displayed total.
2. [The server](backend/src/services/orders.ts) gets the customer ID from the session. It checks the choices against [the current menu](backend/src/services/catalog.ts) and recalculates the price.
3. The database saves the order with its customer details, time, status and either a simulated card reference or a verified PayPal Sandbox capture ID. The app displays the receipt number returned by the server.

If the connection drops, retry with the same details before reloading the app. The app remembers the pending request in memory so the server can return the original receipt. Restarting the app clears the cart and pending request. Saved orders stay in the local database.

Run `node --test backend/tests/*.test.ts frontend/mobile/tests/cart.test.ts` from the project root to check accounts, cart calculations, orders, admin access and reports using test data.

[CheckoutScreen.tsx](frontend/mobile/src/screens/CheckoutScreen.tsx) keeps the address and card in its own local state. It uses the same [MealChoices](frontend/mobile/src/components/MealChoices.tsx) and [total calculation](frontend/mobile/src/utils/cart.ts) as the cart.

## How to read the project

Think of a screen as a whole page and a component as a piece you can use again. For example, the menu can use the same food card for every dish. Each card gets its own photo, name, description and price.

Each folder has a specific job.

| Folder | What belongs here |
| --- | --- |
| docs/ | Designs and planning notes |
| frontend/mobile/src/screens/ | Customer pages |
| frontend/mobile/src/components/ | Reusable pieces such as buttons and food cards |
| frontend/mobile/src/data/ | Sample menu items |
| frontend/mobile/src/theme/ | Colours, spacing and text styles |
| frontend/mobile/src/services/ | Requests to the hosted or local server |
| backend/ | Accounts, menu, orders, reports and database |
| frontend/mobile/src/utils/ | Small calculations such as order totals |
| frontend/mobile/assets/ | Local pictures and icons |
| admin/ | Separate staff dashboard |
