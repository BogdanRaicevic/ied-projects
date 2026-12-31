## [1.44.7](https://github.com/BogdanRaicevic/ied-projects/compare/v1.44.6...v1.44.7) (2026-12-31)

### Bug Fixes

* keep dialogs open when a list fails to reload ([61ad172](https://github.com/BogdanRaicevic/ied-projects/commit/61ad172f6369361bf22223e696256d184982c7be))
* reload lists when a page opens or the user returns to the tab ([cd9f43a](https://github.com/BogdanRaicevic/ied-projects/commit/cd9f43a16b8774cd4b41b1cdb978bcf5514a475b))
* show failed loads in the app-wide messages and keep the table page ([c9a3e80](https://github.com/BogdanRaicevic/ied-projects/commit/c9a3e803be11295db42311a8c699e06971d675f5))

## [1.44.6](https://github.com/BogdanRaicevic/ied-projects/compare/v1.44.5...v1.44.6) (2026-12-31)

### Bug Fixes

* filter the audit log by the shown date, drop the seminar date sort on invoices ([67f78a6](https://github.com/BogdanRaicevic/ied-projects/commit/67f78a6dea1938f9d34c6f024177abece6a2d05a))
* keep CSV columns in place when a firma name has a comma ([c0d142e](https://github.com/BogdanRaicevic/ied-projects/commit/c0d142ee12781d9267a94f86aeb301a64b557495))
* keep focus while typing a seminar date ([333be25](https://github.com/BogdanRaicevic/ied-projects/commit/333be256baf58522285ca1a1316102a65e3e6417))
* refuse dates with a two-digit year ([da7cb0e](https://github.com/BogdanRaicevic/ied-projects/commit/da7cb0ef813983071bbc0afd66fe28b893f1b8d8))
* run the backend in Belgrade time so invoice dates don't print a day early ([37bd59b](https://github.com/BogdanRaicevic/ied-projects/commit/37bd59b5d2ceb50a645b129c3cb084f43a2bd74d))
* show dates as dd.MM.yyyy everywhere and quote the Seminari CSV exports ([1cdb60b](https://github.com/BogdanRaicevic/ied-projects/commit/1cdb60bd1435ff664eee016e195e4f82abe05d7c))
* show invoice v2 dates as dd.MM.yyyy ([2499954](https://github.com/BogdanRaicevic/ied-projects/commit/2499954b05ae7505186c8ea99d035efb2c2a2836))
* show seminar dates as dd.MM.yyyy ([e3b5420](https://github.com/BogdanRaicevic/ied-projects/commit/e3b542099e69f7fa620eb5a5dc31989099e6838e))
* show the seminar date filters as dd.MM.yyyy ([123e3a9](https://github.com/BogdanRaicevic/ied-projects/commit/123e3a934277313b07db0327c01b0c2d202bd7b9))
* sort a firma's seminari by date, not by text ([fb6ef9c](https://github.com/BogdanRaicevic/ied-projects/commit/fb6ef9c95a6778b2c8ae445d69876f49d60f7710))

## [1.44.5](https://github.com/BogdanRaicevic/ied-projects/compare/v1.44.4...v1.44.5) (2026-12-30)

### Bug Fixes

* reject invalid page sizes and tip seminara ids in seminar searches ([e5d9d2c](https://github.com/BogdanRaicevic/ied-projects/commit/e5d9d2c13a9d4f29fdbdfc3c3e292b06b2fd92f0))

## [1.44.4](https://github.com/BogdanRaicevic/ied-projects/compare/v1.44.3...v1.44.4) (2026-12-30)

### Bug Fixes

* leave missing names and emails empty in the seminar CSV ([f12e11f](https://github.com/BogdanRaicevic/ied-projects/commit/f12e11f56191869154e2c6df725388de871e2378))

## [1.44.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.44.2...v1.44.3) (2026-12-30)

### Bug Fixes

* show the email warning only for the email it belongs to ([e4af77b](https://github.com/BogdanRaicevic/ied-projects/commit/e4af77ba337f3fcb1dd0c35f076e3fe973212319))

## [1.44.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.44.1...v1.44.2) (2026-12-30)

### Bug Fixes

* show red line for unsubed or blocked zaposleni ([2334fab](https://github.com/BogdanRaicevic/ied-projects/commit/2334fabf8edcb1cfbef2fe30eb0ee59a42132bf0))

## [1.44.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.44.0...v1.44.1) (2026-12-29)

### Bug Fixes

* conditional overwrite bug ([96f8848](https://github.com/BogdanRaicevic/ied-projects/commit/96f88480a6a9aa7cb747c2f46920c1fff3b78127))

## [1.44.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.43.0...v1.44.0) (2026-12-28)

### Features

* confirm moving an attendee to a seminar of another brend ([b841355](https://github.com/BogdanRaicevic/ied-projects/commit/b84135521b7d306a144968ff86879a4c1705a158))
* preselect the seminar brend on v1 invoices ([9db0936](https://github.com/BogdanRaicevic/ied-projects/commit/9db09367364fa939ff99cc12d19eeb7e5904ba07))
* preselect the seminar brend on v2 invoices ([fe49c5a](https://github.com/BogdanRaicevic/ied-projects/commit/fe49c5a743f1071eb05d6105927af271024b055b))
* require a brend on every seminar ([e1f3f51](https://github.com/BogdanRaicevic/ied-projects/commit/e1f3f51e09be73f837f2266dc6a5f948abdb3b33))
* show and filter seminari by brend ([f52cfc4](https://github.com/BogdanRaicevic/ied-projects/commit/f52cfc4a0a10b04d5483bdc644a75668a1978064))
* take the certificate brend from the seminar ([674ba30](https://github.com/BogdanRaicevic/ied-projects/commit/674ba304939ed9dde1f6fd5b0f1552518228375b))

## [1.43.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.42.0...v1.43.0) (2026-12-28)

### Features

* allow delatnosti to have parents and children ([4da2782](https://github.com/BogdanRaicevic/ied-projects/commit/4da27829570c36b7263f153403f7cbec2d86a564))
* make Radna Mesta have parents and children ([766cb20](https://github.com/BogdanRaicevic/ied-projects/commit/766cb20be7be506ecd4142232deaaea714998f40))
* paint red unsubed and spammed rows ([57050b7](https://github.com/BogdanRaicevic/ied-projects/commit/57050b735cff78de114f1e2f6cefc7ef42d55896))
* standardize picker fields ([da226bc](https://github.com/BogdanRaicevic/ied-projects/commit/da226bc9432acbffbf14a74ea98cbc29b4dc66cf))

### Bug Fixes

* send only changed fields when editing radno mesto and delatnost ([740b747](https://github.com/BogdanRaicevic/ied-projects/commit/740b7473454343398587b11db5d3b41df820ad69))

## [1.42.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.41.0...v1.42.0) (2026-12-27)

### Features

* **ied-fe:** add a seminar page with editing, earnings charts and prijave ([3bc9dea](https://github.com/BogdanRaicevic/ied-projects/commit/3bc9dea2b62769fcf77ed546bb36595b9aaf215b))
* **ied-fe:** create a seminar at /seminar and show a not-found page for missing records ([76297c1](https://github.com/BogdanRaicevic/ied-projects/commit/76297c1c1833a40e1290527aecd28fd26cb5a0e3))
* **ied-fe:** search seminari and firme as the filters change ([3e8b218](https://github.com/BogdanRaicevic/ied-projects/commit/3e8b218718ebcc6045d5dc8b48e0a96410363abe))
* **ied-fe:** show seminar actions as buttons and align the seminar form ([06d20b0](https://github.com/BogdanRaicevic/ied-projects/commit/06d20b045067514704047381548d958f591fbf18))
* **ied-fe:** show seminar actions as buttons on the seminar page ([5aa6ea8](https://github.com/BogdanRaicevic/ied-projects/commit/5aa6ea821d4bc6d03e7f6ddfe433d81fb9d21ce7))

### Bug Fixes

* **ied-fe:** lock the seminar form while saving and show the saved tip seminara ([1098f66](https://github.com/BogdanRaicevic/ied-projects/commit/1098f667c8b5955ac8809c7dca8ad32498d5fb9f))
* **ied-fe:** start the firma report from the first recorded seminar ([59ad18f](https://github.com/BogdanRaicevic/ied-projects/commit/59ad18f3cc3940e5373f5ab2ccd6591120c28ee0))
* reload seminari on return to the tab and keep open rows in place ([d186169](https://github.com/BogdanRaicevic/ied-projects/commit/d1861690eac1d07a51b59e377326606d5aa54f87))

## [1.41.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.40.0...v1.41.0) (2026-12-26)

### Features

* **ied-fe:** start pretraga with no default filters ([69659d8](https://github.com/BogdanRaicevic/ied-projects/commit/69659d83a66c5998dfba226010da0fd81d9195a9))
* mark firma rows with red when they are unsubscribed and email exist ([133c3ac](https://github.com/BogdanRaicevic/ied-projects/commit/133c3acb386027aad4c07a3a108c88b6a2927c5b))

## [1.40.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.39.1...v1.40.0) (2026-12-25)

### Features

* show the result of every action in stacked app-wide messages ([49de9b8](https://github.com/BogdanRaicevic/ied-projects/commit/49de9b846fdf575bda8716f480f9e90af8ee9f2b))

### Bug Fixes

* make messages readable by screen readers in dialogs ([6e66824](https://github.com/BogdanRaicevic/ied-projects/commit/6e66824607049004d824e13b6e53ed46eb7f469d))
* refactor errors to one status and message format ([0700e46](https://github.com/BogdanRaicevic/ied-projects/commit/0700e46704ebd58efabe0ce6a6076662cdede985))

## [1.39.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.39.0...v1.39.1) (2026-12-25)

### Bug Fixes

* block the pretrage export until the table shows the current filters ([437f4b9](https://github.com/BogdanRaicevic/ied-projects/commit/437f4b9c15938d191443ac08fec776c423df7db8))
* keep one copy of the pretrage filters and search without a button ([ddb10a1](https://github.com/BogdanRaicevic/ied-projects/commit/ddb10a1965dd9147cdd16ef9652a392036c6f726))
* save a firma without its zaposleni and send only changed fields ([434cd34](https://github.com/BogdanRaicevic/ied-projects/commit/434cd34ca81291a644878dc6e496b8b632c8c279))
* send only the changed fields when editing a seminar ([ceef5d7](https://github.com/BogdanRaicevic/ied-projects/commit/ceef5d76490a0b4ee563f59bf1b9ea3b2995aa80))
* send only the changed fields when editing a zaposleni ([c7d8e8e](https://github.com/BogdanRaicevic/ied-projects/commit/c7d8e8e3a4b01c8d901f38d9bbe8cd1f21587d7e))

## [1.39.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.38.5...v1.39.0) (2026-12-24)

### Features

* add a zaposleni tab with seminar prijava to pretrage ([13d2bd8](https://github.com/BogdanRaicevic/ied-projects/commit/13d2bd846afbe4b289403a6a48265c422b15a00f))
* add zaposleni search across all firme ([13b3638](https://github.com/BogdanRaicevic/ied-projects/commit/13b36389c226c4b60d31197872404c35ed0a177a))

### Bug Fixes

* address review comments on the zaposleni tab ([df06466](https://github.com/BogdanRaicevic/ied-projects/commit/df064665068c4dba61ce5088487310349a5135e0))
* keep new komentar lines when saving from an outdated tab ([cb7f3c1](https://github.com/BogdanRaicevic/ied-projects/commit/cb7f3c1c44f2bb100b247ea82fc3b4aa36b06944))
* keep the firma form when a reload fails and stop duplicated komentar text ([0153c9e](https://github.com/BogdanRaicevic/ied-projects/commit/0153c9eaf5ef2098dd177c8bc179149fd3d9329e))
* keep the firme page after a tab switch and hide missing names ([63ba7d0](https://github.com/BogdanRaicevic/ied-projects/commit/63ba7d06939801d5c08972f1f8f58a5c84a220d0))
* keep typed text when saving a firma fails ([725ed4b](https://github.com/BogdanRaicevic/ied-projects/commit/725ed4bab92d8252916d06ede3259230b1817950))
* keep unsaved firma changes when a zaposleni is saved ([8214ab7](https://github.com/BogdanRaicevic/ied-projects/commit/8214ab755d0efc5103d50960688b70cae57c7d4e))

## [1.38.5](https://github.com/BogdanRaicevic/ied-projects/compare/v1.38.4...v1.38.5) (2026-12-23)

### Bug Fixes

* limit komentar height in pretrage and show the newest first in view ([84b9192](https://github.com/BogdanRaicevic/ied-projects/commit/84b919262ae15e3fdfdd8d83353d4c830d320e8f))

## [1.38.4](https://github.com/BogdanRaicevic/ied-projects/compare/v1.38.3...v1.38.4) (2026-12-23)

### Bug Fixes

* explain refused transfers, deletes and CSV uploads instead of failing with a 500 ([f361915](https://github.com/BogdanRaicevic/ied-projects/commit/f3619159ecd93e48e34e77b76e06a55ed2880ca5))
* save over a deleted pretraga under a new id ([be908be](https://github.com/BogdanRaicevic/ied-projects/commit/be908be080f6413c4d38e8bf736f722378d2f16f))

## [1.38.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.38.2...v1.38.3) (2026-12-23)

### Bug Fixes

* exit when MongoDB is down at startup so pm2 restarts the server ([5e2dd2f](https://github.com/BogdanRaicevic/ied-projects/commit/5e2dd2fe496aa2eb9a1d6bc6126618c29c995434))
* report a failed nightly backup to Sentry ([efc25c6](https://github.com/BogdanRaicevic/ied-projects/commit/efc25c639619d5d993cdeb1537986a294df8b964))

## [1.38.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.38.1...v1.38.2) (2026-12-23)

### Bug Fixes

* show every company and seminar once when paging ([da3e563](https://github.com/BogdanRaicevic/ied-projects/commit/da3e563d5e3f8aa9eb853b27cda8777875519b3b))

## [1.38.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.38.0...v1.38.1) (2026-12-23)

### Bug Fixes

* keep a colleague's comment when a prijava is deleted or transferred ([94120d2](https://github.com/BogdanRaicevic/ied-projects/commit/94120d2bbfb99a7788b4c8647b022a8778faecbd))

## [1.38.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.37.0...v1.38.0) (2026-12-23)

### Features

* ignore diacritics in every search ([c4d7ceb](https://github.com/BogdanRaicevic/ied-projects/commit/c4d7ceb3477ef7a57aec890cd000a9311c37bf76))

### Bug Fixes

* export only zaposleni that match the name and email filters ([c9e35bc](https://github.com/BogdanRaicevic/ied-projects/commit/c9e35bcc5b997c713ad8975efd8b6d4f27aba9d9))
* filter the company/seminar report by radno mesto ([0e644d2](https://github.com/BogdanRaicevic/ied-projects/commit/0e644d2fbc85422dd588b9f0e076dc62d2e46e8b))
* offer every seminar in the pretrage filter ([85a9854](https://github.com/BogdanRaicevic/ied-projects/commit/85a98543fbc977a1d9caf23b2dc2bf72f3109fdc))

## [1.37.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.36.0...v1.37.0) (2026-12-23)

### Features

* transfer a no-show to another seminar ([246409e](https://github.com/BogdanRaicevic/ied-projects/commit/246409eab4ff8362b8bd9dd845fb009110744004))

### Bug Fixes

* add prijava comment on the backend so it keeps other people's comments ([5144218](https://github.com/BogdanRaicevic/ied-projects/commit/5144218b97fcf1365efbbe19d8e596707759bfc8))
* append the kontakt comment on the backend ([58b4d3e](https://github.com/BogdanRaicevic/ied-projects/commit/58b4d3e07720b8337cda21197245b06485a7bca0))
* invoice everyone who is not a no-show ([9e866a2](https://github.com/BogdanRaicevic/ied-projects/commit/9e866a2bb8f6c453bd030487d231a7ff6f1de198))
* replace prijava comment on transfer and group seminar table by firma id ([a7246f9](https://github.com/BogdanRaicevic/ied-projects/commit/a7246f95c45be70ddf8ce0d983c0d2afe5b7cae1))
* show number or noShow people in the seminar table ([fd4bfa4](https://github.com/BogdanRaicevic/ied-projects/commit/fd4bfa48aff14b71c1c083795425a19d93a09858))

## [1.36.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.35.0...v1.36.0) (2026-12-22)

### Features

* mark a prijava as no-show ([1212f50](https://github.com/BogdanRaicevic/ied-projects/commit/1212f5034c573a046c27c1aaa94e4980d32bec50))

## [1.35.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.34.0...v1.35.0) (2026-12-20)

### Features

* **be:** add, edit and delete mesta in the hierarchy ([5fe69f7](https://github.com/BogdanRaicevic/ied-projects/commit/5fe69f73e00662ef150c0431e7f6e09c0bcf408f))
* **fe:** Šifarnici tab to add, edit and delete mesta ([26e06ae](https://github.com/BogdanRaicevic/ied-projects/commit/26e06ae38b7afad7686bf6ddcea6d320a76c725f))
* read and write firma mesto by id only ([7c6f81f](https://github.com/BogdanRaicevic/ied-projects/commit/7c6f81fc00f42043875fbf5f71b95414c42ff510))

### Bug Fixes

* **migrator:** merge case-duplicate mesta and delete blank rows ([cf8735b](https://github.com/BogdanRaicevic/ied-projects/commit/cf8735bc923f1146e63a03ee40bc6b459e390aef))
* reject a mesto as its own parent and trim mesta names in the migration ([081866a](https://github.com/BogdanRaicevic/ied-projects/commit/081866af5c31d42218350415c87b5437b08844b2))

## [1.34.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.33.0...v1.34.0) (2026-12-20)

### Features

* **be:** add, rename and delete delatnost ([f7cc8e0](https://github.com/BogdanRaicevic/ied-projects/commit/f7cc8e05baed5905a81ff83f9e859b78e186c170))
* **be:** store and query delatnost by ObjectId ([e598486](https://github.com/BogdanRaicevic/ied-projects/commit/e598486abbc10f26e258467dceb2679182d5ca0d))
* **fe:** select and show delatnost by id ([2ffedf5](https://github.com/BogdanRaicevic/ied-projects/commit/2ffedf5d51de30902e8cf619ae51ac2997e673a0))
* **fe:** Šifarnici tab to add, rename and delete delatnost ([f53aae6](https://github.com/BogdanRaicevic/ied-projects/commit/f53aae672525c380d7ba8142d6c9fa9175e2bb2b))
* **migrator:** store delatnost as ObjectId in firme and pretrage ([7d8ffa0](https://github.com/BogdanRaicevic/ied-projects/commit/7d8ffa0d8061226518a4a30e57cc47218c6a2856))

## [1.33.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.32.0...v1.33.0) (2026-12-20)

### Features

* **api:** update routes to remove '/all' suffix for mesta, radna mesta, and tip seminara ([42100ac](https://github.com/BogdanRaicevic/ied-projects/commit/42100ac70f37016ce12fbeac18baa10e80f0f9da))
* **be:** add, rename and delete tip seminara with "nema" fallback ([dd49902](https://github.com/BogdanRaicevic/ied-projects/commit/dd4990295282cc604f183d61ab928fa618bd1b6e))
* **fe:** Šifarnici tab to add, rename and delete tip seminara ([4e9f1b6](https://github.com/BogdanRaicevic/ied-projects/commit/4e9f1b6fc2489fc112e41c9082044a31532025e3))
* **migrator:** move seminari without tip seminara to "nema" ([88522c6](https://github.com/BogdanRaicevic/ied-projects/commit/88522c64685366e70d332318c0e83fef8ba3e45f))

## [1.32.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.31.0...v1.32.0) (2026-12-20)

### Features

* **be:** add, rename and delete tip firme ([e794ce1](https://github.com/BogdanRaicevic/ied-projects/commit/e794ce107f5ab30c1f1d74aa2de2b19d45dcb37e))
* **be:** store and query tip firme by ObjectId ([50e0a10](https://github.com/BogdanRaicevic/ied-projects/commit/50e0a1025f8ac923229273880610960c66ed3fac))
* **fe:** select and show tip firme by id ([e2671de](https://github.com/BogdanRaicevic/ied-projects/commit/e2671de1ddfe6f60044e87ec53ffc68c6683b2ad))
* **fe:** Šifarnici tab to add, rename and delete tip firme ([5247985](https://github.com/BogdanRaicevic/ied-projects/commit/52479859f9cbb32a8108ab981a4204bc8957bf6e))
* **migrator:** store tip firme as ObjectId in firme and pretrage ([ea556f8](https://github.com/BogdanRaicevic/ied-projects/commit/ea556f8c9e697e0a7d83bb135284aad0fbaa597b))
* update pnpm workspace configuration and add .gitignore for skills ([61aa59e](https://github.com/BogdanRaicevic/ied-projects/commit/61aa59eff49427387c001a5bf277016ee8579f5d))

### Bug Fixes

* **be:** improve zamena validation to reject itself as zamena when id is upper case ([d312aee](https://github.com/BogdanRaicevic/ied-projects/commit/d312aee41ffb251e8012a041c42190ee247478fc))

## [1.31.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.30.0...v1.31.0) (2026-12-20)

### Features

* **be:** store and query radno mesto by ObjectId ([b355ffc](https://github.com/BogdanRaicevic/ied-projects/commit/b355ffce42f260ee6474d100a8a00388d6e94076))
* **fe:** select and show radno mesto by id ([f188c0b](https://github.com/BogdanRaicevic/ied-projects/commit/f188c0b9078dcc7cdf6b2f85c5271f1691618d77))
* implement zObjectId validation and update schemas for radna mesta ([d09afb1](https://github.com/BogdanRaicevic/ied-projects/commit/d09afb140108acf6dd5e8acf6392d075437e9b4f))
* **migrator:** store radno mesto as ObjectId in firme and pretrage ([b24db93](https://github.com/BogdanRaicevic/ied-projects/commit/b24db93f8eb54d978382599f9a459fd62addc93b))

### Bug Fixes

* **be:** store fallback when a zaposleni's radno mesto no longer exists ([6fd72c5](https://github.com/BogdanRaicevic/ied-projects/commit/6fd72c5f3b3e790c8c25fe87fcb3d5927e0634b7))
* reject radno mesto names in search, reset stale stored filters ([bd0f1d4](https://github.com/BogdanRaicevic/ied-projects/commit/bd0f1d49b81f8035407b94130850fddfd141554f))

## [1.30.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.29.0...v1.30.0) (2026-12-19)

### Features

* add Šifarnici page with placeholder per lookup ([3d9f641](https://github.com/BogdanRaicevic/ied-projects/commit/3d9f6411d1224c90564e6e93b15c066404ba48cc))
* **be:** radno mesto create, rename, delete with zamena ([94ce309](https://github.com/BogdanRaicevic/ied-projects/commit/94ce3097d28531d9615385dbc821cfe6c5db9b4d))
* **fe:** delete radno mesto with zamena or fallback ([bd06403](https://github.com/BogdanRaicevic/ied-projects/commit/bd0640300e435d7f88351355a9087a5d89eb8e6f))
* **fe:** radno mesto table with add and rename ([9fb6860](https://github.com/BogdanRaicevic/ied-projects/commit/9fb68607460c20706044fd530df03f6899c11709))
* **shared:** validate radno mesto name ([a184d81](https://github.com/BogdanRaicevic/ied-projects/commit/a184d8181701e4f52e6a75c973fdfcd563fe7d1e))

### Bug Fixes

* **be:** keep saved pretrage when radno mesto is saved unchanged ([0562afa](https://github.com/BogdanRaicevic/ied-projects/commit/0562afacd45fb91cea91e874f33665a90cca8096))
* reject unknown keys on radno mesto delete, rename replacement to zamenaId ([610905e](https://github.com/BogdanRaicevic/ied-projects/commit/610905e212930b104437865f2280fe4e5781ea3a))

## [1.29.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.28.3...v1.29.0) (2026-12-19)

### Features

* add impeccable configuration files for personal consent and hook cache ([eb45ddc](https://github.com/BogdanRaicevic/ied-projects/commit/eb45ddce2e6a3f38613f1f98e6c2e5ca029030eb))
* add migration for setting tip and parent for mesta entries ([140f48d](https://github.com/BogdanRaicevic/ied-projects/commit/140f48dfea523740dc571c04a97f822306251aa6))
* implement expandMesta function and update firma query to include descendants ([2bac54d](https://github.com/BogdanRaicevic/ied-projects/commit/2bac54d424dbabafd88dd10e372d3b5621b506bf))
* implement mesta hierarchy with MESTO_TIP constant and schema updates ([87eb531](https://github.com/BogdanRaicevic/ied-projects/commit/87eb5319a0fbfaa043ca42fd8b38ce52805ba4ad))
* make mesta have a hierarchy and implement picker ([26bb096](https://github.com/BogdanRaicevic/ied-projects/commit/26bb096456263219669df1afacc392c9904280e5))

### Bug Fixes

* **ied-be:** keep ZodErrors out of Sentry's express integration ([1fca604](https://github.com/BogdanRaicevic/ied-projects/commit/1fca6049023a84fee4a134a0fc3a392667356086))

## [1.28.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.28.2...v1.28.3) (2026-12-11)

### Bug Fixes

* **ied-be:** exclude negated radno mesto from zaposleni export ([b0abfcc](https://github.com/BogdanRaicevic/ied-projects/commit/b0abfcccc7d47de6c0db373e66e1b7b9e1bcca7f))

## [1.28.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.28.1...v1.28.2) (2026-12-03)

### Bug Fixes

* update certificate date formatting and add tests for seminar date formatting ([a9ba7e0](https://github.com/BogdanRaicevic/ied-projects/commit/a9ba7e087c942735b0c6f197e6de8c0e05c9acc9))

## [1.28.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.28.0...v1.28.1) (2026-11-30)

### Bug Fixes

* remove deprecated mongoose property ([67d1b1b](https://github.com/BogdanRaicevic/ied-projects/commit/67d1b1bb865f7815ff3958b9b6e62eb665a2957a))

## [1.28.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.27.1...v1.28.0) (2026-11-22)

### Features

* **be:** pull bounces, unsubscribes and spam reports from listmonk ([b6fa5db](https://github.com/BogdanRaicevic/ied-projects/commit/b6fa5dbccc27e91ccf930bad2faec4bb6ed6d3b3))
* **be:** run the listmonk sync nightly and on demand ([37e7814](https://github.com/BogdanRaicevic/ied-projects/commit/37e78142b695f20a3910408f663c9d21ef753408))

### Bug Fixes

* **be:** mirror listmonk's current blocklist instead of its history ([f692912](https://github.com/BogdanRaicevic/ied-projects/commit/f692912dfbb143aa56163fee522d6d9ae79901b4))

## [1.27.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.27.0...v1.27.1) (2026-11-18)

### Bug Fixes

* **ied-be:** update Sentry configuration to enhance data privacy ([969ef10](https://github.com/BogdanRaicevic/ied-projects/commit/969ef10772f83d3eba523f111c841b3c6b7694f8))

## [1.27.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.26.5...v1.27.0) (2026-11-17)

### Features

* add GitHub Actions workflow for deploying to VPS and deployment script ([7e1b9ce](https://github.com/BogdanRaicevic/ied-projects/commit/7e1b9ce1be8f235c7343fe36e81e4dad7f7f305f))
* add INACTIVE mailing status, make only spam permanent ([bc7b65e](https://github.com/BogdanRaicevic/ied-projects/commit/bc7b65ecf6fea8b9a0b8f5f8c9af75db8792b090))
* add linter configuration and update dependencies across multiple packages ([e3d534e](https://github.com/BogdanRaicevic/ied-projects/commit/e3d534ebb54d8f8b3a870ddbbdcbe616d7235846))
* Allow for name change on individual certificates ([df0cc6e](https://github.com/BogdanRaicevic/ied-projects/commit/df0cc6ecde3cd6fb0108f31e881e333d2c43bddf))
* enhance email suppression logic to handle permanent reasons and improve removal response ([034f738](https://github.com/BogdanRaicevic/ied-projects/commit/034f7383d54e294b251d25330c48f0bd3e2d2dda))
* **ied-be:** derive mailing_status from the email on firma/zaposleni writes ([249be37](https://github.com/BogdanRaicevic/ied-projects/commit/249be37f7204c78b512eec48d6605ac815a605ae))
* **ied-be:** import an email-only CSV as INACTIVE, block staff-set spam ([b80e874](https://github.com/BogdanRaicevic/ied-projects/commit/b80e874d6ba035bbb786470215e5fbe20ec41551))
* **ied-be:** suppression service writes mailing_status ([115f9f0](https://github.com/BogdanRaicevic/ied-projects/commit/115f9f0aa24bd9c0213234ff1b794904dcedfb0d))
* **ied-fe:** integrate @base-ui/react NumberField and update input handling ([7e2226d](https://github.com/BogdanRaicevic/ied-projects/commit/7e2226d0bdf61cf0877b26cefc81e4a6096a04c1))
* **ied-fe:** mailing switch and forms use mailing_status ([7dc8473](https://github.com/BogdanRaicevic/ied-projects/commit/7dc8473d563f009fd11e0e47dc3cd1cd2fa5e36b))
* **ied-fe:** mailing_status dropdowns in search ([8db4c25](https://github.com/BogdanRaicevic/ied-projects/commit/8db4c253089aa5bd7ddd139483b81059a00812b2))
* **ied-fe:** show mailing status as a chip, switch only when it can change ([c7f5a00](https://github.com/BogdanRaicevic/ied-projects/commit/c7f5a003b989fddd2baedc94232fd1065d262569))
* **ied-shared:** add mailing_status states ([da00891](https://github.com/BogdanRaicevic/ied-projects/commit/da008911f3ac5e4c30f9b11352fc2c24faec4221))
* implement data redaction for sensitive information in Sentry events ([e1517bb](https://github.com/BogdanRaicevic/ied-projects/commit/e1517bb54c18d7d0bf8db0cdcf6752004d978efb))
* **mongo-migrator:** migrate prijavljeni to mailing_status ([c81ba47](https://github.com/BogdanRaicevic/ied-projects/commit/c81ba4789651badeb4d25d0738b2bedce9aef478))

### Bug Fixes

* add pnpm catalog and update typescript to v7 ([ea08302](https://github.com/BogdanRaicevic/ied-projects/commit/ea083028b772d7eb7894f0ef70c9798461971df9))
* align NumberFiled definition with docs, removing bug prohibiting input into number filed ([bdcace2](https://github.com/BogdanRaicevic/ied-projects/commit/bdcace21148c5dec82cbe8a0db63e93255e17525))
* align scripts with vps states ([5051728](https://github.com/BogdanRaicevic/ied-projects/commit/505172824dd3bac3694cf476bcc4468f9f746a31))
* config files ([1b61c0b](https://github.com/BogdanRaicevic/ied-projects/commit/1b61c0b4faf28b917deac78bf9051cb1413e56c6))
* deploy latest branch commit and re-register pm2 apps from scratch ([3e2dbaa](https://github.com/BogdanRaicevic/ied-projects/commit/3e2dbaab0d89d339066fd26665b8d97b504aaea1))
* enhance deployment process by stopping PM2 before updates and ensuring migrations are run ([81d3e0b](https://github.com/BogdanRaicevic/ied-projects/commit/81d3e0bb6ed69551a90490cb7a447f0ef3b55374))
* Enhance deployment scripts to ensure proper pnpm execution and improve Node version management ([b940ffe](https://github.com/BogdanRaicevic/ied-projects/commit/b940ffe6460d822363b2bb1776ef0b58d0c8441f))
* force conventional-changelog-writer 9 for release notes ([e526cbf](https://github.com/BogdanRaicevic/ied-projects/commit/e526cbf6d0fdb1a5e17faa36ffa6cdb23a297cd4))
* hide secret data when working with AWS ([7b49393](https://github.com/BogdanRaicevic/ied-projects/commit/7b49393f9ccb0c07a75a55a39dea6b2ad4300caa))
* **ied-be:** answer errors as JSON and log them with their request ([cc9e13f](https://github.com/BogdanRaicevic/ied-projects/commit/cc9e13f529fc6192cc00fc2b73e6b88c09eaaec7))
* **ied-be:** clear emails case-insensitively ([ddaccbd](https://github.com/BogdanRaicevic/ied-projects/commit/ddaccbde93d74df7b07e618d3f8ffe2a8559bd37))
* **ied-be:** correct status codes on update, delete and not-found responses ([90f3cae](https://github.com/BogdanRaicevic/ied-projects/commit/90f3caefcf5bdf883555f5c75caa20e0dadf454d))
* **ied-be:** deleteEmails resets mailing_status to SUBSCRIBED ([b7d6e60](https://github.com/BogdanRaicevic/ied-projects/commit/b7d6e60ecbcdb4541723f03179b4526a80671120))
* **ied-be:** each export applies only its own mailing status filter ([b5ebcad](https://github.com/BogdanRaicevic/ied-projects/commit/b5ebcadb7ce15f79e1ded224eb73a4be2e69b21c))
* **ied-be:** keep user input out of console format strings ([470a99f](https://github.com/BogdanRaicevic/ied-projects/commit/470a99fd3c3ab52cde4bd81a8e0cef14fea89519))
* **ied-be:** keep Zod validation errors out of Sentry ([7291330](https://github.com/BogdanRaicevic/ied-projects/commit/72913301034828d1a50dc3083c0346056aba1256))
* **ied-be:** let route errors reach Sentry instead of answering 500 inline ([6a08e49](https://github.com/BogdanRaicevic/ied-projects/commit/6a08e49c4f698f9da2aac5b0b30fb465027a7523))
* **ied-be:** normalize suppression status lookups ([94b957a](https://github.com/BogdanRaicevic/ied-projects/commit/94b957ac867cab7decddf4257e12f9ea3249048e))
* **ied-be:** redact request bodies sent to Sentry ([fc3ad3f](https://github.com/BogdanRaicevic/ied-projects/commit/fc3ad3f7b64d11a3317cb5274fddca6aa7443733))
* **ied-be:** validate the POST /racuni/search body ([d825924](https://github.com/BogdanRaicevic/ied-projects/commit/d8259246ac2c68f4ee4434c16125ea1c2dcc0253))
* **ied-be:** zaposleni status exemption only looks at matching zaposleni ([581b2d2](https://github.com/BogdanRaicevic/ied-projects/commit/581b2d25a779f3ccf6372d1765f0b281a6d2b859))
* **ied-fe:** enhance dialog behavior and data fetching logic ([034ed09](https://github.com/BogdanRaicevic/ied-projects/commit/034ed09884f35087b64e8147f7d4d8f57b5c38d3))
* **ied-fe:** refresh firma cache after suppression changes ([afdaeec](https://github.com/BogdanRaicevic/ied-projects/commit/afdaeec8b12207e0ce0f2038ed9a5760f1812d96))
* **ied-fe:** replace hand-rolled dialog and fetch state with TanStack Query ([e08aff8](https://github.com/BogdanRaicevic/ied-projects/commit/e08aff8b0f3eda21879127b9941fbc9906ff9c13))
* **ied-fe:** stop racuni v2 number fields coercing empty input to 0 ([4ab3e1b](https://github.com/BogdanRaicevic/ied-projects/commit/4ab3e1bfa8f113cc1e09e703141614f82e6072d3))
* **ied-fe:** stop seminar price fields coercing empty input to 0 ([78025a2](https://github.com/BogdanRaicevic/ied-projects/commit/78025a2f3d85bcdb6ba1aa43a1c751e21b3b9be3))
* improve email suppression removal logic to handle legacy unsubscribed contacts and prevent deletion of permanent entries ([e45feff](https://github.com/BogdanRaicevic/ied-projects/commit/e45feff6c1bbecd54d7eb06379f0566c36dae852))
* Improve name splitting logic in getCertificateWarning function ([24df068](https://github.com/BogdanRaicevic/ied-projects/commit/24df0688285a9b7f4ee7e1b5bd80b90183a42d8b))
* Improve Node version management in deployment scripts and ensure pnpm installation aligns with package.json ([cac5854](https://github.com/BogdanRaicevic/ied-projects/commit/cac5854a3dd504c8417256731125c4c7f2ab518f))
* improve type safety in firma service and enhance seminar aggregation structure ([e6891d5](https://github.com/BogdanRaicevic/ied-projects/commit/e6891d5540c299999381772e1bef6b75f278f79f))
* minor fixes ([9c7174c](https://github.com/BogdanRaicevic/ied-projects/commit/9c7174cd037f414ccf0f192c0dcf95d5b85c5504))
* page size cap on firma.routes ([5c81bf6](https://github.com/BogdanRaicevic/ied-projects/commit/5c81bf627d3b0f67df374968eba4b71325eeccf2))
* remove mysql code ([c4b0c2b](https://github.com/BogdanRaicevic/ied-projects/commit/c4b0c2bec7db029acc395c41c9bd5142467b93c4))
* search for evidencija because dates were not being parsed ([9e7f7ae](https://github.com/BogdanRaicevic/ied-projects/commit/9e7f7ae8376cef39bfd6d4c8406fbfcb3bce61b7))
* tighten number field edge cases and document NumberField ([f72f3fb](https://github.com/BogdanRaicevic/ied-projects/commit/f72f3fbd71c896ee48a9b1f8efd873b465c5e14b))
* Update deployment script to ensure proper pnpm installation and refresh pm2 service on Node version changes ([6c33b7f](https://github.com/BogdanRaicevic/ied-projects/commit/6c33b7f55ad4dbefaa00893f7749afb5a22a481b))
* update nvmrc version ([d751241](https://github.com/BogdanRaicevic/ied-projects/commit/d7512410dfee7253e2875d0fd56695d67c543720))
* update type definition for seminar retrieval to ensure correct typing of prijave ([9f01649](https://github.com/BogdanRaicevic/ied-projects/commit/9f016499d150dd06259339355e4b60a48a17fdea))
* validate input for generateCertificatesZipBuffer to ensure an array of certificates is provided ([4c11111](https://github.com/BogdanRaicevic/ied-projects/commit/4c111110523a446fcb59b562ffe9165b89cd50d4))

## [1.26.5](https://github.com/BogdanRaicevic/ied-projects/compare/v1.26.4...v1.26.5) (2026-08-23)

## [1.26.4](https://github.com/BogdanRaicevic/ied-projects/compare/v1.26.3...v1.26.4) (2026-08-23)

## [1.26.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.26.2...v1.26.3) (2026-08-22)

## [1.26.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.26.1...v1.26.2) (2026-08-22)

## [1.26.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.26.0...v1.26.1) (2026-07-02)

### Bug Fixes

* add fallow rc file ([74e0a4b](https://github.com/BogdanRaicevic/ied-projects/commit/74e0a4bd29cf0e6c4522f312af776e4c777939b0))

## [1.26.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.25.0...v1.26.0) (2026-07-02)

### Features

* add and display multiple dates ([86e428c](https://github.com/BogdanRaicevic/ied-projects/commit/86e428c4861f94bba4e19b308821e6c263f1806e))
* add datumi to seminar model ([27795c3](https://github.com/BogdanRaicevic/ied-projects/commit/27795c3778237e3f54be57732700901a3323011d))
* mange seminar search ([79b9b42](https://github.com/BogdanRaicevic/ied-projects/commit/79b9b42ca814b3a5d6a61d1997fee9d1eca6e6fa))

## [1.25.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.24.2...v1.25.0) (2026-06-14)

### Features

* enhance data export functionality with email handling and CSV partitioning ([762141c](https://github.com/BogdanRaicevic/ied-projects/commit/762141c2687ed1caf16bf1341868c7ac885ab343))

### Bug Fixes

* improve name formatting in exported data ([c69bbbb](https://github.com/BogdanRaicevic/ied-projects/commit/c69bbbb56232dcd213e3c8ed8d6d9fd1d92663bc))

## [1.24.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.24.1...v1.24.2) (2026-06-14)

### Bug Fixes

* update email validation schema and adjust email removal route ([66a294c](https://github.com/BogdanRaicevic/ied-projects/commit/66a294c9e31b78e8358e2f7c072ac663f3fbcaf9))

## [1.24.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.24.0...v1.24.1) (2026-06-03)

### Bug Fixes

* shorten sertifikat file name ([cc4f319](https://github.com/BogdanRaicevic/ied-projects/commit/cc4f319f5467a34ef248b984038f3f7d8cf41175))

## [1.24.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.23.2...v1.24.0) (2026-06-03)

### Features

* add ecosystem config ([f3ef36c](https://github.com/BogdanRaicevic/ied-projects/commit/f3ef36c7e4982b8b6db602939296d3792d4101d5))
* add pm2 ([6501c69](https://github.com/BogdanRaicevic/ied-projects/commit/6501c69810c6593fc4344a08006600c3fb6540a0))

## [1.23.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.23.1...v1.23.2) (2026-06-02)

### Bug Fixes

* handle special characters in Name cells ([2c25dd4](https://github.com/BogdanRaicevic/ied-projects/commit/2c25dd46ff08c2ebc14735fc4f6bffa73882ee40))
* remove duplicates from email list ([1963e0d](https://github.com/BogdanRaicevic/ied-projects/commit/1963e0d6c2eb5990437c8d2d367975d5c7756d2f))

## [1.23.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.23.0...v1.23.1) (2026-06-01)

### Bug Fixes

* Add stamp to permanent sertificates ([d0d8ef8](https://github.com/BogdanRaicevic/ied-projects/commit/d0d8ef8dc9a8e0a03cf16a8e38eec096fb9dc8f6))

## [1.23.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.22.1...v1.23.0) (2026-05-30)

### Features

* add IED signature and stamp ([fa5e9c2](https://github.com/BogdanRaicevic/ied-projects/commit/fa5e9c24abc66c9bd9bbef89e52067d67adf0818))
* add signatrure and stamp to BS ([76484e9](https://github.com/BogdanRaicevic/ied-projects/commit/76484e90c1e49b0d91e112a07b79f54269835c3f))
* add signature for Perm ([7680ba3](https://github.com/BogdanRaicevic/ied-projects/commit/7680ba3b7ae2989424a3644beeaf3527ee790634))

### Bug Fixes

* change signature for BS ([5e6fa51](https://github.com/BogdanRaicevic/ied-projects/commit/5e6fa51bd4745aafa52ae0c0f67c56f6e15253e6))
* use of templates ([8482acf](https://github.com/BogdanRaicevic/ied-projects/commit/8482acfdd3a6ecbbfdce3d817097e5431ed5fe9d))

## [1.22.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.22.0...v1.22.1) (2026-05-27)

### Bug Fixes

* pnpm package version ([00cfb62](https://github.com/BogdanRaicevic/ied-projects/commit/00cfb620237a32e7d1452d809d1f5e703e610a62))

## [1.22.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.21.3...v1.22.0) (2026-05-25)

### Features

* add  template for avansni racuni ([6273a67](https://github.com/BogdanRaicevic/ied-projects/commit/6273a67edb83284641a29dd4ee911a1bcea2a708))
* implement avansni racun structure with stavke support and calculations ([fd06cb7](https://github.com/BogdanRaicevic/ied-projects/commit/fd06cb7a76b6c0e73edbca6532244b6dbc366d40))

### Bug Fixes

* add datum uplate avansa to avansni racun ([dbe64fc](https://github.com/BogdanRaicevic/ied-projects/commit/dbe64fc2e5a09c301d015c89ac20e8b3e35e9873))
* adjust padding in invoice table and refine date handling in AvansDatumUplateSection ([51dedd0](https://github.com/BogdanRaicevic/ied-projects/commit/51dedd03e7d04473f90b0b9566d6e4da50ac8033))
* enhance date handling in AvansDatumUplateSection to clear validation errors on date change ([e30cd64](https://github.com/BogdanRaicevic/ied-projects/commit/e30cd644f381830dc0df8c6d24d818d254a63c55))
* implement custom date validation logic for datumUplateAvansa ([8126223](https://github.com/BogdanRaicevic/ied-projects/commit/81262237e1cf4b8782e9b26c190048d9686849e2))
* minor refactoring ([3d186c1](https://github.com/BogdanRaicevic/ied-projects/commit/3d186c10b393bf41b83a7a8925d01da7f3076472))

## [1.21.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.21.2...v1.21.3) (2026-05-10)

### Bug Fixes

* add _id field to EmailSuppression model ([da1d086](https://github.com/BogdanRaicevic/ied-projects/commit/da1d086ac6b716ef5f90958ec425900dd7fd9a6f))
* drop Document & from audit_log and pretrage model types ([ad39703](https://github.com/BogdanRaicevic/ied-projects/commit/ad3970330399fc74c32f7f896dc5b5f31b4017db))
* drop Document & from FirmaType ([1f9b6ad](https://github.com/BogdanRaicevic/ied-projects/commit/1f9b6ad292e349551548bfcdceceadd4a4cff6a5))
* drop Document & from lookup-table model types ([59f5da3](https://github.com/BogdanRaicevic/ied-projects/commit/59f5da376ff10ac11abd6569c688082f532576d7))
* drop Document & from racun model types ([efab94c](https://github.com/BogdanRaicevic/ied-projects/commit/efab94c17dc1b3ad1c5d29f12b27930ba7249fe7))
* drop Document & from SeminarType ([7950c96](https://github.com/BogdanRaicevic/ied-projects/commit/7950c963f4d8ee9e114f17f729406c28709d14b1))

## [1.21.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.21.1...v1.21.2) (2026-05-10)

### Bug Fixes

* build ([4f08ddd](https://github.com/BogdanRaicevic/ied-projects/commit/4f08dddbd5d69f27314ffe423b0d13c17ea94837))

## [1.21.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.21.0...v1.21.1) (2026-05-10)

### Bug Fixes

* build ([5e38738](https://github.com/BogdanRaicevic/ied-projects/commit/5e38738c36fc21b594a936b4e58b621584aedf1a))

## [1.21.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.20.0...v1.21.0) (2026-05-04)

### Features

* add certificate templates for PDF generation ([a59c443](https://github.com/BogdanRaicevic/ied-projects/commit/a59c4430fa236b3280bf2785dd85a690eda1be9a))
* add PDF folders for print and email ([313a871](https://github.com/BogdanRaicevic/ied-projects/commit/313a8717806b7088c66faa2061ac7f0cd8f609e9))
* add PDF generation for certificates using Puppeteer ([4d0d8c4](https://github.com/BogdanRaicevic/ied-projects/commit/4d0d8c4f90faff42ae93fbe60ec3f7787fbadc46))
* add speed dial for seminar actions cell ([57d2462](https://github.com/BogdanRaicevic/ied-projects/commit/57d246245850774171c712c0f42b9f5709fc10e5))

### Bug Fixes

* add missing / ([d6f9da5](https://github.com/BogdanRaicevic/ied-projects/commit/d6f9da59d697c05f7b067b9fcff3368304334232))
* cleanup the certificates templates ([c95c811](https://github.com/BogdanRaicevic/ied-projects/commit/c95c811d97da5b1cd95c0e9da889df7c01c5e85f))
* hide unnecessary column ([2a96aff](https://github.com/BogdanRaicevic/ied-projects/commit/2a96affa74413b68058ddd8061669099bd34f1dd))
* minor cleanup ([043cdae](https://github.com/BogdanRaicevic/ied-projects/commit/043cdaef8517a2514af67da1aa673fe8382f8d7b))
* remove docx generation ([9e9b588](https://github.com/BogdanRaicevic/ied-projects/commit/9e9b588d5b516657a6572caf52820c91fdee9ad7))
* typos ([5fa8f7a](https://github.com/BogdanRaicevic/ied-projects/commit/5fa8f7a01779b288cfce282fbbded01e5a590ab6))
* typos ([9fe9fbc](https://github.com/BogdanRaicevic/ied-projects/commit/9fe9fbc8deb0158979d7a1bd5406770cb0425ae7))

## [1.20.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.19.2...v1.20.0) (2026-04-28)

### Features

* add certificate button on seminari table ([0982032](https://github.com/BogdanRaicevic/ied-projects/commit/0982032ce4805ed47d72e6e1d917846a80b10bae))
* add endpoint and functionality for generating single certificate ([07da193](https://github.com/BogdanRaicevic/ied-projects/commit/07da193783b97f27d5f5fafe1f24c1501681234a))
* add new template for ied ([ebd7866](https://github.com/BogdanRaicevic/ied-projects/commit/ebd786644ae1b6dd6671abfb847ff332ec76e7d3))
* add sertifikat template for BS ([5a2d8fc](https://github.com/BogdanRaicevic/ied-projects/commit/5a2d8fc0cdc2f58638ef6eae73a835cf596be51c))
* download files in zip ([d8ac41d](https://github.com/BogdanRaicevic/ied-projects/commit/d8ac41dfbf175116c086d0929260c0025c466003))
* enhance certificate generation with template selection and validation ([2685c25](https://github.com/BogdanRaicevic/ied-projects/commit/2685c25a9634aee258d221017c207f5a9f3741dc))
* implement certificate generation dialog ([aa6826a](https://github.com/BogdanRaicevic/ied-projects/commit/aa6826aa2213c2067499d0c10f0332637414a0e3))

### Bug Fixes

* build ([d4a09fe](https://github.com/BogdanRaicevic/ied-projects/commit/d4a09fe862173d4eb5d6e89b2f23cee87483bafe))
* minor refactoring ([c463fc1](https://github.com/BogdanRaicevic/ied-projects/commit/c463fc16e9a304e3f1a6c5c7b4d7c99dbf10992f))
* refactor duplicate code ([d4a3bea](https://github.com/BogdanRaicevic/ied-projects/commit/d4a3bea36241f5701a4ee68f488f62f8dc338449))
* show error for sertifikate generation ([9286e9e](https://github.com/BogdanRaicevic/ied-projects/commit/9286e9eeb14e03c602c61d351ae2c43363c8388a))
* update input properties for MUI ([b35e83b](https://github.com/BogdanRaicevic/ied-projects/commit/b35e83bffa518346eb3e629ab40e6c1664f2e0f6))

## [1.19.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.19.1...v1.19.2) (2026-04-28)

### Bug Fixes

* improve content type handling for axios ([fcd628d](https://github.com/BogdanRaicevic/ied-projects/commit/fcd628d64541356c24e87da98eb2aa4d7788c953))

## [1.19.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.19.0...v1.19.1) (2026-04-15)

### Bug Fixes

* update axios to remove vulnerability ([3e389db](https://github.com/BogdanRaicevic/ied-projects/commit/3e389db0df1af323b9140ac447c232b4a2a8cdee))

## [1.19.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.18.6...v1.19.0) (2026-04-07)

### Features

* add bulk email deletion endpoint ([a9dea60](https://github.com/BogdanRaicevic/ied-projects/commit/a9dea6010ee4b0762717a030399fb43cbece1beb))

### Bug Fixes

* type mismatch ([75afc94](https://github.com/BogdanRaicevic/ied-projects/commit/75afc945454cd332cf293df152aacc3e29f017ce))

## [1.18.6](https://github.com/BogdanRaicevic/ied-projects/compare/v1.18.5...v1.18.6) (2026-04-01)

### Bug Fixes

* expand komentar size for firma ([631843a](https://github.com/BogdanRaicevic/ied-projects/commit/631843af4acd5d25e8d964dae814f7f40230e6b3))

## [1.18.5](https://github.com/BogdanRaicevic/ied-projects/compare/v1.18.4...v1.18.5) (2026-03-27)

### Bug Fixes

* Remove root TS 5 definition ([ef218c1](https://github.com/BogdanRaicevic/ied-projects/commit/ef218c1b5731813da528937411051acdd644e0a9))
* remove surplus code ([112594a](https://github.com/BogdanRaicevic/ied-projects/commit/112594a9b2476ee85e3f92e6349b6f54c173f385))

## [1.18.4](https://github.com/BogdanRaicevic/ied-projects/compare/v1.18.3...v1.18.4) (2026-03-26)

### Bug Fixes

* build ([a12e6f2](https://github.com/BogdanRaicevic/ied-projects/commit/a12e6f2b5334b019037c1b3dfb30ef4b675739d9))

## [1.18.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.18.2...v1.18.3) (2026-03-26)

### Bug Fixes

* correctly setup main file for ied-be after refactoring ([a860aa6](https://github.com/BogdanRaicevic/ied-projects/commit/a860aa67d4b9f0512bdd19f81d8e63d68f77fd94))
* use correct react plugin for vite configuration ([bd29f6c](https://github.com/BogdanRaicevic/ied-projects/commit/bd29f6c1e60b5d31057fdc9e410e143b7cc5a925))

## [1.18.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.18.1...v1.18.2) (2026-03-24)

### Bug Fixes

* change module resolution to bundler instead of old/deprecated Node ([cc88fea](https://github.com/BogdanRaicevic/ied-projects/commit/cc88fea015a0706d827068715b37ec9be982fabe))

## [1.18.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.18.0...v1.18.1) (2026-03-23)

### Bug Fixes

* remove redundant word ([569ccd8](https://github.com/BogdanRaicevic/ied-projects/commit/569ccd8fc95f13d4b98a71eca45bda8850aa622b))

## [1.18.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.17.1...v1.18.0) (2026-03-23)

### Features

* add komentari to firma and zaposleni ([a8dc811](https://github.com/BogdanRaicevic/ied-projects/commit/a8dc811795f6d0c9365cfea68395b2c032e3df22))

### Bug Fixes

* last contacted should have informativni and komercijalni poziv ([13f2287](https://github.com/BogdanRaicevic/ied-projects/commit/13f228742bd81f40d9afd44c5b0ee9112c9db755))

## [1.17.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.17.0...v1.17.1) (2026-03-23)

### Bug Fixes

* saving firma failed due to type mismatch for last_contacted date ([46abb93](https://github.com/BogdanRaicevic/ied-projects/commit/46abb93f48bfcd714e397736ae1b69fa8629d216))

## [1.17.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.16.0...v1.17.0) (2026-03-22)

### Features

* add lastContacted to firma model ([94110a3](https://github.com/BogdanRaicevic/ied-projects/commit/94110a3f8041fc051f0fec870884904c55832296))
* implement last contact tracking for firma and update related models and services ([99becac](https://github.com/BogdanRaicevic/ied-projects/commit/99becac1da57c78cec3aebedba85077f47de63df))
* style the the status kontaktiranja block ([db2a39d](https://github.com/BogdanRaicevic/ied-projects/commit/db2a39dce9088c29e5e01bb454d2644f39f895ec))
* use react query to handle last contacted updates ([70138d7](https://github.com/BogdanRaicevic/ied-projects/commit/70138d71048c1583ede3c77855aa71ab45612444))

### Bug Fixes

* minor PR improvements ([f998860](https://github.com/BogdanRaicevic/ied-projects/commit/f998860854f912bb8073cbc892079fd8128341a6))

## [1.16.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.15.0...v1.16.0) (2026-03-21)

### Features

* add komercijalista to prijava ([79b26e6](https://github.com/BogdanRaicevic/ied-projects/commit/79b26e6e7845c0d48ca8779bc7a2c17c2294d2d4))
* add seminar registrations to audit log ([487859b](https://github.com/BogdanRaicevic/ied-projects/commit/487859be2fe776b3f186b9fe8dc595386190a63c))

### Bug Fixes

* build issue ([d0aa061](https://github.com/BogdanRaicevic/ied-projects/commit/d0aa061e7216c1cc9acd5d50e5362049c1beb00c))

## [1.15.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.14.0...v1.15.0) (2026-03-21)

### Features

* include sentry in the start and dev script ([bba7bd9](https://github.com/BogdanRaicevic/ied-projects/commit/bba7bd9e423ac97a57d6a5f8943247dd7d96f2f8))
* integrate Sentry for error monitoring and performance tracing with environment-based configuration. ([7a8dfa0](https://github.com/BogdanRaicevic/ied-projects/commit/7a8dfa0a9493a636cc47611fd6ac421280c4c463))

## [1.14.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.13.3...v1.14.0) (2026-03-20)

### Features

* show badly formatted emails in the firma table ([bd0595e](https://github.com/BogdanRaicevic/ied-projects/commit/bd0595eba148eb91714a11248b4ec5d083c36166))
* show errors for bad emails ([031bc6b](https://github.com/BogdanRaicevic/ied-projects/commit/031bc6bb3220ced8246c77065ac0dffdfc324f92))

### Bug Fixes

* badly formatted emails are colored red in zaposleni table ([a7f7567](https://github.com/BogdanRaicevic/ied-projects/commit/a7f756754437847ad9881920684b8651b9a5a35f))
* on FE populate mesto with `naziv_mesto` instead of ObjectID ([d061925](https://github.com/BogdanRaicevic/ied-projects/commit/d061925a5305e3d7ce2aed5650456c3a8cbe7ba8))
* Trigger email field validation on data load ([c9bbf32](https://github.com/BogdanRaicevic/ied-projects/commit/c9bbf32c1b0feb59653daea08d3d476d3630a341))

## [1.13.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.13.2...v1.13.3) (2026-03-20)

### Bug Fixes

* Add migration to remove invalid string `mesto` fields from `firmas` collection documents. ([64f0b44](https://github.com/BogdanRaicevic/ied-projects/commit/64f0b44cc252c6578e1b476765406b24f0906e9f))

## [1.13.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.13.1...v1.13.2) (2026-03-17)

### Bug Fixes

* the app would fail because save found created_at empty fields. we need to update only the comment. ([db61985](https://github.com/BogdanRaicevic/ied-projects/commit/db61985672a78676d04a820be9ffa3a8ed36a1ec))

## [1.13.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.13.0...v1.13.1) (2026-03-14)

### Bug Fixes

* type mismatch after refactoring ([f009ab6](https://github.com/BogdanRaicevic/ied-projects/commit/f009ab69485eb08e6bc3d637c49641dd886f6e6c))
* update `mesto_id` to support populated location objects across schema, backend, and frontend. ([6b5e48b](https://github.com/BogdanRaicevic/ied-projects/commit/6b5e48b9c1efef3caeaf83c774c3c4be10d29f60))

## [1.13.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.12.1...v1.13.0) (2026-03-14)

### Features

* fix tip_seminara usage and add new APIs ([c656ac7](https://github.com/BogdanRaicevic/ied-projects/commit/c656ac76819f39cec04d19f6918ae3fc5283a83f))

### Bug Fixes

* guard against bad ids ([97a5478](https://github.com/BogdanRaicevic/ied-projects/commit/97a547880a180021249521108751fafc64bb4ca7))
* remove console.log ([e2f39fb](https://github.com/BogdanRaicevic/ied-projects/commit/e2f39fb4f9965af1b9504a5be097f2ed7a9d0255))

## [1.12.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.12.0...v1.12.1) (2026-02-26)

### Bug Fixes

* minor bug fixes ([2314ee8](https://github.com/BogdanRaicevic/ied-projects/commit/2314ee8aa70169625273ba36e7d8ea6854748ee7))

## [1.12.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.11.0...v1.12.0) (2026-02-25)

### Features

* add migration adding mesto_id to each firma object ([551ac2d](https://github.com/BogdanRaicevic/ied-projects/commit/551ac2dca9d2f1fd3c8fe0b60f9e8bd33727ab69))
* migrate mesta in pretrage to be mesto_id ([e20df4d](https://github.com/BogdanRaicevic/ied-projects/commit/e20df4d3584c5d0a577f2ad38d7effff219c6537))

### Bug Fixes

* enable search by mesto_id ([4f3ad22](https://github.com/BogdanRaicevic/ied-projects/commit/4f3ad221ace7030d3a641d4fa242c3bceeb51b15))
* handle mesto_id in pretrage service ([f018b3e](https://github.com/BogdanRaicevic/ied-projects/commit/f018b3e0d29eef4150e088db1553bc034cd819b7))
* mesto relation in seminar search ([b34a1ec](https://github.com/BogdanRaicevic/ied-projects/commit/b34a1ece294ff2b21860b0fa587623f3d9d678d1))
* mongo projection property ([f617da5](https://github.com/BogdanRaicevic/ied-projects/commit/f617da5f3c801e15bcdb560f11f775ff11bafdd0))
* tests ([69814e6](https://github.com/BogdanRaicevic/ied-projects/commit/69814e670be09e0115f0583c014750bb2c11bbef))

## [1.11.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.10.5...v1.11.0) (2026-02-16)

### Features

* remove prijava comment on prijava delete ([dc5b32d](https://github.com/BogdanRaicevic/ied-projects/commit/dc5b32d5cf72d36f9c0761a4e873fd6189b080a1))

## [1.10.5](https://github.com/BogdanRaicevic/ied-projects/compare/v1.10.4...v1.10.5) (2026-01-24)

### Bug Fixes

* routes should not have access to db courser ([515131d](https://github.com/BogdanRaicevic/ied-projects/commit/515131dab2a1140291321dc145e777130b6ca621))

## [1.10.4](https://github.com/BogdanRaicevic/ied-projects/compare/v1.10.3...v1.10.4) (2026-01-24)

### Bug Fixes

* handle mongos server race condition ([12b67f3](https://github.com/BogdanRaicevic/ied-projects/commit/12b67f323e6294434dbc7c9cc44e5ba67ed87668))

## [1.10.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.10.2...v1.10.3) (2026-01-23)

### Bug Fixes

* vrsta_prijava was not defined for some entires, so a default was put in place ([42285be](https://github.com/BogdanRaicevic/ied-projects/commit/42285beae978445271795588999ccc235e87ebf5))

## [1.10.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.10.1...v1.10.2) (2026-01-21)

### Bug Fixes

* remove .populate because it attached whole object instead of just adding the _id ([1bde2fd](https://github.com/BogdanRaicevic/ied-projects/commit/1bde2fd94cd6e03d10f882efd8b72c5fc3c0a165))
* undefined in mongo ignores the field, unset to remove ([385b1a1](https://github.com/BogdanRaicevic/ied-projects/commit/385b1a1cc9545e0f08dcca43633473881ac8b75a))

## [1.10.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.10.0...v1.10.1) (2026-01-20)

### Bug Fixes

* add migration because prijave are now string values, not boolean ([01f8933](https://github.com/BogdanRaicevic/ied-projects/commit/01f8933ff6d4b2116b2b8c6acf35988939e2f28f))
* radio buttons were not clickable ([593c23c](https://github.com/BogdanRaicevic/ied-projects/commit/593c23c6d98effa3d452c0c0c0fe1e4d6ff3ae7a))

## [1.10.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.9.2...v1.10.0) (2026-01-17)

### Features

* add seed migration for seminar types ([2f8ae1d](https://github.com/BogdanRaicevic/ied-projects/commit/2f8ae1d4cc3562caf12068c4a88e169bbd762328))

### Bug Fixes

* Refactor Pretrage and fix missing searches for tipovi seminara ([ab15088](https://github.com/BogdanRaicevic/ied-projects/commit/ab1508892346c7b6dbd95c31cd561c1ee0ead177))
* wrong error message ([ffd90a7](https://github.com/BogdanRaicevic/ied-projects/commit/ffd90a7875cc9f9fde117ff91f1e7c3a265a95e4))

## [1.9.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.9.1...v1.9.2) (2026-01-10)

### Bug Fixes

* standardize ied-shared imports ([27f511f](https://github.com/BogdanRaicevic/ied-projects/commit/27f511f4bcbf89c3ef96a6fce0507b6b96d407db))

## [1.9.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.9.0...v1.9.1) (2026-01-10)

### Bug Fixes

* align hook form types ([f4e8099](https://github.com/BogdanRaicevic/ied-projects/commit/f4e80994bd253cd7a5604330069ce1868a9c3c5f))

## [1.9.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.8.0...v1.9.0) (2026-01-09)

### Features

* Add API for audit log stats overview ([4baed9e](https://github.com/BogdanRaicevic/ied-projects/commit/4baed9e9ce19c1ed3e95207695012dc73099b635))
* improve readability of time parameters ([49a9ba3](https://github.com/BogdanRaicevic/ied-projects/commit/49a9ba3738e4568c5d6e00047bc10b7a8ce8d7bb))
* show worked days ([54ba165](https://github.com/BogdanRaicevic/ied-projects/commit/54ba165e61dade767b3221c0895cbc4b01b5d05f))

### Bug Fixes

* badly formatted param delivered to route ([fd676cf](https://github.com/BogdanRaicevic/ied-projects/commit/fd676cf0c5fab9c6d29d1fa17818b4ede2cf1fac))
* remove testing code ([07469ed](https://github.com/BogdanRaicevic/ied-projects/commit/07469ed5b1abcaf63d7a93d55dbd47a9949ca9eb))
* return default values instead of throwing an error ([33eff96](https://github.com/BogdanRaicevic/ied-projects/commit/33eff96761b6e451cf33da332de27860a10bc6cf))
* send proper ISO format dates from BE to FE ([9181dd8](https://github.com/BogdanRaicevic/ied-projects/commit/9181dd8a6ff76ae11d3bada658bc0afbb31d9ab6))
* type issues ([0cd1d32](https://github.com/BogdanRaicevic/ied-projects/commit/0cd1d32b8591908070fbdb51acc47b0bca6bb02a))

## [1.8.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.7.3...v1.8.0) (2026-01-03)

### Features

* add CI step for executing tests ([3cff2c2](https://github.com/BogdanRaicevic/ied-projects/commit/3cff2c2b72036c62fcf3ce53b6a86470e81aaf29))
* add faker to fake data ([232db2a](https://github.com/BogdanRaicevic/ied-projects/commit/232db2a246358ed62f9f0a3cac3fd1569a99f36d))

## [1.7.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.7.2...v1.7.3) (2025-12-30)

### Bug Fixes

* type alocated to query filter ([2638a9d](https://github.com/BogdanRaicevic/ied-projects/commit/2638a9d822c37e757a24820f341401d4cad58cb3))
* type mismatch ([e7c4714](https://github.com/BogdanRaicevic/ied-projects/commit/e7c4714fc1d553372df9d67d970f655c63f157f5))

## [1.7.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.7.1...v1.7.2) (2025-12-29)

### Bug Fixes

* make tipSeminara optional ([26d2d41](https://github.com/BogdanRaicevic/ied-projects/commit/26d2d410a72fd63ed9ba0191f052e85172ca8e87))

## [1.7.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.7.0...v1.7.1) (2025-12-29)

### Reverts

* Revert "chore: (renovate): Update dependency zod to ^4.2.1" ([9c0d968](https://github.com/BogdanRaicevic/ied-projects/commit/9c0d9680503a0d2daf5973386740f335bd8ecc60))

## [1.7.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.6.0...v1.7.0) (2025-12-22)

### Features

* add collection for tip seminara and required infrastructure ([dedafb1](https://github.com/BogdanRaicevic/ied-projects/commit/dedafb1d7fec8cfc534dd06b75a75c1899ead928))
* add field for search by tip seminara ([0c0fbf7](https://github.com/BogdanRaicevic/ied-projects/commit/0c0fbf78090f7700f7794b0e71659dbdf7a04664))

### Bug Fixes

* findByIdAndDelete expects the ID as first param directly ([0cbe474](https://github.com/BogdanRaicevic/ied-projects/commit/0cbe47400193d0df7d8779032e3bd9fc0d524553))
* minor improvements ([75f9ec2](https://github.com/BogdanRaicevic/ied-projects/commit/75f9ec2c1e50ef49351e1dd2df5893d5a5ccadda))
* search query overwriting seminar results ([a18ab89](https://github.com/BogdanRaicevic/ied-projects/commit/a18ab898876489a9a09079a254938a72e4522864))

## [1.6.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.5.3...v1.6.0) (2025-12-20)

### Features

* add dates for filtering ([40c61ad](https://github.com/BogdanRaicevic/ied-projects/commit/40c61ad860d97b189383e4543b4cfb14b696a6b9))

## [1.5.3](https://github.com/BogdanRaicevic/ied-projects/compare/v1.5.2...v1.5.3) (2025-12-19)

### Bug Fixes

* Search seminars further in the future when creating a prijava for seminar ([b979aab](https://github.com/BogdanRaicevic/ied-projects/commit/b979aab8c246b495e7bfb57c1ca6b1cf27a202b9))

## [1.5.2](https://github.com/BogdanRaicevic/ied-projects/compare/v1.5.1...v1.5.2) (2025-12-14)

### Bug Fixes

* rename date field name ([95b857d](https://github.com/BogdanRaicevic/ied-projects/commit/95b857df171bc564f22c9de23c95d171baadc367))

## [1.5.1](https://github.com/BogdanRaicevic/ied-projects/compare/v1.5.0...v1.5.1) (2025-12-14)

### Bug Fixes

* hide metadata fields in the UI ([761028a](https://github.com/BogdanRaicevic/ied-projects/commit/761028ac01a8ee347b449158667669da917dee42))
* remove metadata fields from audit log ([215ab1a](https://github.com/BogdanRaicevic/ied-projects/commit/215ab1ae95faaf659db7471828d37b2a9e02fb89))

## [1.5.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.4.0...v1.5.0) (2025-12-14)

### Features

* pull and calculate ukupnaNaknada ([89b9f5e](https://github.com/BogdanRaicevic/ied-projects/commit/89b9f5e3af128aeec66c03e964c6aad3761141ee))

## [1.4.0](https://github.com/BogdanRaicevic/ied-projects/compare/v1.3.6...v1.4.0) (2025-12-06)

### Features

* add firma seminar table ([6c82a85](https://github.com/BogdanRaicevic/ied-projects/commit/6c82a85789dd748e23f14fefc809fac1561f671a))
* add FirmaSeminarCharts component ([d087c11](https://github.com/BogdanRaicevic/ied-projects/commit/d087c11b44a61ed8076d706583111538ed83d7b1))
* Add migration to fix string ids in prijave ([057ba6f](https://github.com/BogdanRaicevic/ied-projects/commit/057ba6f4118cea020d98e6d71bebe0731fdd91dd))
* add query parameters for firma seminari ([14fc73a](https://github.com/BogdanRaicevic/ied-projects/commit/14fc73aadaf80d3c050fa9d8f38959a778835fce))
* add scroll bar at the top of the table ([2096d9a](https://github.com/BogdanRaicevic/ied-projects/commit/2096d9ae37702910c72171b55648a3434a8c6557))
* add sub table for firma's seminars ([4775a81](https://github.com/BogdanRaicevic/ied-projects/commit/4775a817f6ae3636f7c040c0ebd16541e09aa574))
* create service to fetch seminari for firma overview ([5cdb860](https://github.com/BogdanRaicevic/ied-projects/commit/5cdb860d9748d657b3cc7e5c3269d6b2546edc43))
* use search params ([443ab03](https://github.com/BogdanRaicevic/ied-projects/commit/443ab03958ae7bb895c0c0406eb79c35c3201f92))

### Bug Fixes

* failing build ([96c12cc](https://github.com/BogdanRaicevic/ied-projects/commit/96c12cc486ba820cd16ba4ea7033c08aa68e057e))
* Fix prijave saving ids as strings instead of ObjectID ([60f4fbe](https://github.com/BogdanRaicevic/ied-projects/commit/60f4fbe242854108974e71fa60a233663a2ad6da))
* tables not using pagination options ([b8e5251](https://github.com/BogdanRaicevic/ied-projects/commit/b8e52514951f02d5691015e2f6570e01715aa0a3))

## [1.3.6](https://github.com/BogdanRaicevic/ied-projects/compare/v1.3.5...v1.3.6) (2025-11-23)

### Bug Fixes

* package json version should be auto incremented ([7816314](https://github.com/BogdanRaicevic/ied-projects/commit/78163140a8b2fe929b4357962e8fc79e7468e67b))

## [1.3.5](https://github.com/BogdanRaicevic/ied-projects/compare/v1.3.4...v1.3.5) (2025-11-23)

### Bug Fixes

* rename workflow ([4fdffb9](https://github.com/BogdanRaicevic/ied-projects/commit/4fdffb95cea653b66f9b3b10520c9d6e8889c52a))

# Changelog
