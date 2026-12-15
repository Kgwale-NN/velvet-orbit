# Build plan

Use Expo with React Native and TypeScript. Give each file one clear job. After each section, check the result, explain the new code, save it with Git and push it to GitHub.

| Section | Build | How we will check it |
| --- | --- | --- |
| 1 | Plan and glass-style screen sketches | Open the design from the README. |
| 2 | Start the app and make reusable buttons and panels | Open it on a phone and check that text is easy to read. |
| 3 | Public menu with categories | A guest can see photos, names, descriptions and rand prices, then open a dish. |
| 4 | Dish details | Pick included sides, a drink, paid extras, ingredients and quantity. Two R95 burgers with R12 extra cheese each cost R214. |
| 5 | Cart | Edit extras on a separate screen, change quantities, remove one meal and clear all meals. |
| 6 | Registration and login | Collect name, surname, phone, address, email, password and a test card choice. Guests keep their cart but must sign in to check out. |
| 7 | Profile | Edit contact details, email, address and test card. Check that another account cannot read those details. |
| 8 | Checkout | Show the total, switch cards and change the delivery address without changing the saved address. |
| 9 | Place orders | Save the user ID, meal choices, prices, total, delivery details, test payment reference, time and status. Check the order after reopening. |
| 10 | Separate admin dashboard | Only admins can add and edit restaurant details and create, view, edit and delete menu items. Check changes on the phone. |
| 11 | Order history and charts | Compare daily sales and most popular dishes against sample orders. |
| 12 | Final checks | Test the guest, customer and admin journeys. Check that the assessor can open the repo and design links before submission. |
| 13 | Project folders | Move the mobile app and dashboard into frontend and the server into backend. Check the links and run the tests. |
| 14 | React Native with TypeScript | Type the screens, components, data and services. Run the type checker and export the app. |
| 15 | Staff dashboard with TypeScript | Check the forms and order report types and test both browser scripts. |

## Design choices

Use a soft lavender background, translucent white panels, rounded corners and dark plum text. Keep labels visible on glass. Use real dish photos in the app. The drawings in the sketches show where photos go.

Use test payments only. Never save card numbers, security codes or passwords in the project. Use an authentication service for passwords and enforce customer and admin access in the database.
