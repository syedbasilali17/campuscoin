# CampusCoin

**TechWiz 7 -- End-to-End Web Solution**\
**Project Type:** Student Personal Finance Management System\
**Architecture:** React Frontend + Laravel REST API + MySQL Database

------------------------------------------------------------------------

## 1. Project Overview

CampusCoin is a student-focused personal finance management web
application designed to help students record income and expenses,
organize transactions into categories, set monthly budgets, monitor
spending, view reports, receive saving guidance, and understand their
financial habits.

The application contains a public website, student portal, administrator
portal, AI-assisted finance features, email-based password recovery,
Contact Us messaging, responsive design, accessibility controls, and
light/dark themes.

------------------------------------------------------------------------

## 2. Technology Stack

### Frontend

-   React 19
-   Vite
-   JavaScript / JSX
-   HTML5
-   CSS3
-   React Router
-   Axios
-   React Icons
-   Chart/visualization components used by the project

### Backend

-   PHP 8.2+
-   Laravel 12
-   Laravel Sanctum for API authentication
-   REST API architecture
-   Composer

### Database

-   MySQL

### AI Integration

-   Google Gemini API
-   AI-assisted transaction category suggestions
-   Learned category corrections
-   AI-generated spending insights
-   Spending pattern analysis

### Email

-   Gmail SMTP
-   Forgot/Reset Password emails
-   Contact-message reply emails

------------------------------------------------------------------------

## 3. Main System Flow

``` text
Public Website
      |
      +--> Home / Landing Page
      +--> About
      +--> Features / Information Sections
      +--> Contact Us
      +--> Login
      +--> Register
              |
              v
       Authentication
          /       \
         /         \
    Student       Admin
       |            |
       v            v
 Student Portal   Admin Portal
       |            |
       +--> Data stored/retrieved through Laravel REST API
                              |
                              v
                            MySQL
```

The React frontend handles the user interface. Laravel handles
validation, authentication, authorization, business logic, database
operations, email services, and AI-related API processing. MySQL stores
application data.

------------------------------------------------------------------------

## 4. Public Website Flow

A visitor can open CampusCoin without authentication and browse the
public website.

Typical flow:

``` text
Landing Page
   |
   +--> About / Project Information
   +--> Features
   +--> Contact Us
   +--> Login
   +--> Register
```

The **Contact Us** form is public. A visitor can submit a message
without logging in. The message is stored in the database and becomes
available in the Admin Dashboard under **Contact Messages**.

------------------------------------------------------------------------

## 5. Student Registration and Login Flow

### Registration

A new student can create an account from the registration page.

``` text
Register
   |
   v
Enter Valid Details
   |
   v
Laravel Validation
   |
   v
Student Account Created
   |
   v
Login
   |
   v
Student Dashboard
```

Registration/login data is validated before being processed. Passwords
are stored securely using Laravel password hashing.

### Login

CampusCoin uses role-based authentication.

After successful login:

-   Student -\> Student Dashboard
-   Admin -\> Admin Dashboard

The frontend stores the authenticated session/token required for
protected API requests.

------------------------------------------------------------------------

## 6. Student Portal Flow

After authentication, the student can access the finance-management
features.

``` text
Student Dashboard
   |
   +--> Transactions
   +--> Categories
   +--> Budgets
   +--> Reports
   +--> Insights
   +--> Bookmarks
   +--> Saving Tips
   +--> Profile
```

### Student Dashboard

The dashboard provides a quick financial overview using the student's
stored transaction data. It can show financial totals, recent activity,
spending information, budget-related information, charts, alerts, and
other useful summaries.

### Transactions

Students can manage their personal income and expense records.

Main operations:

-   Add transaction
-   View transactions
-   Edit transaction
-   Delete transaction
-   Select income or expense type
-   Select category
-   Enter amount
-   Add description
-   Set transaction date
-   Use recurring transaction information where available
-   Import transaction history through CSV
-   View transaction history/recent activity

### AI Category Suggestion

When a student enters a transaction description, CampusCoin can suggest
a suitable category.

Example:

``` text
Description: Lunch at university
Suggested Category: Food
```

The student is not forced to accept the suggestion and can manually
select another category.

When a user corrects a category, the application can store that
correction and use it for future matching. The categorization flow
therefore supports:

