# No-shows, transfers and credit — plan

Someone paid and doesn't come. We keep the money: they move to a later seminar,
or their company gets a credit.
Separate from invoices V2. The two meet only in step 6.
Tick an item in the commit that does it. Delete it when it ships.

Names in code: client company = `firma`, registration = `prijava`,
issuer (IED, Permanent, BS) = `izdavac`, proforma invoice = `predracun`.
New code gets English names. Labels on screen stay Serbian.

## No-show

- A button on the registration, usable before or after the seminar. It can be
  undone while nothing was done with it.
- The registration stays on the old seminar, marked as a no-show. Deleting it
  would erase what happened.
- Then staff choose **transfer**, **credit**, both or nothing. The app doesn't know
  whether the company paid; staff do.

## Transfer: the new date is known

- Pick a future seminar. The same seminar type comes first, because names often
  change: only 59 of 228 past seminars were repeated under the same name.
- The person gets a registration on the new seminar that says where they came
  from. The old one says where they went.
- A transfer never touches money. On the new seminar the person is invoiced like
  anyone else. If the company already paid, add a credit; the invoice deducts it.
- If they miss the new seminar too, the same steps work again.

## Credit: no date yet, or a different seminar

- It belongs to the **client company**, so any colleague can use it. It never
  expires, but the issuer can cancel it (see below).
- It is valid for one **issuer**. An IED credit can't be used for Permanent.
- It remembers the seminar, the date and the person. They are copied, so they
  stay even if the seminar is deleted.
- Issuer, amount and proforma number are suggested from the company's proforma
  for that seminar; staff check and correct. In our data 1800 of 1858 proformas
  match a registration this way.
- The amount is one number: what the company paid. No VAT split. It is deducted from
  the final amount to pay.
- Using it takes an amount and the seminar it is used for. It can't take more
  than is left. A wrong use can be undone.
  - New seminar costs more: the company pays the difference.
  - New seminar costs less: the rest stays as credit.
- **Refund**, only in rare cases: takes an amount, a date and a note, and lowers
  what is left. The money itself is returned outside the app.
- What is left is always calculated, never saved, so it can't be wrong.
- Credits get their own collection, `credits`. The `firma` model doesn't change.
- A credit is never deleted, only cancelled. A company with credit left can't be
  deleted; cancel the credit first.

Example: company Alfa, issuer IED, seminar on 20 Jan, Marko didn't come. They paid
24.000, so the credit is 24.000.

- Next seminar costs 30.000: credit covers 24.000, they pay 6.000.
- Next seminar costs 18.000: nothing to pay, 6.000 credit left.

### Cancelling a credit

A credit is the issuer's goodwill. The issuer can cancel it at any time, for any
reason, whatever the amount.

- Cancels what is left. Earlier uses stay as they were.
- Asks for confirmation and shows the amount: "Otkazujete kredit od 6.000,00".
- Reason is required. It goes into the comment, with who cancelled it.
- The credit stays in the list, marked as cancelled, and no longer counts. It can be
  restored if cancelled by mistake.

### History and comments

Every change to a credit is saved in two places, by the backend, in the same request.

**1. In the credit itself.** A credit is a list of changes, and what is left is their
sum. So the history costs nothing extra: it is how the amount is calculated.

- Change types: added, used, refunded, cancelled, and undoing a use or a cancel.
- Each saves the amount, seminar and date, note, who and when.
- Changes are only added, never edited or removed. Undoing adds a new change.

**2. In the company's comment.** One line per change, same style as the existing
"… - PRIJAVA" lines:

```
22.01.2027 - KREDIT IED - dodato 24.000,00 - Marko Marković nije došao na BZR obuka 20.01.2027
15.03.2027 - KREDIT IED - iskorišćeno 18.000,00 - PDV seminar 15.03.2027 - preostalo 6.000,00
10.05.2027 - KREDIT IED - iskorišćeno 6.000,00 - Carine 10.05.2027 - kredit je potrošen
10.05.2027 - KREDIT IED - otkazano 6.000,00 - otkazao ana@… - razlog: …
```

(The last two lines are alternatives.) Refund and undo get a line too.

- The comment is for reading. It is free text that anyone can edit, so if the two
  differ, the credit's own history is right.
- The backend appends the line to the current comment in the database. The browser
  must not send the whole comment back, as it does for "PRIJAVA" today: two people
  working at once would erase each other's line.

## Where staff see it

- **Credits page**, all companies: company, issuer, seminar and date missed, person,
  amount, what is left. Filter by issuer and "has credit left", which is on by default
  and hides used-up and cancelled credits.
  For finding credits; a row opens the company.
  - Yellow notice at the top until question 1 is answered: "Proveriti sa
    knjigovođom: da li je potreban avansni račun kada se novac zadržava za neki
    sledeći seminar?"
- **Company page**, own section: what is left per issuer, each credit and its
  history. Add, use, refund and cancel are done here.
- **Registering someone for a seminar**: a notice that the company has credit, with
  the amount and issuer. Otherwise it would be forgotten at that moment.
- **Invoice form V1**: when the company is loaded, its available credit is shown in
  the "Primalac računa" section, per issuer. No credit: nothing is shown.
  The totals get a deduction, only for a credit of the invoice's issuer and never
  below 0: ukupna naknada (with PDV) 30.000 − kredit 24.000 = za uplatu 6.000.
- **Invoice form V2**: must have it too, place not decided (open question 3).

### Adding a credit by hand

Allowed, on the company page only. It is the only way to enter credits promised
before this existed.

- Same form as from a no-show, only not pre-filled.
- Issuer, amount, seminar and date are required. The seminar is picked from the
  list, or typed if it isn't in the app.
- A note is required: why the company has this credit.
- It is marked "added by hand" in the history and in the comment.

## What else must change, or the numbers go wrong

- **Editing a seminar** must not save its registrations. The form holds an old copy
  and would erase changes made since.
- **Statistics per company and seminar** count every registration. A no-show must
  not count as a participant.
- **Money in the same statistics:** a seminar without a proforma is counted as
  people × price. A transferred person would be counted as paid twice, so leave them out.
  When invoices deduct credit, count the amount to pay, or the same money counts twice.
- **Creating an invoice from a seminar** counts everyone from the company. A
  no-show is left out; a transferred person counts on the new seminar.
- **Certificates** are not offered for a no-show.

## Work, one PR each

- [x] 1. No-show on the registration, plus statistics, invoice creation and certificates.
- [x] 2. Transfer.
- [ ] 3. Credits on the company page: from a no-show, by hand, use, refund,
  cancel. History and comment lines, tested for every change type.
- [ ] 4. Invoice form V1: show the credit and deduct it in the totals.
- [ ] 5. Credits page with the yellow notice, and the notice when registering.
- [ ] 6. After invoices V2 can save proformas: deduct the credit on the proforma
  (30.000 − credit 24.000 = 6.000 to pay) and count that as a use of the credit.

Existing data needs no migration.

## Open questions

1. For the accountant: we keep the money for a later seminar. Is an advance
   invoice (`avansni racun`) needed then?
2. For the accountant or a lawyer: when a credit is cancelled, the company has paid
   and got no seminar. Can we keep the money, and how is it booked? If this depends
   on terms the company accepts when registering, add them to the registration or proforma.
3. Invoices V2: where do we show the company's credit and the deduction? Candidates:
   the company section, the totals panel, or both as in V1.
4. Invoices V1: is the deduction also printed on the document, and does saving the
   invoice record the credit as used? Proposed: printed, and staff record the use on
   the company page.
