# Booking form and photo upload

The public booking route validates and normalizes name, phone, email, date, and
message fields before writing them. User-controlled values are HTML-escaped in
the optional Resend notification. Configure `ADMIN_EMAIL`, `RESEND_API_KEY`, and
`EMAIL_FROM` together to enable those notifications; verify the sender/domain in
Resend before relying on delivery.

The admin upload route accepts JPEG, PNG, and WebP images up to 4 MiB (Vercel
rejects function request bodies above 4.5 MB). SVG and
other formats are rejected. Cloudinary credentials are server-only and must not
use a `NEXT_PUBLIC_*` name.

Production must protect `/api/admin/login` and `/api/booking` with either:

- both `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`; or
- external hosting/WAF rate-limit rules for those exact paths.

When Upstash is configured, the application uses a distributed fixed-window
counter. If the Upstash configuration is incomplete or the provider fails, it
falls back to a per-instance in-memory limit (weaker, but it never locks out
visitors or the owner) and the admin panel shows a warning with the cause until
Upstash responds again. Without Upstash, the application assumes the documented
external WAF protection. Header-based identity trusts only Vercel's managed client-IP
header, so non-Vercel hosting must provide an equivalent trusted-proxy contract
or adapt the helper before commercial use. Add CAPTCHA/Turnstile to the booking
form if the site's abuse profile requires stronger bot protection.
