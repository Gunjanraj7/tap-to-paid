# Fact-check: Tap to Paid

Every technical claim in [`lib/story.ts`](../lib/story.ts) and [`lib/glossary.ts`](../lib/glossary.ts), with its source, location and a short verbatim quote. Checked on **4 December 2026**.

**Status key**

- **Verified:** the source says it directly.
- **Simplified:** the meaning comes from the source, worded more plainly or combined from two verified facts.
- **Flagged:** not stated in any NPCI/RBI document we could read. Decided by the owner (see below).

## Owner decisions

**4 December 2026:** the owner accepted option (a) for all six. The copy stays as it is: F1 keep the PIN story plus the UPI LITE sentence; F2 keep "the QR holds the UPI ID"; F3 keep the balance check; F4 keep the speaker sentence; F5 no statistic; F6 T+5 only.

| #   | Issue                                                                                                                                                                                                                                                                                                       | Current copy                                                                                   | Options                                                                                                                                                                                 |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | **UPI LITE makes small payments PIN-less.** Circular §18.1: apps must enable UPI LITE for new users at onboarding and make it "mandatory for less than ₹500 value transaction"; UPI LITE works "without Additional Factor of Authentication". For a new user, a ₹20 chai payment may involve no PIN at all. | Kept the PIN story and added one sourced sentence in the PIN chapter explaining the exception. | (a) keep as is (recommended: the PIN chapter is the key teaching point); (b) make UPI LITE its own short aside chapter; (c) drop the sentence.                                          |
| F2  | **"The QR code holds the UPI ID."** NPCI's QR format document ("UPI Deep Linking URL Specifications", referenced in Circular §2.8) isn't public. The circular only says a static QR contains "the beneficiary's payment details".                                                                           | Chapter 2 says the app "finds the chaiwala's UPI ID" in the QR.                                | (a) keep (it is how UPI QR codes work, but we can't quote a public source); (b) soften to "the chaiwala's payment details, including who to pay".                                       |
| F3  | **Balance check before the debit.** No document read says in so many words that the bank checks the balance and declines if it's short. It is implied: the remitter bank "debits such account on receipt of a valid UPI transaction request".                                                               | Chapter 5: "there's enough money in the account"; what-if "Not enough balance".                | (a) keep as a low-risk implication (recommended); (b) find a source later.                                                                                                              |
| F4  | **Payment speaker at the stall.** Not a UPI-system fact; no NPCI/RBI source.                                                                                                                                                                                                                                | Chapter 7: "Many stalls also have a little speaker that reads each payment out loud."          | (a) keep as everyday observation (it's in the spec's visual); (b) cut the sentence and keep the speaker only in the illustration.                                                       |
| F5  | **Monthly UPI volume statistic.** NPCI's statistics page loads its table from an API that refuses automated access, so it couldn't be read.                                                                                                                                                                 | No statistic in the copy.                                                                      | (a) leave out (recommended); (b) owner reads the latest month from [NPCI product statistics](https://www.npci.org.in/product/upi/product-statistics) and we add it with month + source. |
| F6  | **Which RBI deadline applies.** RBI gives T+5 days for a payment to a merchant and T+1 day for a transfer to a person. The circular (§6, §7) treats small shops (P2PM) as merchant transactions.                                                                                                            | What-if and quiz use T+5 ("a payment to a shop").                                              | (a) keep T+5 (recommended); (b) also mention T+1 for person-to-person transfers.                                                                                                        |

Not flagged but worth knowing: the spec's chapter 4 said the PIN is "encrypted". The documents we could read don't say that in public, so the copy says the PIN travels in "a secure credentials block made for this one payment" (Circular §3.4 "dynamic Credblock Value").

## Sources

| ID   | Document                                                                                                                                     | Reference / date                                                                                             |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| CIRC | [NPCI, UPI Consolidated Circular, Version 1.0](https://www.npci.org.in/uploads/UPI_Consolidated_Circular_0641e910f7.pdf)                     | NPCI/UPI/CC/01, issued 18 Sept 2026 (consolidates operating circulars up to 31 July 2026)                    |
| SETT | [NPCI, UPI Settlement Process](https://www.npci.org.in/uploads/UPI_Settlement_Process_256f73e1df.pdf)                                        | undated                                                                                                      |
| PAGE | [NPCI, UPI product page and FAQs](https://www.npci.org.in/product/upi)                                                                       | read 4 Dec 2026                                                                                              |
| RBI  | [RBI, Harmonisation of TAT and customer compensation for failed transactions](https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=11693) | RBI/2019-20/67, 20 Sept 2019, effective 15 Oct 2019. Still applies: CIRC §31 tells members to "abide by" it. |

## Claims by chapter

### 0 · Hook

| #   | Claim                                              | Source         | Evidence                                                                                                                                                             | Status     |
| --- | -------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| C01 | The payment happens in seconds (UPI is real-time). | CIRC p.6; PAGE | "UPI is an interoperable, real-time payment system developed and operated by NPCI" / "Money is transferred instantly from one bank account to another in real time." | Simplified |

### 1 · The cast

| #   | Claim                                                                                                  | Source                      | Evidence                                                                                                                                        | Status   |
| --- | ------------------------------------------------------------------------------------------------------ | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| C02 | Your UPI app comes from a PSP, directly or through a partner app.                                      | CIRC Annex A p.42           | UPI Application: "provided to the User by a PSP, either directly or through a TPAP"                                                             | Verified |
| C03 | A PSP is a bank or other UPI member that signs you up, issues your UPI ID and processes your payments. | CIRC Annex A pp.40–41       | PSP: "A Member that onboards a User onto UPI by issuing UPI ID to it and processes UPI transactions"; Member includes banks, PPI issuers, NBFCs | Verified |
| C04 | Your bank checks your PIN and takes the money out.                                                     | CIRC §3.5 p.8; Annex A p.41 | Remitter Bank: "authenticates the payer and debits such account"                                                                                | Verified |
| C05 | The UPI network is run by NPCI.                                                                        | CIRC §1.1 p.5               | "NPCI, as the authorised payment system operator of Unified Payments Interface (UPI)"                                                           | Verified |
| C06 | Every UPI payment passes through the network, even within one bank.                                    | CIRC §12 p.15               | "route all financial and non-financial UPI transactions (including on-us) through NPCI"                                                         | Verified |
| C07 | The chaiwala's bank holds their account and receives the money.                                        | CIRC Annex A p.39           | Beneficiary Bank: "holds the recipient's account and receives the credited funds"                                                               | Verified |

### 2 · Scan

| #   | Claim                                                                                                                    | Source                      | Evidence                                                                                                                    | Status      |
| --- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------- |
| C08 | A static QR holds the payee's payment details and is reused for many payments.                                           | CIRC Annex A p.42; PAGE     | Static QR: "containing the beneficiary's payment details that is not generated for a specific transaction"                  | Verified    |
| C09 | The app finds the chaiwala's UPI ID in the QR.                                                                           | (none public)               | See F2                                                                                                                      | **Flagged** |
| C10 | A UPI ID looks like name@psp, is issued by a PSP and routes money to the linked account; the part after @ names the PSP. | CIRC §4.1 p.8; Annex A p.42 | "a unique identifier (e.g., username@pspname) issued and assigned by a PSP" / "for the purpose of routing UPI transactions" | Verified    |

### 3 · Who is this?

| #   | Claim                                                                                           | Source                    | Evidence                                                                                                                       | Status     |
| --- | ----------------------------------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| C11 | The app may not show the name stored in a QR as the payee.                                      | CIRC §2.15 p.8            | "names captured from QR codes ... are not displayed as the Beneficiary's name"                                                 | Verified   |
| C12 | The payee's bank answers with the name from its records: account name, or a verified shop name. | CIRC §2.13 p.7; §2.14 p.8 | "the Beneficiary's Core Banking System (CBS) name is conveyed" / "the validated brand name of the Merchant shall be conveyed"  | Verified   |
| C13 | The lookup travels through the UPI network.                                                     | CIRC §12, §12.1 p.15      | All transactions routed through NPCI; "Validate Address (Pay, Collect) — Payer PSP; Payee PSP"                                 | Verified   |
| C14 | The name and amount are shown before the PIN is asked for.                                      | CIRC §2.6 p.7             | "(amount, beneficiary name, among others) are displayed to the User before transaction authorization"                          | Verified   |
| C15 | In our story, the chaiwala's bank issued their UPI ID.                                          | —                         | In real life the PSP that issues an ID can be a different bank from the one holding the account; the copy says "in our story". | Simplified |

### 4 · Your PIN

| #   | Claim                                                                                              | Source                   | Evidence                                                                                                     | Status            |
| --- | -------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------ | ----------------- |
| C16 | The UPI PIN is 4–6 digits, set at first registration, and authorises payments.                     | PAGE (FAQ)               | "a 4-6 digit pass code you create/set during first time registration ... to authorize all bank transactions" | Verified          |
| C17 | You type it into the Common Library, built into every UPI app.                                     | CIRC §2.6, §2.7 p.7      | "the UPI Common Library (CL) is invoked for authentication"; all PSPs/apps must certify a minimum CL version | Simplified        |
| C18 | The app doesn't store or read your PIN.                                                            | PAGE (FAQ)               | "UPI App does not store or read your UPI-PIN details"                                                        | Verified          |
| C19 | Two factors: your phone (bound to your bank-linked mobile number) and your PIN.                    | PAGE; CIRC §3.4 p.8      | "The first factor is the mobile number linked to the user's bank, and the second is the UPI PIN"             | Verified          |
| C20 | The PIN travels in a secure credentials block made for this payment.                               | CIRC §3.4 p.8            | "the secure generation of ... the dynamic Credblock Value (at the transaction stage)"                        | Simplified        |
| C21 | Your bank, not the app or the network, checks the PIN.                                             | CIRC §3.5 p.8; §9.3 p.14 | "Remitter Bank shall be responsible for UPI PIN authentication"                                              | Verified          |
| C22 | New users get UPI LITE at sign-up (with consent); it's used without a PIN for payments under ₹500. | CIRC §18, §18.1 p.25     | "without Additional Factor of Authentication (AFA)" / "mandatory for less than ₹500 value transaction"       | Verified (see F1) |

### 5 · Debit

| #   | Claim                                                 | Source                        | Evidence                                                                                                                          | Status      |
| --- | ----------------------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| C23 | Your bank debits ₹20 and reports back to the network. | CIRC Annex A p.41; §12.1 p.15 | Remitter Bank "debits such account on receipt of a valid UPI transaction request"; "Request Pay, Response Pay (Debit and Credit)" | Verified    |
| C24 | …after checking there's enough money.                 | —                             | See F3                                                                                                                            | **Flagged** |
| C25 | Your bank is the "remitter bank".                     | CIRC Annex A p.41             | Definition of Remitter Bank                                                                                                       | Verified    |

### 6 · Credit

| #   | Claim                                                                        | Source          | Evidence                                                                                                                                | Status   |
| --- | ---------------------------------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| C26 | The beneficiary bank has to answer within 15 seconds.                        | CIRC §12.1 p.15 | "Request Pay, Response Pay (Debit and Credit) — Remitter Bank; Beneficiary Bank — 15 seconds"                                           | Verified |
| C27 | For a small shop, the money reaches the merchant's own account in real time. | CIRC §7.2 p.12  | Small merchants (≤ ₹1 lakh expected inward) are P2PM; "the settlement of funds shall credit in real time to end Merchant's own account" | Verified |

### 7 · Paid ✓

| #   | Claim                                                                  | Source          | Evidence                                                                                           | Status      |
| --- | ---------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------- | ----------- |
| C28 | Both sides are notified; banks must notify every UPI debit and credit. | CIRC §10.3 p.14 | "timely notifications for all UPI debit, credit, reversal and post-reconciliation account entries" | Verified    |
| C29 | Many stalls have a payment speaker.                                    | —               | See F4                                                                                             | **Flagged** |
| C30 | UPI works at any hour, including Sundays and bank holidays.            | PAGE            | "UPI operates round the clock, including Sundays and bank holidays."                               | Verified    |

### 8 · Settlement

| #   | Claim                                                                                    | Source                  | Evidence                                                                                                                                                                                                   | Status     |
| --- | ---------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| C31 | Banks don't pay each other per payment; each cycle is netted into one amount per bank.   | CIRC §29 p.34; SETT p.2 | "determined through netting procedure, i.e. the net debit/credit position"                                                                                                                                 | Verified   |
| C32 | NPCI, as settlement agency, moves net amounts between banks' settlement accounts at RBI. | SETT p.2; CIRC §29      | "NPCI, as the settlement agency, would credit/debit from the members' settlement account maintained with RBI" / "Multilateral Net Settlement Batch (MNSB) in the Real-Time Gross Settlement (RTGS) system" | Verified   |
| C33 | 10 settlement cycles a day.                                                              | CIRC Annex E p.51       | Cycles 1–10 cover 24 hours (plus two separate dispute/adjustment cycles)                                                                                                                                   | Verified   |
| C34 | Once netted, settlement is final.                                                        | CIRC §29 p.34           | "Once the netting procedure is completed, the settlement shall be final and irrevocable."                                                                                                                  | Verified   |
| C35 | The chaiwala's bank pays the chaiwala first and collects at the next settlement.         | C27 + C31–C33           | Follows from real-time credit plus deferred net settlement.                                                                                                                                                | Simplified |

### 10 · What if…?

| #   | Claim                                                                                     | Source                   | Evidence                                                                                                                           | Status            |
| --- | ----------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| C36 | Wrong PIN: the payment fails; no money leaves.                                            | PAGE (FAQ)               | "In case you enter the wrong UPI PIN, the transaction will fail." ("No money leaves" because the PIN is checked before the debit.) | Simplified        |
| C37 | Repeated wrong PINs may lead your bank to temporarily block UPI payments; varies by bank. | PAGE (FAQ)               | "bank may temporarily block sending money using UPI ... (this varies from bank to bank)"                                           | Verified          |
| C38 | Not enough balance: declined, nothing debited.                                            | —                        | See F3                                                                                                                             | **Flagged**       |
| C39 | If the bank doesn't answer in time, the payment shows as pending.                         | CIRC §12.1, §32.3, §32.5 | Response-time limits; "pending transactions"; apps "display status of transaction"                                                 | Simplified        |
| C40 | UPI automatically chases pending payments; banks must credit or reverse.                  | CIRC §32.3 p.36          | "UPI proactively triggers an API to the Remitter/Beneficiary Bank for checking and updating the status of pending transactions"    | Verified          |
| C41 | Payment to a merchant: auto-reversal within T+5 days; ₹100/day after that.                | RBI Annex, row 4b        | "Auto-reversal within T + 5 days." / "₹100/- per day if delay is beyond T + 5 days."                                               | Verified (see F6) |
| C42 | Compensation is paid without the customer complaining.                                    | RBI para 5               | credited "suo moto" ... "without waiting for a complaint or claim from the customer"                                               | Verified          |
| C43 | The deadline is an outer limit.                                                           | RBI para 4               | "the prescribed TAT is the outer limit for resolution of failed transactions"                                                      | Verified          |

### 11 · Recap and quiz

Every recap step and quiz explanation restates claims above (C04, C10–C14, C21, C23, C27, C28, C31–C33, C41). No new claims.

### Glossary

Each definition in `lib/glossary.ts` restates claims above. One addition: NPCI is the operator "under the Payment and Settlement Systems Act, 2007" (CIRC §1.1 p.5), and is "responsible for transaction processing, clearing and settlement" (CIRC p.6). Verified.

## Fictional elements

The chaiwala, `chaiwala@examplebank`, and the balances (₹1,240 → ₹1,220; ₹860 → ₹880) are made up. "examplebank" was chosen to read as obviously fictional; the spec's original "okbank" was dropped because it resembles a real app's "ok…" handle pattern.
