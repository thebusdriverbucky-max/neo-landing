# Landing page with bookings and an admin panel

A one-page website for a small business. Visitors see your services and send a booking request. You read the requests and change every text and photo in the admin panel.

**[Live demo](https://neo-landing-psi.vercel.app)** (without the admin panel) · **[Get this website](https://www.ownyourwebsite.app/websites/business-landing)** · **[Setup guide](https://www.ownyourwebsite.app/help)**

<p>
  <img src="docs/images/home.jpg" width="49%" alt="First screen with a large photo, a heading and a booking button">
  <img src="docs/images/gallery.jpg" width="49%" alt="Photo gallery of the business">
  <img src="docs/images/admin-content.png" width="49%" alt="Admin panel: editing the texts and photos of the page">
  <img src="docs/images/admin-messages.png" width="49%" alt="Admin panel: booking requests with name, phone, date and message">
</p>

*Top: what visitors see. Bottom: the admin panel. The business and the data are invented.*

## What it does

- **Everything on one page.** A banner, about, services, a photo gallery, a booking form and contacts.
- **Booking requests.** Visitors leave a name, phone, email, date and message. You read them in the admin panel and can get an email about each one.
- **Edit without code.** Texts, photos, services, opening hours and contacts are changed in the admin panel and appear on the site at once.
- **Photos.** Upload them through your Cloudinary account or paste a link.
- **Legal pages.** Privacy policy, terms and cookies, with a consent banner.
- **Ready for phones and search engines.** The title, description, icon and link preview are set in the admin panel, and the sitemap is built in.

## Getting started

1. [Buy a license](https://www.ownyourwebsite.app/websites/business-landing). The key arrives by email.
2. Follow the [deployment guide](https://www.ownyourwebsite.app/docs/deploy?project=landing). The [environment builder](https://www.ownyourwebsite.app/env-builder?project=landing) helps you collect the settings.
3. Open `/admin`, sign in with your password and replace the sample texts: [first launch](docs/deployment.md#first-launch).

Need another design or extra features? [Order a custom version](https://www.ownyourwebsite.app/custom-order).

## Under the hood

Next.js 15 (App Router), React 19, TypeScript, PostgreSQL with Prisma, Tailwind CSS 4, Framer Motion, Cloudinary, Resend.

- **Closed admin panel.** One password, checked in constant time, and a signed session in an httpOnly cookie that ends after 24 hours.
- **Safe form and uploads.** Every field is checked on the server. Photos are accepted only as JPEG, PNG or WebP up to 4 MB, and the storage keys never reach the browser. [Details](docs/security.md)
- **More than 20 tests** run on every push, together with type checks, lint, a production build on PostgreSQL 16 and a check that migrations match the schema.
- **Safe updates.** Migrations run during the deploy, and sample content never overwrites what the owner has edited.

## Documentation

[Deployment](docs/deployment.md) · [Booking form and photo upload](docs/security.md)

## License and support

The code is open to read, but it is not open source: a website that uses it needs a license. One license covers one website. See [LICENSE](LICENSE).

Questions: [contact form](https://www.ownyourwebsite.app/contact) or [support@ownyourwebsite.app](mailto:support@ownyourwebsite.app).
