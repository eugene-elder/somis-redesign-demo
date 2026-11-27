# Somis Nut House V1: switchover and cutover runbook (option b)

> **STATUS: PLAN ONLY. Every live step below WAITS for three things:**
> 1. **Hosting chosen** (on hold until Eugene decides),
> 2. **A verified full backup** of the current site taken **that same day**, and
> 3. **Chief of Staff approval** for that specific step.
>
> Nothing here has been done to somisnuthouse.com, its DNS, hosting or email. The demo at
> https://eugene-elder.github.io/somis-redesign-demo/ is a mock-up only.

## The plan in one paragraph
The new site goes live at a temporary address, **new.somisnuthouse.com**, on the new host. The old site stays at somisnuthouse.com with only a thin "Try our new website" bar added. The new site has a "Prefer the old site?" link in its top bar and footer. Both say the **carts are separate**: finish checkout on the site you started on. Later, at cutover, the main domain points to the new site, the old one moves briefly to old.somisnuthouse.com, then it is retired and old product URLs 301-redirect to the new ones.

## Phase 1: switchover (both sites live)

### Step 0. Verified full backup (that day) — WAITS
- Full backup of the current site: files (wp-content, uploads, plugins, themes, wp-config.php) **and** the database export, from cPanel or the host's backup tool.
- **Verify it**: download it, check the archive opens and the SQL dump includes the `wp_posts`, `wp_postmeta`, `wp_options` and WooCommerce order tables, and note file sizes and the date/time.
- Store a copy off the server (not only on the same host).
- Note: IT Bot's earlier backup attempt was stuck at the cPanel login. That has to be solved first.

### Step 1. Hosting chosen — WAITS
- Eugene picks the host (and whether email lives there). Build the new WordPress + WooCommerce site there.
- Import products as **one product with options** (variety or flavor, and size), using `redirect-map.csv` and `DATA-REVIEW.md`. Import products only, not customers.
- Payments: a card processor that deposits straight to the bank (e.g. WooPayments or Stripe), to confirm with Eugene. No PayPal (Rebecca, Nov 27, 2026).
- Shipping: enable WooCommerce Shipping (shown today as "WooCommerce Services", installed but off) for labels. Checkout rates come from the shipping software by weight and ZIP, with zones West (CA, NV, OR, AZ), all other states, and Alaska & Hawaii. No free shipping. No international or military addresses; US territories OK. Store pickup has no shipping charge.
- **No account import:** start fresh. Customer accounts are NOT carried over from the old site (Rebecca, Nov 27, 2026: many address problems). Old orders stay in the old site's backup.
- Order email must be working and tested before launch (it depends on the email decision).

### Step 2. DNS for the temporary address — WAITS
- Add one record only: `new.somisnuthouse.com` → the new host (A or CNAME, as the host specifies). TTL 300.
- Do **not** touch the apex `somisnuthouse.com` A record, MX, SPF, DKIM or DMARC at this step.
- Today's DNS for reference (from IT Bot, Nov 18): A 107.161.23.47 (RamNode atlshared7), MX mail.expertdatasolutions.net, Azure DNS, SPF (that IP + MailChannels), default DKIM, DMARC p=none.
- SSL certificate issued for new.somisnuthouse.com on the new host.

### Step 3. "Prefer the old site?" links on the new site — WAITS (built in demo)
- Top bar and footer link to https://somisnuthouse.com/ with the separate-cart note. Already shown in the demo.

### Step 4. Banner on the old site — WAITS
- Only after the backup in Step 0 and approval.
- Paste `banner-snippet.html` into a free site-wide snippet (for example WPCode, Body location) or a free notice-bar plugin. No cookies, no pop-up, no theme edits.
- Check it on desktop and iPhone: home, a product, cart, checkout. Make sure it doesn't cover the menu or the checkout button.
- Undo: delete or deactivate the snippet.

### Step 5. Testing while both are live
- New site: every page loads; options, limits, cart, checkout up to payment; one real low-value test order end to end with a refund; order email arrives in a Gmail inbox; the pick list prints and reads on a phone.
- Old site: still takes orders normally with the banner on.
- Daily automated check runs on the new site (pages, products, cart, checkout, no real payment).

## Phase 2: cutover (main domain to the new site) — WAITS
Do this on a quiet weekday morning, with a new verified backup of **both** sites taken that day.
1. Move the old site to `old.somisnuthouse.com` (add that DNS record, then update the old WordPress Site URL / Home URL, or use the host's domain alias). Keep it read-only if possible.
2. Point `somisnuthouse.com` and `www` at the new host. Change the new WordPress site URL from new.somisnuthouse.com to somisnuthouse.com (search-replace in the database).
3. Load the 301 redirects from `redirect-map.csv` (old_path → new_path) with the free Redirection plugin (CSV import) or server rules. Category and page URLs are mostly unchanged; product URLs for sizes and versions go to the merged product with the right option preselected.
4. Make `new.somisnuthouse.com` 301 to `somisnuthouse.com`.
5. Swap the banner: the old site (now at old.) says "We've moved: shop at somisnuthouse.com".
6. Leave MX and email DNS alone unless the email decision says otherwise.
7. After about 2 to 4 weeks with no old-site orders: retire old.somisnuthouse.com (keep the final backup).

## Testing after cutover
- 20 sample rows of `redirect-map.csv` return 301 to the right page and option (`curl -I`).
- Home, shop, product, cart and checkout work on desktop and iPhone; SSL valid on apex and www.
- A test order completes and its email arrives; Google Search Console sitemap resubmitted.

## Rollback
- **Banner problem**: deactivate the snippet. The old site is otherwise unchanged.
- **New site problem during switchover**: remove the banner and the new.somisnuthouse.com DNS record. Customers keep using the old site.
- **Cutover problem**: point `somisnuthouse.com` back to 107.161.23.47 (the old host), restore the old site's URL settings (or the same-day backup), and turn the redirects off. With TTL at 300, most visitors are back within minutes to an hour.
- Orders placed on the new site during a rollback window are exported and handled by hand.

## Approvals log
| Step | Needs | Approved by | Date |
|---|---|---|---|
| 0 Backup verified | | | |
| 1 Hosting chosen | Eugene | | |
| 2 DNS new. record | Chief of Staff | | |
| 4 Old-site banner | Chief of Staff | | |
| Cutover | Chief of Staff | | |