``` text
Description
   |
   +--> Previous Learned Correction
   |
   +--> AI Category Suggestion
   |
   +--> User Manual Override
```

A local fallback can also provide a category when an external AI request
is temporarily unavailable.

### CSV Import

Students can import transaction history from a CSV file. The import flow
processes transaction data and can assist with batch categorization.

### Categories

Students can use system default categories and manage their own personal
categories.

Default categories include examples such as:

**Income** - Allowance - Part-time Job - Scholarship - Gift - Other
Income

**Expense** - Food - Transport - Hostel/Rent - Academics -
Subscriptions - Entertainment - Miscellaneous

System default categories are controlled by the administrator, while
student-created categories are associated with the individual student.

### Budgets

Students can create monthly budgets and monitor spending against budget
limits.

Flow:

``` text
Create Budget
   |
   v
Select Category / Amount / Period
   |
   v
Transactions Compared with Budget
   |
   +--> Within Budget
   |
   +--> Budget Exceeded -> Alert/Notification
```

Budget notifications are available in the dashboard interface when
applicable.

### Reports

The Reports module provides financial analysis based on stored
transaction data.

Depending on the selected filters, students can review income, expenses,
category-level spending, charts, and financial summaries.

Reports support export functionality used by the project, including
PDF/image export where available.

### Insights

The Insights module analyzes financial activity and presents
understandable spending information.

Implemented intelligence includes:

-   AI-generated monthly spending narrative
-   Spending-pattern analysis
-   Category growth/comparison information
-   Actionable financial guidance
-   Insight history
-   Bookmarking important insights

### Forecasting

CampusCoin can use historical transaction information to estimate
upcoming spending/financial trends for the next period.

Forecasts are informational estimates based on available historical data
and are not guaranteed financial outcomes.

### Unusual and Duplicate Transaction Detection

The system can identify transaction patterns that may require attention,
including:

-   unusually large transactions
-   possible duplicate transactions

These flags help students review their financial records.

### Saving Tips

CampusCoin provides personalized saving tips using available spending,
budget, and historical information.

Students can:

-   view saving tips
-   pin useful tips
-   dismiss tips where supported

### Bookmarks

Students can save important insights/information for later access
through the Bookmarks page.

### Profile

Students can manage supported profile information such as:

-   Name
-   Email
-   Academic Year
-   Monthly Allowance
-   Savings Goal

------------------------------------------------------------------------

## 7. Forgot Password / Reset Password Flow

CampusCoin uses email-based password recovery.

``` text
Forgot Password
      |
      v
Enter Registered Email
      |
      v
Laravel Generates Reset Process
      |
      v
Email Sent through Gmail SMTP
      |
      v
User Opens Reset Link / Uses Reset Process
      |
      v
New Password Saved
      |
      v
Login with New Password
```

A **real and accessible email address must be used** when testing
password recovery because the reset information is sent through email.

------------------------------------------------------------------------

## 8. Contact Us Flow

The Contact Us module works without requiring the visitor to log in.

``` text
Visitor Opens Contact Us
        |
        v
Submits Name / Email / Message
        |
        v
Message Stored in MySQL
        |
        v
Admin Dashboard
        |
        v
Contact Messages
        |
        v
Admin Reads Message
        |
        v
Admin Sends Reply
        |
        v
Reply Sent to Visitor's Email
```

For complete testing, enter an authentic email address in the Contact Us
form so the admin reply can be received.

------------------------------------------------------------------------

## 9. Admin Portal Flow

The administrator uses the same authentication system but is redirected
according to the `admin` role.

``` text
Admin Login
    |
    v
Admin Dashboard
    |
    +--> Users
    +--> Default Categories
    +--> Announcements
    +--> Contact Messages
    +--> Statistics
```

### Admin Dashboard

Provides administrative overview and management access.

### User Management

Admin can manage registered users according to the functions implemented
in the project, including user account administration and supported
account actions.

### Default Categories

Admin can manage system-level/default categories used by CampusCoin.

### Announcements

Admin can create/manage announcements that are displayed through the
relevant student-facing interface.

### Contact Messages

Admin can:

-   view messages submitted from Contact Us
-   open message details
-   review sender information
-   reply to the sender
-   update message/reply status through the implemented workflow

### Statistics

