# G-MOMO Fraud Investigation System (FIS) - Prototype

Group project for IS351 Systems Analysis and Design, Ashesi University.
Project 2: design, implement and test the rule-based alert triage and case management system chosen in Project 1.

This is a working prototype that runs in the browser. It uses made-up data only. No real G-MOMO or customer data is used.

## How to run
1. Download or clone this repository.
2. Open `index.html` in a web browser.

No install is needed. Data is saved in the browser (localStorage). Use **Reset demo** to start again.

To put it online, turn on GitHub Pages for this repository (Settings, then Pages, then the main branch).

## Demo accounts
Choose a role on the login page. The password for every account is `demo123`.
Three wrong passwords lock an account. The System administrator can switch it back on.

## How it works
1. An alert arrives (an investigator enters it with **New alert**). Incomplete or invalid alerts are rejected and logged. Accepted alerts get a reference number.
2. The system checks the alert against the rules and sets a priority (High, Medium or Low) with the reasons. This is advice only, not proof of fraud.
3. An investigator reviews the case, adds evidence, can ask customer operations for information, and writes findings and a recommendation.
4. If evidence is missing, the screen warns the investigator. Escalating with limited evidence needs a written reason.
5. The investigator escalates the case. An authorised investigator records the final decision (no action, freeze wallet, block transaction, suspend agent). A person cannot decide a case they escalated.
6. The investigator closes the case as confirmed fraud or false alarm.
7. Every important action is saved in the audit log.

## Roles
| Role | What it can do |
|---|---|
| Investigator | Enter alerts, review cases, add evidence, request information, escalate, close |
| Authorised investigator | Everything above, plus record final decisions |
| Head of Fraud Operations | Change rules (with a reason), see reports, draw sample checks |
| Compliance officer | Read-only: alerts, reports, audit log, rules |
| Customer operations | Answer information requests (sees no priorities or findings) |
| Information security | Audit log, system status, simulate failed alerts and outages |
| System administrator | Manage accounts. Cannot see cases |

Agents and customers are not users. They appear only as data in alerts.

## Priority rules (sample values)
- R1 High: wallet younger than 7 days and amount of GHS 5,000 or more
- R2 High: 10 or more transactions in 5 minutes
- R3 Medium: amount at least 5 times the usual amount
- R4 Low: no rule matched

The limits are examples. The Head of Fraud Operations can change them, and every change is recorded with the old and new values and a reason.

## Controls built in
- Human approval: the system never freezes, blocks or sanctions anything
- Role-based access, checked inside every action, not only hidden on screen
- Audit log with failed logins, blocked actions, rule changes and decisions
- Evidence check and escalation reason
- Failed alerts are listed, never dropped. Outage mode holds new alerts until recovery
- Fairness report by region and by customer type or agent group
- Sample check of Low-priority alerts to look for missed suspicious activity
- Disagreement with a priority can be recorded, and shows in reports

## Folder structure
```
index.html          the prototype (HTML, CSS and JavaScript in one file)
README.md           this file
tests/smoke-test.js automated check of the main workflows and controls
```

## Run the automated check
```
npm install jsdom
node tests/smoke-test.js
```

## Known limitations
- Runs in the browser only. There is no server or real database, and login checks happen in the browser.
- A real build would use a server (for example PHP) and a database (for example MariaDB) with checks on the server, hashed passwords and multi-factor sign-in.
- Rule limits are sample values that G-MOMO would confirm.
- Alerts are entered by hand to simulate the transaction system.
