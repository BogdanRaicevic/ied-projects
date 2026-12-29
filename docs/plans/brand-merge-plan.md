# One app, one database for all brands — plan

Today: the IED server holds `ied` + `permanent`, the BS server holds `bs`.
Goal: staff see everything in one app.
Numbers come from the backups of 2026-12-28 (audit logs not read). They are
counts from a trial matching script, so expect small shifts on the day.
Open work only. Delete an item when it ships.

## What the data says

- **The databases share no ids at all.** Every match has to be computed. The good
  side: nothing collides, so a record that isn't merged keeps its own id.
- **About 63% of firme are in both, not 90%.** IED has 23,284, BS has 23,572, and
  14,847 BS firme match an IED one. 7,908 look new, 817 are unclear. Expect about
  32,000 firme after the merge.
- **In BS, the `PIB` field of 13,094 firme still holds the matični broj too**
  (`123456789 MB 12345678`); IED has 642. These are leftovers of the migration
  `202409291905_migrate_maticni_broj`: it only looked for `mb:` with a colon, and these
  have none, or a space before it. Without splitting them the matching mostly fails.
  Searching by matični broj misses 13,088 BS firme today.
- **`ID_firma` is not a key.** 20,326 firme share a number, only about 7,150 of those
  share a name. It only helps to confirm a match.
- Matched firme differ a lot: 12,296 of 14,396 have different comments, and BS adds
  about 28,000 people IED doesn't have.

## Decided

- `HARD_BOUNCE` is system-wide: the address is dead for everyone.
- `SUBSCRIBED`, `UNSUBSCRIBED`, `INACTIVE` and `SPAM_COMPLAINT` are per brand.
- **After the merge every brand can email every contact right away.** An email that a
  brand has no status for is `SUBSCRIBED`. No new status is needed. This adds 10,234
  emails for BS and 13,461 for IED and Permanent (hard bounces already left out).
  Someone who left one brand can get the first email from another: of these, 1,609 left
  IED/Permanent and 279 left BS.
- **One brand's status never affects another's.** Until each brand has data of its own,
  statuses stay as they are now. Then each brand starts fresh from its own listmonk (step 6).
- Each brand has its own listmonk. Permanent's is not synced today.
- **Each server is the source of truth for its own brands' invoices:** BS for `bs`, IED for
  `ied` and `permanent`. The three issued on the wrong server were tests and are dropped:
  `bs` predračun 25050001 and 25090001 on IED, `permanent` predračun 26030001 on BS.
- Saved searches get a label, used only for organizing them (step 5). `digitala` is only a
  label, so the digital marketing team's searches don't get in the way of daily calls.
- Audit logs are not merged. They stay in the old databases.

## To decide

1. **What happens to people who are unsubscribed in the app but not in listmonk?** For
   example those imported from Sendy, or set by staff after a phone call. "Everyone else is
   subscribed" would email them again, from the brand they may have left. Recommended: IED
   and BS keep their `UNSUBSCRIBED` and `SPAM_COMPLAINT` and reset only `INACTIVE`. Permanent
   takes everything from its own listmonk, because its statuses are only copies of IED's.
   Decide when the report in step 6 shows how many people this is.
2. **Exception to "data changes only through a migration":** the merge reads two
   databases and writes a third, which the migrator can't do. To revisit before the
   merge script; nothing before it depends on this.

## Prepare (each step is useful without the merge)

### 1. Mailing status per brand

- `email_suppressions`: one row per email **and** brand, unique on both. A hard bounce
  is a row without a brand. Clearing the bounce then brings back each brand's own
  status, which today is lost.
- `firma.mailing_status` and `zaposleni.mailing_status` become one status per brand,
  e.g. `{ ied: "UNSUBSCRIBED", permanent: "SUBSCRIBED" }`: the higher-ranked of the
  brand's row and the bounce. Still written only from `email_suppressions`.