The Statistics section provides administrative system-level
financial/user statistics and visual summaries based on stored
application data.

------------------------------------------------------------------------

## 10. Role-Based Security

CampusCoin separates student and administrator functionality.

-   Protected APIs require authentication.
-   Student users can access their own protected finance information.
-   Admin-only routes require the administrator role.
-   Passwords are hashed.
-   Laravel validation is applied to submitted data.
-   Laravel Sanctum is used for API authentication.
-   Unauthorized users should not be able to access protected admin
    functionality.

------------------------------------------------------------------------

## 11. User Interface Features

CampusCoin includes:

-   Responsive layout
-   Desktop, tablet, and mobile support
-   Light mode
-   Dark mode
-   Collapsible dashboard sidebar
-   Mobile navigation
-   Breadcrumb navigation
-   Font-size accessibility controls
-   Clear dashboard navigation
-   Notifications/alerts
-   Charts and visual summaries

------------------------------------------------------------------------

## 12. Demo / Evaluation Credentials

### Administrator

``` text
Email:    [admin@campuscoin.com]
Password: [Admin@12345]
```

### User 

``` text
Email:    [ayshasiddiq6893@gmail.com]
Password: [Cc@PKtLEpTe81]
```

> Before TechWiz submission, replace the two placeholders above with the
> exact credentials created by `AdminUserSeeder` / your CampusCoin
> database.

### Student Account

A judge may either register a new student account from the website or
use a prepared demo student account.

``` text
Email:    [ENTER DEMO STUDENT EMAIL HERE]
Password: [ENTER DEMO STUDENT PASSWORD HERE]
```

**Important:** Use an authentic, accessible student email if the
evaluator needs to test the Forgot Password / Reset Password feature.

------------------------------------------------------------------------

## 13. Required Software

Install the following before running CampusCoin:

-   PHP 8.2 or later
-   Composer
-   MySQL
-   Node.js
-   npm
-   Git (recommended)
-   Visual Studio Code or another suitable IDE
-   A modern browser such as Google Chrome, Microsoft Edge, or Firefox

XAMPP can be used for PHP/MySQL if preferred.

------------------------------------------------------------------------

## 14. Project Structure

Expected main project structure:

``` text
campuscoin/
|
+-- backend/
|   +-- backend/
|       +-- app/
|       +-- config/
|       +-- database/
|       +-- routes/
|       +-- .env
|       +-- artisan
|       +-- composer.json
|
+-- frontend/
    +-- src/
    +-- public/
    +-- package.json
    +-- vite.config.js
```

------------------------------------------------------------------------

## 15. Backend Installation

Open a terminal in the Laravel backend directory.

Example:

``` bash
cd backend/backend
```

Install PHP dependencies:

``` bash
composer install
```

If `.env` does not exist, create it from the example file:

### Windows PowerShell

``` powershell
Copy-Item .env.example .env
```

### Command Prompt

``` cmd
copy .env.example .env
```

Generate the Laravel application key:

``` bash
php artisan key:generate
```

------------------------------------------------------------------------

## 16. MySQL Database Configuration

Create a MySQL database for CampusCoin.

Recommended database name:

``` text
campuscoin
```

Update the Laravel `.env` database section according to the local MySQL
installation.

Example:

``` env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=campuscoin
DB_USERNAME=root
DB_PASSWORD=
```

If the local MySQL root account has a password, enter it in
`DB_PASSWORD`.

------------------------------------------------------------------------

## 17. Database Migration and Seeding

After configuring MySQL, run:

``` bash
php artisan migrate
```

To execute configured seeders:

``` bash
php artisan db:seed
```

If the submitted project contains the admin/default-category seeders,
this step should create the required seeded data.

For a completely fresh local database during development/testing, the
following can be used **only when existing data does not need to be
preserved**:

``` bash
php artisan migrate:fresh --seed
```

Do not use `migrate:fresh` on a database containing data that must be
kept.

------------------------------------------------------------------------

## 18. Gmail SMTP Configuration

CampusCoin uses email for password recovery and Contact Us replies.

Configure the Laravel `.env` mail section using the Gmail account
prepared for the project.

Example:

``` env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=YOUR_PROJECT_EMAIL@gmail.com
MAIL_PASSWORD=YOUR_GMAIL_APP_PASSWORD
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=YOUR_PROJECT_EMAIL@gmail.com
MAIL_FROM_NAME="CampusCoin"
```

