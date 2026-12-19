# Task 5 · React Native restaurant app

**Velvet Orbit** is a restaurant ordering demo with a React Native customer app, a separate staff dashboard and a shared database.

## Submission links

- [Download Velvet Orbit for Android (APK, 74.8 MB)](https://github.com/Kgwale-NN/velvet-orbit/releases/download/demo-50508866605/VelvetOrbit.apk) · [Build and checksum](https://github.com/Kgwale-NN/velvet-orbit/releases/tag/demo-50508866605)
- [Public repository and setup instructions](https://github.com/Kgwale-NN/velvet-orbit)
- [Design and navigation](https://github.com/Kgwale-NN/velvet-orbit/blob/main/docs/design.md)
- [Section-by-section plan](plan.md)
- [Mobile source](../frontend/mobile/) · [Admin source](../frontend/admin/) · [Server source](../backend/)

[Staff dashboard](https://velvet-orbit-api.onrender.com/admin) · [Hosted menu](https://velvet-orbit-api.onrender.com/menu) · [Design and wireframes](figma/)

The app uses the Render demo by default. Hosted data uses PostgreSQL. The free database expires on 17 January 2027. The repository contains the source and instructions. No account, database or shared password is bundled. Use fictional contact details and demo cards only.

## Demonstration

Use the Android demo with an internet connection, or follow the [Expo setup instructions](../README.md) on iPhone. Allow up to a minute for the hosted menu to wake up. The example uses the original menu prices.

1. **Guest browsing.** Filter the menu by Mains, open the R95 burger and choose a side. Add R12 cheddar, remove lettuce, leave the drink at No drink and select two burgers. The button should show R214.
2. **Cart.** Add a R35 iced latte. Check the R249 total. Edit the burger, cancel and check that the total stays R249. Change a quantity and check the total. Remove a meal with the trash icon and tap **Undo** within seven seconds. Check the toppings and total are restored. Tap **Clear** and cancel.
3. **Accounts.** Start checkout as a guest. Register with a demo email and password, contact details and test card. Check the meals remain. Open **Settings**, tap **Delivery address** and edit the saved address. Choose the Pearl theme, enable notifications, log out and sign back in to check the saved preferences.
4. **Checkout.** Use another address and switch cards. Place the demo order. Note the receipt number and check the cart clears. Reopen **Settings → Delivery address** and check the original saved address.
5. **Staff tools.** Use the privately supplied staff account on Render or grant a local account access using the README. Change the restaurant hours and the price of a dish. Pull down on the phone menu to see the changes. Add a dish, mark it sold out and delete the test dish.
6. **Order tracking.** Open Orders & sales. Select **View order** and check the original total and payment reference. Search for that reference to find the same receipt. Move it through Preparing, Out for delivery and Delivered. Keep the app open for the next order check (every 30 seconds) to see the status alert.
7. **Customer receipts.** Pull down in **My orders** after each change. Check that the order moves from **Upcoming orders** to **Past orders** after delivery. Tap the card and check the meal choices and address. The staff account's personal order history should not include the buyer's order.

## Account inputs

The assignment requires at least one working sign-in method. Velvet Orbit uses email and password.

| Screen | What to enter |
| --- | --- |
| [Sign in](../frontend/mobile/src/components/AccountFields.tsx) | Registered email and password |
| [Sign up](../frontend/mobile/src/components/SignUpForm.tsx) | Name, surname, contact number, delivery address, email, password and a test card on one page |

The app requires at least eight characters for a new password and 9 to 15 digits for the phone number. These are app validation choices. The assignment allows fake cards, so the app saves the selected test card ID. Use fictional details only.

Sign out and sign back in with just the email and password. In **Settings**, check your saved contact details under **My profile** and the test card under **Payment methods**. Guests can browse and build a cart, but only signed-in customers can place orders.

## Where to inspect the requirements

| Requirement | Implementation |
| --- | --- |
| Registration, login and profile access | [Account screens](../frontend/mobile/src/screens/AuthScreen.tsx), [profile](../frontend/mobile/src/screens/ProfileScreen.tsx), [server sessions](../backend/src/routes/api.ts) |
| Food categories, images, prices and details | [Menu](../frontend/mobile/src/screens/HomeScreen.tsx), [food cards](../frontend/mobile/src/components/FoodCard.tsx) |
| Customisation, extras and quantity | [Item editor](../frontend/mobile/src/screens/ItemScreen.tsx), [pricing](../frontend/mobile/src/utils/pricing.ts) |
| View, edit, remove and clear meals | [Cart](../frontend/mobile/src/screens/CartScreen.tsx) |
| Checkout and orders linked to a customer ID | [Checkout](../frontend/mobile/src/screens/CheckoutScreen.tsx), [order records](../backend/src/services/orders.ts) |
| Payments | [PayPal Sandbox approval and capture](../backend/src/services/paypal.ts), [test cards](../frontend/mobile/src/data/testCards.ts) |
| Restaurant and food management | [Dashboard](../frontend/admin/index.html), [catalogue](../backend/src/services/catalog.ts) |
| Order history, status changes and charts | [Sales report](../frontend/admin/orders.ts), [calculations](../backend/src/services/history.ts), [customer receipts](../frontend/mobile/src/screens/OrderHistoryScreen.tsx) |

## Verification

From the repository root, run the following with Node.js 24. The tests create isolated data.

```sh
node --test backend/tests/*.test.ts frontend/mobile/tests/cart.test.ts frontend/mobile/tests/registration.test.ts
```

The tests cover order totals, account access, profile changes, duplicate submissions, persistence, menu edits, admin permissions, cancellation, chart calculations and delivery. The browser dashboard has also been exercised with temporary demo orders.

**Device checks still needed.** On a physical phone, check the keyboard on registration and checkout, text sizes, scrolling, the back button and the connection to Render.

**Payments.** The walkthrough uses a simulated test card. The automated tests use mock PayPal responses. To test with a sandbox buyer, first configure the [server credentials](../README.md#payment-options). Choose **PayPal Sandbox**, approve in the browser, return to checkout and tap **Confirm payment**. Check that the receipt appears once in the dashboard.