- The form shows one switch per brand in `brendovi`.
- Pretrage: staff choose a brand next to the status filter, and red rows follow it.
  After the merge this is the only thing that differs between brands, so **an export
  requires a brand**, never a default.
- Saved searches that filter by status (51 on each server) store the brand too. The
  migration sets `ied` on the IED server and `bs` on the BS server.
- Migration: copy today's status to every brand of that server, so nothing changes for
  staff on the day. Step 6 replaces the copies.

### 2. Listmonk per brand

- One set of credentials per brand; the nightly sync writes that brand's rows. Hard
  bounces are written without a brand.
- This connects Permanent's listmonk for the first time. Until then the app shows people
  who left Permanent as subscribed. Release it together with step 1, or right after.
- One brand's listmonk failing must not stop the others.

### 3. Brand on old seminari

- One migration for both servers. A server with one brand: all get it (163 in BS).
  Otherwise the brand comes from the seminar's invoices when they agree (198 of 256),
  ignoring the test invoices of a brand from the other server.
- Staff pick the remaining 58 with the existing "bez brenda" filter: 49 have no
  invoice, 9 have invoices from both IED and Permanent.

### 4. Clean the numbers

- New migration that finishes the old one: split `PIB` into `PIB` and `maticni_broj`,
  with or without a colon. Only when both pass their checksum and `maticni_broj` is
  empty or equal; log the rest.
- Same migration: remove the empty objects IED has instead of dates (`created_at` on
  12,414 firme, `updated_at` on 7,093).

### 5. Labels on saved searches

- `pretrage` gets an optional `oznaka`: `ied`, `bs`, `permanent` or `digitala`.
- The list gets five tabs: Sve pretrage, IED, BS, Permanent, Digitala. "Sve pretrage"
  also shows the ones without a label.
- Staff pick the label in the save dialog. It has nothing to do with the brand of the
  mailing filter.
- Saving replaces the whole document, so the label must be sent every time or it is lost.

### 6. Start each brand fresh from its listmonk

- One brand at a time, after step 2: take unsubscribed, blocked and spam from that brand's
  listmonk, and set everyone else to `SUBSCRIBED`. Hard bounces stay system-wide.
- The nightly sync can't do this: it only raises a status, never lowers it.
- **First a report, no changes:** how many people change, from which status to which.
- Check first: the sync reads only listmonk's blocklist. Someone who left a single list
  without being blocklisted is not in it, and would become `SUBSCRIBED`.
- `INACTIVE` is the big group: 34,580 emails on IED and 47,376 on BS, including ones no
  firma has. Email them in batches, because a sudden jump to people who never open can
  send the brand's mail to spam.

## Lookups (šifarnici)

Merge by name, ignoring case and diacritics, then repoint every reference.

| Collection | IED | BS | Same name | Only BS |
|---|---|---|---|---|
| tipovi seminara, veličine, stanja | 30 | 30 | 30 | 0 |
| tipovi firmi | 18 | 16 | 14 | 2 |
| delatnosti | 82 | 59 | 53 | 6 |
| mesta | 872 | 795 | 601 | 194 |
| radna mesta | 96 | 85 | 50 | 35 |

- The matched firme suggest pairs: where BS says "Kać", IED says "Novi Sad, Kać" in 21
  of 22. This gives a clear suggestion for 30 mesta, 9 radna mesta, 4 delatnosti and
  1 tip firme.
- The script writes a list of suggestions, **staff confirm each one**. Some are
  frequent but wrong: "Trgovina Medicina" → "Trgovina" loses detail.
- Not confirmed = added as a new row. Nothing is lost, and Šifarnici can merge it later.
- Mesta: add parents before children, and match a BS parent to its IED one first.
- Radna mesta need the most attention: 35 names, but 8,181 people use them.
- First remove doubles inside IED ("Predstavništvo"/"Predstavnistvo", a phone number
  saved as a radno mesto). No code needed, staff do it in Šifarnici.
