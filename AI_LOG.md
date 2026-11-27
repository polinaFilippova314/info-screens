# AI log

How we use AI in this project, following the module's AI guidelines.
Each entry is committed together with the code it describes.

## How to add an entry

- Add your entry at the **end of your own section**
- Numbers have a prefix: `P` for Polina, `A` for Alia (P1, P2... / A1, A2...)
- Keep it short (under a minute to write):

---

## Polina

### P1. Tests for leader board

- **Asked:** To check if i wrote tests correctly and to fill with data const laps
- **Kept:** i took laps with the filled data
- **Changed or rejected:** I fixes some small errors (i used now const before declaring variable)

### P2. Created leader-board.js

- **Asked:** To check the result of function and why sorting didn't work
- **Kept:** AI showed on other example how properly sort on js and showed small erros like != (should be !==)
- **Changed or rejected:** I rewrote everywhere where i forgot to use === and not ==, and i fixed sorting.

### P3. Created time left and flag color for leader board

- **Asked:** Asked why import didn't work
- **Kept:** AI explained about pluses and minuses of type=modules
- **Changed or rejected:** I decided to create a file utils.js and helpers func aand const place there.

### P4. Styles for leader board

- **Asked:** Asked AI to create styles on Tailwind
- **Kept:** AI created styles
- **Changed or rejected:** I copypasted styles, but only after i changes html and js for this styles.

### P5. Planning the issue of persist data

- **Asked:** I wrote my plan of subtasks to ai
- **Kept:** AI corrected my grammar and wrote what else i should keep in mind.
- **Changed or rejected:** -

### P6. Loadstate func

- **Asked:** Asked to check he func loadState
- **Kept:** AI corrected my grammar and wrote more understandable error messages, aslo gave me tips how to optimise the code
- **Changed or rejected:** -

### P7. Race.md

- **Asked:** Asked to write a sumup about persist data
- **Kept:** AI wrote and i added it.
- **Changed or rejected:** -

### P8. Styles

- **Asked:** Asked to write styles as on front desk
- **Kept:** AI wrote it.
- **Changed or rejected:** -

### P9. Fixes of persist data

- **Asked:** Asked to check my fixes
- **Kept:** AI advised to use one const and reuse it in funcs and i did.
- **Changed or rejected:** -

### P10. Help with areYouSure func

- **Asked:** Asked to check my function
- **Kept:** AI gave me an advice to use as a parametr function and it'll work. i used an argument onApprove
- **Changed or rejected:** -

### P11. Help with areYouSure func

- **Asked:** Asked to write styles for dialog
- **Kept:** AI created styles
- **Changed or rejected:** -

### P12. Asked to write reademe

- **Asked:** Asked to write readme
- **Kept:** AI wrote

### P13. Asked to check my check on 0 drivers on session

- **Asked:** -||-
- **Kept:** AI wrote that everything is fine but i needed to change the text of error message and i changed.
- **Changed or rejected:** -

### P14. 404 and front page

- **Asked:** to help write styles for 404 and front page
- **Kept:** I took style that AI wrote
- **Changed or rejected:** -

### P14. Readme

- **Asked:** asked to paste screenshots
- **Kept:** AI pasted it to readme
- **Changed or rejected:** -

---

## Alia

### A1. Next race page

- **Asked:** Reviewed my next-race code, explained Socket.IO events and shared JavaScript functions, and requested styling.
- **Kept:** Displaying the first upcoming session, a shared time-formatting helper, and AI-generated page styling.
- **Changed or rejected:** Removed race actions from the display page, kept test sessions as explicit objects, and fixed issues based on the review.

### A2. Tailwind styling update

- **Asked:** Convert Front desk and Next race styling to Tailwind without changing functionality.
- **Kept:** Tailwind utility classes, removal of the separate page stylesheets, and larger timer text.
- **Changed or rejected:** Requested existing Tailwind utilities instead of unnecessary custom values, and adjusted the timer to text-lg md:text-xl.

### A3. Lap counting logic

- **Asked:** Asked AI to review my lap-counting code and check it against the contract.
- **Kept:** Explanations and suggestions for lap timing, fastest laps and validation.
- **Changed or rejected:** I revised the logic myself based on the feedback.

### A4. Lap-line Tracker styling and maps

- **Asked:** Asked AI to style the tracker and create SVG track maps.
- **Kept:** Tailwind styles, error display, current map and timer.
- **Changed or rejected:** Kept track data in src/track.js and requested simpler red circuit maps.

### A5. Lap-line Tracker documentation

- **Asked:** Asked AI to update documentation for the tracker.
- **Kept:** The tracker guide and updates to the contract and README.
- **Changed or rejected:** Left persistence fixes outside this task.

### A6. Automated lap tracking

- **Asked:** Asked AI to review my automation code and explain sockets, timers and minimum lap times.
- **Kept:** Suggestions to use a shared server timer, validate the automation flag and stop when the session ends or changes.
- **Changed or rejected:** I revised the automation myself and left disconnect cleanup for later.

### A7. Receptionist car selection

- **Asked:** Asked AI to review car selection, style the dropdown and update documentation.
- **Kept:** Dropdown styling, integer validation for cars 1–8, and contract and sessions documentation updates.
- **Changed or rejected:** Kept the dropdown resetting on state updates and left duplicate-car validation unchanged.

### A8. Lap-line Tracker sizing

- **Asked:** Asked AI to make the track map and buttons smaller, including on phones.
- **Kept:** Smaller map, more compact car and Automate buttons, responsive text and spacing, and four car-button columns on larger screens.
- **Changed or rejected:** Kept the existing tracking and automation logic unchanged.

### A9. Lap-line Tracker button refresh and layout

- **Asked:** Asked AI what it thought of the reviewer’s comment about missed clicks, asked for feedback on my changes, and asked it to fix the space below the timer.
- **Kept:** Feedback on when the buttons refresh and the layout fix that puts the lap controls directly below the timer.
- **Changed or rejected:** -

### A10. Next Race and Front Desk review fixes

- **Asked:** Asked AI to check my fixes then update the documentation.
- **Kept:** Feedback on when to show the paddock message and how to validate driver names and car assignments, plus updates to the contract and Front Desk guide.
- **Changed or rejected:** -

### A11. Home navigation and header layout

- **Asked:** Asked AI to fix the oversized headers on Lap-line Tracker and Next Race.
- **Kept:** AI's grid fix, which lets both headers size to their content.
- **Changed or rejected:** -
