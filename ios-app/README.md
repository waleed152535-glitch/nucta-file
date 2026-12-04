# Nucta Filings for iPhone, iPad and Mac

The app is a native shell (Capacitor 8) around www.nuctafilings.co.uk. Its
screens are the website's own pages, so every website deploy reaches the
app at once, with no new App Store version. A new app build is only needed
when something in this folder changes.

What the app adds to the website (see `components/NativeBridge.tsx`):

- Face ID / Touch ID lock when the app opens and after 5 minutes away
  (Account → App lock to turn it off on that device)
- Documents (PDF, XML, iXBRL, calendar) open in the iOS share sheet:
  save to Files, print, AirDrop, email
- Document views ("View") open in a panel over the page
- An offline screen with "Try again" when there's no connection
- Status bar colour that follows the theme; the notch, Dynamic Island and
  home indicator are kept clear
- Runs on Apple silicon Macs as the iPad app ("Designed for iPad")

Bundle ID: `uk.co.nuctafilings.app`.

## One-time setup (about 20 minutes, no Mac needed)

1. **App Store Connect → Apps → + → New App**
   - Platform: iOS. Name: Nucta Filings. Primary language: English (U.K.).
   - Bundle ID: `uk.co.nuctafilings.app`. If it isn't in the list yet, create
     it at developer.apple.com → Certificates, IDs & Profiles → Identifiers →
     + → App IDs → App, with that exact bundle ID.
   - SKU: `nucta-filings-ios`.
2. **App Store Connect → Users and Access → Integrations → App Store Connect API → +**
   - Name: GitHub builds. Access: **Admin** (needed so the build can create
     its own signing certificate).
   - Download the `.p8` file (Apple only lets you download it once) and note
     the **Key ID** and the **Issuer ID** shown above the list.
3. **developer.apple.com → Membership details**: note the 10-character **Team ID**.
4. **GitHub → the nucta-file repository → Settings → Secrets and variables → Actions → New repository secret**, four times:
   - `APPLE_TEAM_ID`: the Team ID
   - `ASC_KEY_ID`: the Key ID
   - `ASC_ISSUER_ID`: the Issuer ID
   - `ASC_KEY_P8`: open the `.p8` file in Notepad and paste all of it,
     including the BEGIN and END lines

## Building

GitHub → Actions → **iOS app → TestFlight** → Run workflow. It takes about
15 minutes. The build appears in App Store Connect → TestFlight about 10–30
minutes later, after Apple processes it. Install the TestFlight app on your
iPhone to try it.

## Sending it to App Review

In App Store Connect, on the app's version page:

- Screenshots: 6.9" iPhone (1320 × 2868) and 13" iPad (2064 × 2752).
- Privacy policy URL: https://www.nuctafilings.co.uk/privacy
- Support URL: https://www.nuctafilings.co.uk/contact
- Category: Finance. Age rating: 4+.
- **App Review information → Sign-in required**: give Apple a demo account
  (email and password) with an example company and a prepared return. Apple
  rejects apps that need an account if no demo login is given.
- **Notes for review** (suggested): "Nucta Filings prepares UK company
  accounts and Corporation Tax returns and files them with HMRC and Companies
  House. The demo account has an example company. The app adds Face ID
  locking, the share sheet for filed documents, and an offline screen.
  Accounts can be deleted under Account → Delete your account."
- App Privacy: data collected is contact info (name, email) and financial
  info (company figures you enter), used for app functionality, linked to
  the user, not used for tracking.

## Payments

Filing is free while Nucta Filings launches, so the app has nothing to pay
for. Before charging is switched on, decide how the app handles fees: Apple's
rules (3.1.1) normally require in-app purchase for digital services bought
inside an app. Until that's decided, keep payment buttons out of the app.

## Files

- `capacitor.config.json`: the website address, the app's name and look
- `www/`: the offline screen (the app shows the website itself)
- `ios/App`: the Xcode project (icons in `App/Assets.xcassets`)
- `../.github/workflows/ios-testflight.yml`: the cloud build
