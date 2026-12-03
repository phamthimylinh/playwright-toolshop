# Test plan: Toolshop

## 1. Purpose

This document describes the test plan for Toolshop: what we test, how we test it, and when testing is finished.

For information about the application (environments, accounts, API, notes about data), see [00-test-object.md](00-test-object.md).

---

## 2. Context

- **Test object:** Toolshop Sprint 5, both the web version and the REST API.
- **Test basis:** Toolshop has no requirements document. The project uses:
  - the real UI of the application, learned through exploratory testing
  - the API Swagger
  - the Toolshop README
- **Expected result:** because there is no requirements document, the expected results come from how the `prod` version works (it has no planted bugs) and how an online shop usually works. When something is not clear, we write it down as an assumption in `02-test-analysis.md`.

---

## 3. Test objectives

1. Confirm that the main flows for buyers and admins work correctly.
2. Build an automated regression test suite with Playwright + TypeScript, for both the UI and the API. The suite can run again at any time, on a local machine and on CI.
3. Finally, find bugs on the with-bugs version and write bug reports.

---

## 4. Scope

### 4.1. In scope

- Web UI, running on desktop Chromium.
- Sprint 5 REST API.
- The features in section 5 of `00-test-object.md`, for 3 user groups: guest, user, admin. The list will be final after the analysis step.

### 4.2. Out of scope

| Item | Reason |
|---|---|
| Mobile app | It runs with Sprint 4 and needs its own device or emulator |
| Sprint 1–4 | Old versions with fewer features |
| Firefox, WebKit, mobile UI | Not needed in the first stage. `playwright.config.ts` already has the config as comments, so we can turn it on when needed |
| Performance, load | The server is shared by everyone, so load tests would affect other people. A performance demo will come later |
| Security | Not a goal of this project. It will be done in later phases |
| Flows that send email (forgot password) | The hosted version does not let us see the mailbox. We can only check this when we run Toolshop on our own machine with MailCatcher |
| Visual checks (checking the UI by eye) | Not automated |

---

## 5. Test approach

### 5.1. Test levels and test types

- **Test level:** system testing. We test the whole application through the UI and the API, without looking at the code inside (black-box).
- **Test types:** functional testing and regression testing with an automated test suite.
- Non-functional testing is out of scope and will be done in later phases (section 4.2).

### 5.2. Test design techniques (planned)

| Technique | Planned use |
|---|---|
| Equivalence partitioning | Login, sign-up and contact forms. Search with results and without results |
| Boundary value analysis | Product quantity in the cart, length of input fields |
| Decision table | Checkout: which fields each payment method needs |
| State transition | Cart → checkout steps → invoice |
| Exploratory testing | Analysis step, finding bugs on the with-bugs version |
| Error guessing | Empty values, special characters, negative numbers, very long strings |

The exact technique for each feature will be decided in `03-test-design.md`, after the features are confirmed.

### 5.3. Manual and automated

- **Manual:** exploratory testing in the analysis step; finding and reproducing bugs on the with-bugs version.
- **Automated:** a regression suite written with Playwright + TypeScript.

**Rules for choosing cases to automate.** A case is chosen when it meets **all three** conditions:

1. It is part of a main flow and must run again in every regression run.
2. Its result is stable. It does not change when other people edit the shared data.
3. It can prepare and clean up its own data, best through the API.

**Do not automate:**

- Cases that need checking by eye.
- Cases that need reading email.
- Cases that only need to run once.

In `03-test-design.md`, each test case says clearly if it will be automated or not, and why.

### 5.4. Check through the UI or through the API

| Check through | Used for | Reason |
|---|---|---|
| API | Data logic, validation with many data combinations | Runs fast, depends less on the UI |
| UI | Main user flows, results shown on the page | Checks exactly what the user sees |

- Data for UI tests is prepared through the API when possible.
- Log in once in `tests/auth.setup.ts`. Other tests reuse the login session through `storageState`.

### 5.5. Priority based on risk

This is a first assessment, based on the impact if a feature breaks. It will be updated after the analysis step.

| Priority | Area | Impact if it breaks |
|---|---|---|
| P1 | Login, sign-up | Users cannot get into their account to buy things |
| P1 | Cart, checkout | Users cannot buy things, or the quantity or total price is wrong |
| P2 | Search, filter, sort, product details | Users find it hard to find products |
| P2 | Account page, invoices | Users cannot see their past orders |
| P3 | Admin: manage products, categories, brands, reports | Affects the admin, not the buyer directly |
| P3 | Contact form | There are other ways to contact |

P1 cases are automated first.

---

## 6. Environment and data

- **Environment:** see section 3 of `00-test-object.md`.
  - The regression suite must run well on `prod` first, then we run it on `stage` (with-bugs).
  - The pass criteria (section 7) are measured on `prod`. Tests that fail on `stage` are analyzed to write bug reports.
- **Browser:** desktop Chromium.
- **CI:** GitHub Actions runs the test suite on push and when a PR to `main` is created. The workflow is already on `main`.
- **Accounts:** read from `.env` when running locally, and from GitHub variables when running on CI.
- **Test data:** see section 7.1 of `00-test-object.md`. Each test creates its own data with a unique name and cleans up the data after it runs.

---

## 7. Entry and exit criteria

**Start writing scripts for a feature when:**

- The feature is confirmed on the UI (section 5 of `00-test-object.md`).
- The test cases are in `03-test-design.md` and have been reviewed.
- The environment can be reached, and `tests/auth.setup.ts` passes.

**A test round is finished when:**

- All P1 test cases are automated and pass on `prod`.
- Every test that fails on `stage` has a conclusion: write a bug report, or fix the script if the script is the problem.
- There are no flaky tests: running many times with `--repeat-each` gives no failures.
- `npm run lint` passes.
- CI passes (once CI is set up).

---

## 8. Deliverables

| Deliverable | Location |
|---|---|
| Test object, test plan, analysis, design documents | `docs/` |
| Scripts, page objects, fixtures, config | `tests/`, `playwright.config.ts` |
| Test run reports | HTML report (`npm run report`), artifacts on CI |
| Bug reports | GitHub Issues of the repo, with the `bug` label (suggested) |

---

## 9. Metrics

- Number of test cases by status: not started, automated, pass, fail.
- Number of flaky tests. The Playwright report marks a test as flaky when it fails and then passes on a retry.
- Time to run the whole test suite.
- Number of bugs found on the with-bugs version, grouped by severity.

---

## 10. Project risks

| Risk | How to reduce it |
|---|---|
| Other people edit or delete shared data, so tests fail at random | Create our own data with unique names, do not assert fixed numbers |
| Planted bugs on `stage` make tests fail, and it is hard to tell them apart from script errors | Run the test again on `prod` to compare |
| No requirements document, so it is easy to misunderstand the expected result | Compare with the `prod` version, write assumptions in `02-test-analysis.md` |
| The hosted site is slow or goes down | Write it down. Backup plan: run Toolshop with Docker on our own machine |
| The Toolshop UI changes and locators break | Use the `data-test` attribute, keep locators in page objects |

---

## 11. Work order

| Step | Work | Output |
|---|---|---|
| 1. Analysis | Try the UI, confirm features, define test conditions | Update section 5 of `00-test-object.md`, write `02-test-analysis.md` |
| 2. Design | Write test cases, mark the cases to automate | `03-test-design.md` |
| 3. Implementation | Write page objects, fixtures, scripts. Set up CI | `tests/`, GitHub Actions workflow |
| 4. Execution | Run on `stage` and `prod`, write bug reports | HTML report, bug reports |

---

## Related documents

- [00-test-object.md](00-test-object.md): information about the application under test