### Important

-   `MAIL_USERNAME` must be a valid Gmail account.
-   `MAIL_PASSWORD` should be a Gmail **App Password**, not the normal
    Gmail password.
-   Do not commit the real Gmail App Password to GitHub.
-   The Gmail account must be configured correctly before testing Forgot
    Password or Contact Us replies.

------------------------------------------------------------------------

## 19. Gemini AI Configuration

CampusCoin uses a Gemini API key for supported AI features.

Add the key to the backend `.env`:

``` env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Do **not** place the real API key inside this README or commit it to a
public repository.

The backend reads the key from environment configuration when making AI
requests.

------------------------------------------------------------------------

## 20. Clear Laravel Configuration

After changing `.env`, run:

``` bash
php artisan optimize:clear
```

This is important after changing database, mail, or AI environment
values.

------------------------------------------------------------------------

## 21. Start the Laravel Backend

From the Laravel backend directory:

``` bash
php artisan serve
```

Default local backend URL:

``` text
http://127.0.0.1:8000
```

Keep this terminal running while using the application.

------------------------------------------------------------------------

## 22. Frontend Installation

Open a second terminal and go to the frontend directory:

``` bash
cd frontend
```

Install Node dependencies:

``` bash
npm install
```

Start the React/Vite development server:

``` bash
npm run dev
```

Vite will display the local frontend URL in the terminal. It is
commonly:

``` text
http://localhost:5173
```

Open the URL displayed by Vite in the browser.

------------------------------------------------------------------------

## 23. Recommended Startup Order

For the easiest evaluation, use this order:

``` text
1. Start MySQL
2. Configure backend .env
3. Run composer install
4. Run php artisan key:generate (for a new .env)
5. Run migrations and seeders
6. Run php artisan optimize:clear
7. Run php artisan serve
8. Open another terminal
9. Run npm install in frontend
10. Run npm run dev
11. Open the Vite URL
12. Login/Register and test CampusCoin
```

------------------------------------------------------------------------

## 24. Quick Evaluation Flow

A TechWiz evaluator can verify the major modules using the following
flow:

``` text
1. Open CampusCoin landing page
2. Register a student using a valid email
3. Login as student
4. Add income and expense transactions
5. Test AI category suggestion and manual category selection
6. Create/manage categories
7. Set a budget and review budget status
8. Open Reports
9. Open AI Insights / Forecast
10. Review Saving Tips and Bookmarks
11. Test profile/accessibility/theme features
12. Logout
13. Login using Admin credentials
14. Review Admin Dashboard
15. Review Users
16. Review Default Categories
17. Create/review Announcements
18. Open Contact Messages
19. Submit a Contact Us message from the public website
20. Confirm it appears in Admin Contact Messages
21. Reply to the message using a valid recipient email
22. Review Statistics
23. Test Forgot Password with an authentic email
```

------------------------------------------------------------------------

## 25. Important Environment Variables

The exact values depend on the evaluator's local environment.

``` env
APP_NAME=CampusCoin
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=campuscoin
DB_USERNAME=root
DB_PASSWORD=

MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=YOUR_PROJECT_EMAIL@gmail.com
MAIL_PASSWORD=YOUR_GMAIL_APP_PASSWORD
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=YOUR_PROJECT_EMAIL@gmail.com
MAIL_FROM_NAME="CampusCoin"

GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Never publish real API keys, database passwords, or Gmail App Passwords
in the repository.

------------------------------------------------------------------------

## 26. Troubleshooting

### Laravel API does not start

Run:

``` bash
composer install
php artisan optimize:clear
php artisan serve
```

Also verify that the terminal is opened in the directory containing
`artisan`.

### Database connection error

Check:

-   MySQL is running.
-   The database exists.
-   `DB_DATABASE` is correct.
-   `DB_USERNAME` and `DB_PASSWORD` match the local MySQL configuration.

Then run:

``` bash
php artisan optimize:clear
```

### Tables are missing

Run:

``` bash
php artisan migrate
php artisan db:seed
```

### Frontend does not start

Run from the frontend directory:

``` bash
npm install
npm run dev
```

### API returns 401 Unauthorized