- `pretrage`: 38 have the same name in both. Keep both; BS ones without a label get `bs`.

## Firme

First rule that fits wins. PIB and matični broj count only with a valid checksum.

| Rule | BS firme | Action |
|---|---|---|
| PIB or MB + name, email, phone or `ID_firma` | 12,808 | merge |
| Name + email, phone, `ID_firma` or mesto; numbers don't disagree | 1,870 | merge |
| Only PIB or MB agrees | 169 | review |
| Several candidates, or one weak signal | 817 | review |
| Alike, but PIB or MB differs | 454 | keep separate |
| No match | 7,454 | add |

- **Several BS firme can point to one IED firma** (211 cases). Also review: branches
  share a PIB, up to 20 firme in one group. Doubles inside one database are not merged.
- Review is a CSV with both firme side by side, at most about 1,400 rows. **No answer =
  keep separate.** Only 25 of the 817 unclear ones have prijave, so start there.
- The IED id stays. BS references move to it.

| Field | Rule for a merged firma |
|---|---|
| Any field empty (or "nema", "Ne znam") on one side | take the filled one |
| `PIB`, `maticni_broj` | the valid one; two valid and different → review |
| `mesto` | the more precise one ("Beograd, Vračar" over "Beograd"); most of the 3,615 conflicts |
| `e_mail` (1,791 conflicts) | keep IED's, add BS's as a zaposleni without a name, so no address is lost |
| `telefon`, `adresa` | keep IED's, write BS's into the comment |
| `naziv_firme`, `tip_firme`, `delatnost`, `velicina_firme` | keep IED's, list the difference in the report |
| `komentar` | IED's text, then BS's under a "BS:" line; identical lines once |
| `last_contacted` | both lists, by date |

"Newest wins" is not used: mailing updates also change `updated_at`, and thousands of
IED firme have dates saved in a broken format.

**Zaposleni** of a merged firma (49,130 in BS):

- Same email and a similar or missing name → one person (about 13,800).
- Same name, and at most one of them has an email → one person (about 4,900).
- Everything else is kept as two people: same email with a different name (723), same
  name with two emails (1,228), and new people (28,416). A double is easy to delete,
  a wrongly merged person is not.

## Everything else

- **Seminari** (256 + 163) and **računi** (2,053 + 1,706, without the three tests): copy, move `firma_id`,
  `zaposleni_id` and `tipSeminara` to the new ids. The names and amounts stored on
  invoices and prijave don't change.
- 84 prijave point to a zaposleni who was deleted earlier. Copy them as they are.
- **Sequences:** keyed by brand; each brand's come from its own server.
- **Brendovi:** all three, no overlap.
- **Email suppressions:** after step 1 these are just rows of different brands. Bounces
  are joined, and every contact's status is calculated again from the rows.

## Merge script

- Reads both databases, writes only to an **empty** third one and refuses otherwise.
  Running it again means starting from empty. The old databases are the rollback.
- Input: the confirmed lookup list and the reviewed firme. Output: the database and a
  report of every conflict.
- Fails if any check fails:
  - prijave = 3,048 + 2,234 and računi = the sum of both without the three tests
  - every reference that worked before still works
  - every email from both databases still exists
  - **nobody who has a status for a brand loses it**; the number of newly `SUBSCRIBED`
    emails per brand is in the report
- Rehearse on fresh backups until the report is clean and staff have checked about 50
  firme by hand.

## Switching over

1. Both servers on the same release and the same migrations.
2. Everyone has an account in the Clerk app that stays.
3. One evening: stop both apps, take backups, run the merge, start one app.
4. The old BS address redirects to the new one. Old links to BS firme that were merged
   stop working.
5. The old databases stay read-only. Rolling back is only simple until staff start
   entering data in the new app.

## Order

1 → 2 → 6, while 3, 4 and 5 can go any time. Then the lookup list and firma review, the merge
script, rehearsals, switch. Staff can start on the 58 seminari and Šifarnici now.
