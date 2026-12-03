# Test object: Toolshop
## 1. Purpose

This document is a short summary of what you need to know about the application under test (the test object) before you write the test plan, test cases and scripts.

- **Readers:** project members who write or review tests.
- **These documents are based on this one:** test plan, analysis, design, implementation (see section 9).
- Information that is **not confirmed** is marked as "not confirmed".

---

## 2. What is Toolshop

- **Practice Software Testing**, usually called **Toolshop**, is made by Testsmith. It is a fake tool shop, built for people to practice testing.
- **Technology:** Angular frontend, REST API backend written in Laravel, with Swagger documentation.
- There is also a mobile app that works with the Sprint 4 version. The test scope of this project is in the test plan.

---

## 3. Environments

The repo chooses the environment with the `TOOLSHOP_ENV` variable (see `playwright.config.ts`).

| `TOOLSHOP_ENV` | Toolshop version | UI | API |
|---|---|---|---|
| `stage` (default) | Sprint 5 **with bugs** | https://with-bugs.practicesoftwaretesting.com | https://api-with-bugs.practicesoftwaretesting.com |
| `prod` | Sprint 5 | https://practicesoftwaretesting.com | https://api.practicesoftwaretesting.com |

- Each environment has its Swagger page at `/api/documentation` on the API host.
- Commands: `npm test` runs on `stage`, `npm run test:prod` runs on `prod`.
- GitHub Actions (`.github/workflows/playwright.yml`) runs on `prod`.

### Run Toolshop on your computer (optional)

You can run Toolshop with Docker Compose. Details are in github of project. After it starts, the UI is at `http://localhost:4200` and the API is at `http://localhost:8091`. The command `php artisan migrate:fresh --seed` deletes the data and creates the sample data again. The repo does not have a config for this environment yet.

---

## 4. Accounts and roles

Default accounts that come with the software:

| Role | Email | Note |
|---|---|---|
| admin | `admin@practicesoftwaretesting.com` | Administrator |
| user | `customer@practicesoftwaretesting.com` | |
| user | `customer2@practicesoftwaretesting.com` | |
| user | `customer3@practicesoftwaretesting.com` | Password is different from the three accounts above |

- The passwords are public at https://github.com/testsmith-io/practice-software-testing. But this repo **does not write the passwords** in code or documents:
- The database is shared by everyone, so **do not enter real personal information** when you sign up or pay. [APIC]

---

## 5. Main features

The table below is a **planned list**, made from the API endpoint groups. The "Confirmed" column will be filled in after we try the UI.

| User type | Feature | Related API (expected) | Confirmed |
|---|---|---|---|
| Guest | Product list, pagination | `/products` | Not yet |
| Guest | Search products | `/products` | Not yet |
| Guest | Filter by category, brand | `/categories`, `/brands` | Not yet |
| Guest | Sort by price, by name | `/products` | Not yet |
| Guest | Product details | `/products`, `/images` | Not yet |
| Guest | Cart: add, change quantity, remove | `/carts` | Not yet |
| Guest | Contact form | `/messages` | Not yet |
| User | Log in | `/users` | **Yes** |
| User | Sign up, forgot password, account page | `/users` | Not yet |
| User | Checkout: steps, payment methods | `/payment` | Not yet |
| User | View invoices | `/invoices` | Not yet |
| Admin | Manage products, categories, brands | `/products`, `/categories`, `/brands` | Not yet |
| Admin | Reports | `/reports` | Not yet |


---

## 6. API

- **Swagger:** `https://api.practicesoftwaretesting.com/api/documentation` (`prod` version). [APIC]
- **Endpoint groups:** `/brands`, `/carts`, `/categories`, `/messages`, `/images`, `/invoices`, `/payment`, `/products`, `/reports`, `/users`. [APIC]
- **Authentication:** [APIC]
  1. Call `POST /users/login` with a JSON body that has `email` and `password`.
  2. The response returns an `access_token`.
  3. Later requests send the header `Authorization: Bearer <access_token>`.
- **Permissions:** GET, POST and PUT work without logging in. DELETE seems to need an admin token. [APIC] This is what [APIC] saw. The project has not checked it yet.

---

## 7. Notes for writing tests

### 7.1. Test data

- The database is **shared** by everyone. Anyone can change the data through the API. [APIC]
- No source says when the data is deleted and created again.
- So we recommend:
  - Tests **should not depend on existing data**. Each test creates its own data, with a unique value in the name, such as a timestamp or a uuid.
  - **Do not assert a fixed number**, for example "there are exactly 9 products", because other people can add or delete data.
  - **Clean up the data** after the test finishes. DELETE needs an admin token.

### 7.2. Locators

- Toolshop adds the `data-test` attribute to elements, for example `email`, `password`, `login-submit`.
- `playwright.config.ts` sets `testIdAttribute: 'data-test'`, so `page.getByTestId('email')` finds the element with `data-test="email"`.

---

## 8. Usage limits

From the License section of the application:

- Toolshop is public **"for reference purposes only"**. This means you can only use it as a reference.
- Do not use it to make money (commercial use), do not host it publicly, do not share it again (redistribute), and do not use it for third-party services without written permission.

What this means for the project:

- The repo **only has test code**. It does not copy Toolshop source code.
- Do not set up a public copy of Toolshop for other people to use.
- Running tests on the hosted versions in section 3 is what the site is made for.

---

## 9. Related documents

| File | Content | Status |
|---|---|---|
| `00-test-object.md` | This document | Done |
| `01-test-plan.md` | Planning: goals, scope, approach, rules for choosing which cases to automate | Draft |
| `02-test-analysis.md` | Analysis: features → test conditions | Not created yet |
| `03-test-design.md` | Design: test cases, mark the cases that will be automated | Not created yet |
| `04-test-implementation.md` | Implementation: which spec file has each test case, test data, how to run | Not created yet |

---

## Sources

- **[README]** [testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing).
- **[APIC]** [Toolshop on API Challenges](https://apichallenges.com/practice-sites/apps/toolshop).