-   Login again.
-   Confirm the authenticated user/token is available.
-   Confirm protected requests are being made after authentication.
-   Confirm the correct role is being used for admin-only pages.

### Email is not being received

Check:

-   Gmail SMTP credentials
-   Gmail App Password
-   `MAIL_FROM_ADDRESS`
-   recipient email spelling
-   spam/junk folder

Then run:

``` bash
php artisan optimize:clear
```

### AI category/insight request does not work

Check:

-   `GEMINI_API_KEY` exists in `.env`.
-   Internet connection is available.
-   Laravel configuration cache has been cleared.

Run:

``` bash
php artisan optimize:clear
```

CampusCoin may use learned/local categorization behavior for supported
transaction categorization when the external AI service is unavailable.

### CORS / Frontend cannot reach backend

Confirm both servers are running:

``` text
Laravel: http://127.0.0.1:8000
React:   URL shown by Vite
```

Also verify that the frontend Axios/API configuration points to the
Laravel API URL expected by the submitted project.

------------------------------------------------------------------------

## 27. Security Notes

-   Never upload the real `.env` file to a public repository.
-   Never expose `GEMINI_API_KEY`.
-   Never expose Gmail App Passwords.
-   Never expose production database credentials.
-   Passwords should remain hashed in the database.
-   Admin functionality is protected by role-based authorization.
-   Student financial data is protected by authentication.
-   Use valid test credentials only for project evaluation.

------------------------------------------------------------------------

## 28. Main CampusCoin Features

-   Student registration and login
-   Role-based student/admin access
-   Student profile management
-   Income and expense transactions
-   Transaction editing/deletion
-   Transaction history
-   Recurring transaction support
-   CSV transaction import
-   Default and custom categories
-   AI-assisted category suggestion
-   Learned category corrections
-   Manual AI-category override
-   Monthly budgets
-   Budget alerts/notifications
-   Financial reports
-   Charts and visual summaries
-   Report export
-   AI-generated spending insights
-   Spending-pattern analysis
-   Forecasting
-   Duplicate/unusual transaction detection
-   Personalized saving tips
-   Pin/dismiss saving tips
-   Insight bookmarks
-   Admin dashboard
-   User administration
-   Default-category administration
-   Announcements
-   Admin statistics
-   Public Contact Us
-   Admin Contact Messages
-   Email reply workflow
-   Forgot/Reset Password by email
-   Responsive design
-   Light/Dark mode
-   Font-size accessibility controls
-   Mobile/collapsible dashboard navigation

------------------------------------------------------------------------

## 29. Notes for TechWiz Evaluation

CampusCoin has been developed as an end-to-end student finance solution
using React, Laravel, and MySQL.

External services require local configuration:

-   **Gemini AI:** requires a valid Gemini API key.
-   **Email:** requires valid Gmail SMTP credentials/App Password.
-   **MySQL:** must be running and configured in `.env`.

The project intentionally does not include real secret keys in this
README.

Before final submission, replace only the clearly marked **Admin** and
**Demo Student** credential placeholders in Section 12 with the exact
test accounts included in the submitted database/seeders.

------------------------------------------------------------------------

## 30. Team

**Project:** CampusCoin\
**Competition:** TechWiz 7\
**Development Period:** 24 September 2026 -- 27 September 2026

**Team Members** - Farwa - Sidra - Maham - Aysha - Omaima - Basil

**Primary Work Distribution** - Frontend: Maham, Omaima, Basil -
Backend: Farwa, Sidra, Aysha

------------------------------------------------------------------------

## 31. Final Run Checklist

Before submitting or demonstrating CampusCoin, verify:

-   MySQL is running.
-   Backend `.env` is configured.
-   Database migrations are complete.
-   Seeders are complete.
-   Admin account exists.
-   Demo student account exists or registration works.
-   Laravel backend is running.
-   React frontend is running.
-   Login works.
-   Student Dashboard works.
-   Transactions work.
-   Categories work.
-   Budgets work.
-   Reports work.
-   Insights work.
-   Saving Tips work.
-   Contact Us messages reach Admin Contact Messages.
-   Admin can reply to Contact Us messages.
-   Forgot Password email works with an authentic email.
-   Gemini API key is configured for AI features.
-   No secret API key/App Password is included in the repository README.

------------------------------------------------------------------------

**CampusCoin -- Smarter Student Finance Management**
