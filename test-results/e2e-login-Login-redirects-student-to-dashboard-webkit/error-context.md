# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\login.spec.ts >> Login >> redirects student to dashboard
- Location: playwright\e2e\login.spec.ts:7:7

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /student\/dashboard/
Received string:  "http://localhost:3000/login"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    8 × unexpected value "http://localhost:3000/login"

```

# Page snapshot

```yaml
- generic [ref=e1]:
    - generic [ref=e2]:
        - generic [ref=e3]:
            - generic [ref=e4]: ACADEMY
            - generic [ref=e5]:
                - heading "Track attendance. Stay accountable." [level=1] [ref=e6]:
                    - text: Track attendance.
                    - text: Stay accountable.
                - generic [ref=e7]:
                    - generic [ref=e8]:
                        - img [ref=e10]
                        - generic [ref=e12]: Check in with one tap
                    - generic [ref=e13]:
                        - img [ref=e15]
                        - generic [ref=e16]: See your monthly progress
                    - generic [ref=e17]:
                        - img [ref=e19]
                        - generic [ref=e21]: Role-based access
            - generic [ref=e22]: Frontend Engineering · Cohort 3
        - generic [ref=e25]:
            - generic [ref=e26]:
                - img [ref=e28]
                - heading "Welcome back" [level=2] [ref=e31]
                - paragraph [ref=e32]: Sign in to your academy account
            - generic [ref=e33]:
                - generic [ref=e34]:
                    - generic [ref=e35]: Email address
                    - textbox "Email address" [active] [ref=e36]:
                        - /placeholder: name@example.com
                - generic [ref=e37]:
                    - generic [ref=e38]: Password
                    - generic [ref=e39]:
                        - textbox "Password" [ref=e40]: Student123!
                        - button [ref=e41]:
                            - img [ref=e42]
                - button "Sign In" [ref=e45]
            - paragraph [ref=e46]: Forgot your password? Contact your instructor
            - generic [ref=e47]:
                - generic [ref=e48] [cursor=pointer]: ● STUDENT
                - generic [ref=e49] [cursor=pointer]: ● ADMIN
    - button "Open Next.js Dev Tools" [ref=e55] [cursor=pointer]:
        - img [ref=e56]
    - alert [ref=e61]
```

# Test source

```ts
  1  | // playwright/e2e/login.spec.ts
  2  | import { test, expect } from '@playwright/test';
  3  | test.describe('Login', () => {
  4  |   test.beforeEach(async ({ page }) => {
  5  |     await page.goto('/login');
  6  |   });
  7  |   test('redirects student to dashboard', async ({ page }) => {
  8  |     await page.getByTestId('email-input').fill('ada@academy.com');
  9  |     await page.getByTestId('password-input').fill('Student123!');
  10 |     await page.getByTestId('login-btn').click();
> 11 |     await expect(page).toHaveURL(/student\/dashboard/);
     |                        ^ Error: expect(page).toHaveURL(expected) failed
  12 |   });
  13 |   test('redirects admin to dashboard', async ({ page }) => {
  14 |     await page.getByTestId('email-input').fill('admin@academy.com');
  15 |     await page.getByTestId('password-input').fill('Admin1234!');
  16 |     await page.getByTestId('admin-btn').click();
  17 |     await page.getByTestId('login-btn').click();
  18 |     await expect(page).toHaveURL(/admin\/dashboard/);
  19 |   });
  20 | });
  21 |
```
