# The site rules (SSOW) walkthrough, quiz and signature

## Source
Use the site's actual SSOW or induction document. If you do not have it, keep the template's rules and the banner that says they are examples. Never present examples as the site's rules.

## Structure
Six rule cards, each with three short bullets: speed and routes, PPE, walking on site, reversing, unloading, emergencies. Change the list to match the real document: add, remove or rename cards. If you change the number of cards, update the camera presets (`S` array in `desiredCamLocal`), the scene flags in `frame()` and `applyActors`, and `RULE_LABELS`.

Each card plays a 3D scene: the reversing card loops the reverse with a red exclusion zone, the unloading card shows forklifts working in the trailer and the driver waiting, the emergency card shows the green route to the assembly point.

## Writing the bullets
- Short, active, one instruction each. "Hi-vis and safety boots on every time you leave the cab."
- Use the document's own numbers (speed, ext. numbers, assembly point name).
- No jargon without an explanation the first time.
- Keep a version and effective date in the page. A new revision must ask drivers to sign again.

## Quiz
Five questions, three options, one right answer, immediate feedback. Questions test the rules that prevent harm: speed, where to wait, what to do when the banksman is out of sight, PPE, what to do in an alarm. A wrong answer says "not quite" and lets them try again. The right answer repeats the rule. Put the right answer in different positions.
The driver cannot sign until every answer is right. The receipt records how many wrong attempts there were. That is information for the site, not a punishment.

## Signature and record
Name, haulier, vehicle registration, finger signature on a canvas. The receipt shows document, version, time, quiz result and a reference. In the prototype nothing is sent. A real deployment needs: a server record (driver, document version, time, quiz result, site), retention rules, access controls and a data protection review. Say this plainly if asked.

## Languages
Offer the languages the site's drivers need. Machine translations are drafts: label them until a native speaker has checked each one. Keep sentences short so they survive translation.

## What not to claim
- Do not claim the system makes sites compliant, or replaces an induction.
- Do not claim savings without data. Describe what you would measure in a pilot: shadow drives needed, time to find the right bay, wrong turns, sign-off time, quiz failures by question.
