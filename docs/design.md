# Velvet Orbit · Design and navigation

[Project home](../README.md) · [Build plan](plan.md) · [Open full-size sketches](design.svg)

## Customer experience

![Three early sketches showing the menu, meal choices and checkout](design.svg)

These are the planning sketches. The working app uses local dish photos and starts with **All**, **Mains**, **Sides**, **Desserts** and **Drinks**. The category list changes with the restaurant menu.

| Screen | What the customer sees | Main action |
| --- | --- | --- |
| Menu | Restaurant details, categories, photo cards and cart count | Choose a dish |
| Item | Included sides, drinks, paid extras, optional ingredients and quantity | Add the customised meal at the displayed price |
| Cart | One entry per customisation, quantities and running total | Edit an entry, remove it or continue |
| Account | Email, password and registration details | Sign in without losing the cart |
| Profile | Saved name, surname, email, phone, address and test card | Save or cancel edits |
| Checkout | Delivery address, test card, itemised meals and total | Place a demo order |
| Confirmation | Receipt number, delivery address and total | Return to the menu |
| My orders | Previous receipts and their latest status | Pull down to refresh |

## Restaurant staff

The separate browser dashboard opens with a staff sign-in form. Staff can switch between two views.

- **Menu** shows counts for all items, available meals and sold-out meals. A searchable card grid uses the same photos as the phone. Staff can edit details, change a price, hide a dish temporarily or delete it.
- **Orders & sales** shows rand sales, order count and orders in progress. Two bar charts show daily sales and popular dishes. The searchable history opens each receipt with its delivery details and permitted next steps.

## Visual choices

The mobile app uses plum text and controls over translucent white panels. A lavender, peach and blue gradient sits behind the panels. Selected meal choices include a tick. Status badges include words so colour is never the only cue. Checkout keeps the total beside the action, and warns that no real payment will be taken.

[Mobile colours](../frontend/mobile/src/theme/colors.ts) · [Reusable glass panel](../frontend/mobile/src/components/GlassCard.tsx) · [Dashboard styles](../frontend/admin/style.css)
