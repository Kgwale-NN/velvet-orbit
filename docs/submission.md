# Task 5 · React Native restaurant app

**Velvet Orbit** is a restaurant ordering demo with a React Native customer app, a separate staff dashboard and a shared SQLite database.

## Submission links

- [Public repository and setup instructions](https://github.com/Kgwale-NN/velvet-orbit)
- [Design and navigation](https://github.com/Kgwale-NN/velvet-orbit/blob/main/docs/design.md)
- [Section-by-section plan](plan.md)
- [Mobile source](../frontend/mobile/) · [Admin source](../frontend/admin/) · [Server source](../backend/)

[Staff dashboard](https://velvet-orbit-api.onrender.com/admin) · [Hosted menu](https://velvet-orbit-api.onrender.com/menu) · [Design and wireframes](figma/)

The app uses the Render demo by default. Data can reset when the free service restarts. The repository contains the source and instructions. No account, database or shared password is bundled. Use fictional contact details and demo cards only.

## Demonstration

Start with the [setup instructions](../README.md). Use a fresh database or the original menu prices for the example below.

1. **Guest browsing.** Filter the menu by Mains, open the R95 burger and choose a side. Add R12 cheddar, remove lettuce, leave the drink at No drink and select two burgers. The button should show R214.
2. **Cart.** Add a R35 iced latte. Check the R249 total. Edit the burger, cancel and check that the total stays R249. Try changing quantity, removing one item and cancelling the clear-cart prompt.
3. **Accounts.** Start checkout as a guest. Register with a demo email and password, contact details and test card. Check the meals remain. Sign out, sign back in and edit the saved address in My profile.
4. **Checkout.** Use another address and switch cards. Place the demo order. Note the receipt number and check the cart clears. Reopen the profile and check the original saved address.
5. **Staff tools.** Use the privately supplied staff account on Render or grant a local account access using the README. Change the restaurant hours and the price of a dish. Pull down on the phone menu to see the changes. Add a dish, mark it sold out and delete the test dish.
6. **Order tracking.** Open Orders & sales. Find the receipt and check its original total. Move it through Preparing, Out for delivery and Delivered. Refresh My orders in the buyer account after each step. The staff account's personal order history should not include the buyer's order.

## Account inputs

The assignment requires at least one working sign-in method. Velvet Orbit uses email and password.

| Screen | What to enter |
| --- | --- |
| [Sign in](../frontend/mobile/src/components/AccountFields.tsx) | Registered email and password |
| [Sign up](../frontend/mobile/src/components/SignUpForm.tsx) | Name, surname, contact number, delivery address, email, password and a test card on one page |

The app requires at least eight characters for a new password and 9 to 15 digits for the phone number. These are app validation choices. The assignment allows fake cards, so the app saves the selected test card ID. Use fictional details only.

Sign out and sign back in with just the email and password. Open My profile to check the saved contact details and card. Guests can browse and build a cart, but only signed-in customers can place orders.

## Where to inspect the requirements

| Requirement | Implementation |
| --- | --- |
| Registration, login and profile access | [Account screens](../frontend/mobile/src/screens/AuthScreen.tsx), [profile](../frontend/mobile/src/screens/ProfileScreen.tsx), [server sessions](../backend/src/routes/api.ts) |
| Food categories, images, prices and details | [Menu](../frontend/mobile/src/screens/HomeScreen.tsx), [food cards](../frontend/mobile/src/components/FoodCard.tsx) |
| Customisation, extras and quantity | [Item editor](../frontend/mobile/src/screens/ItemScreen.tsx), [pricing](../frontend/mobile/src/utils/pricing.ts) |
| View, edit, remove and clear meals | [Cart](../frontend/mobile/src/screens/CartScreen.tsx) |
| Checkout and orders linked to a customer ID | [Checkout](../frontend/mobile/src/screens/CheckoutScreen.tsx), [order records](../backend/src/services/orders.ts) |
| Restaurant and food management | [Dashboard](../frontend/admin/index.html), [catalogue](../backend/src/services/catalog.ts) |
| Order history, status changes and charts | [Sales report](../frontend/admin/orders.ts), [calculations](../backend/src/services/history.ts), [customer receipts](../frontend/mobile/src/screens/OrderHistoryScreen.tsx) |

## Verification

From the repository root, run the following with Node.js 24. The tests create isolated data.

```sh
node --test backend/tests/*.test.ts frontend/mobile/tests/cart.test.ts frontend/mobile/tests/registration.test.ts
```

The tests cover order totals, account access, profile changes, duplicate submissions, persistence, menu edits, admin permissions, cancellation, chart calculations and delivery. The browser dashboard has also been exercised with temporary demo orders.

**Device checks still needed.** On a physical phone, check the keyboard on registration and checkout, the glass effect and text sizes, scrolling, the back button, and the connection to the server over private Wi-Fi. Payments are simulated. This is a local classroom demo.
