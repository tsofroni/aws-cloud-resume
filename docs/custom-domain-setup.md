# Custom Domain Setup Guide

Step-by-step instructions for putting the resume site and the portfolio projects on a custom domain, using the AWS Console.

| Hostname | Points to |
|----------|-----------|
| `theosofroni.com` | Resume site (CloudFront `d3jjrhbl4ro04n.cloudfront.net`) |
| `www.theosofroni.com` | Redirects (301) to `theosofroni.com` |
| `tasks.theosofroni.com` | Serverless Task App (CloudFront `d2itdwdva21zqi.cloudfront.net`) |
| `finance.theosofroni.com` | Serverless Finance Tracker (CloudFront `d26zhhheo6j6pg.cloudfront.net`) |

**Estimated time**: 45–60 minutes of clicking, plus waiting time for registration (minutes to a few days) and certificate validation (usually under 30 minutes)

---

## Costs

| Item | Cost |
|------|------|
| `.com` domain registration (Route 53) | about $15 per year (the exact price is shown at checkout) |
| Route 53 hosted zone | $0.50 per month |
| Route 53 DNS queries | fractions of a cent at portfolio traffic |
| ACM public certificate | free |
| CloudFront Function (www redirect) | free tier covers 2 million invocations per month |

**Total**: roughly $21 per year.

---

## Prerequisites

- Signed in to the AWS Console with the account that hosts the three CloudFront distributions above
- A payment method on the account. AWS credits can't be used to pay for domain registration.
- Access to the email address you will enter as the domain's registrant contact

---

## Step 1 — Make sure the account can register domains

AWS blocks domain registration on some new accounts as a fraud-prevention measure. That is what happened on the first attempt. Before buying, check whether the block is still in place:

1. Go to **Route 53 → Registered domains → Register domains**
2. Search for `theosofroni.com`, select it and click **Proceed to checkout**
3. If checkout lets you continue to the contact details page, skip to [Step 2](#step-2--register-theosofronicom)

If you get an error such as *"We can't finish registering your domain"* or a message that registration isn't available for your account:

### 1a. Ask AWS Support to lift the restriction (free)

Basic support is free and covers domain registration issues.

1. Go to **Support Center → Create case**
2. Choose **Account and billing**
3. Service: **Route 53 Domains** (or **Domains** / **Domain registration**, depending on the list)
4. Use a message like:

   > Hello, I would like to register the domain theosofroni.com with Route 53 Domains, but registration is blocked for my account (account ID: `<your account ID>`). The error message was: `<paste the exact error>`.
   >
   > I use this account for my personal portfolio: a resume website and several serverless projects (S3, CloudFront, Lambda, API Gateway, DynamoDB, Cognito) that have been running on this account for several months. The domain will be used for the resume site and project subdomains.
   >
   > Could you please enable domain registration for this account? Thank you.

5. Click **Submit**

Basic support has no guaranteed response time. Replies usually take a few days. Some people report waiting longer.

### 1b. Alternative: register the domain somewhere else

If you'd rather not wait, buy `theosofroni.com` from another registrar (for example Cloudflare Registrar, INWX or IONOS) and keep DNS in Route 53:

1. Buy the domain at the other registrar
2. In AWS go to **Route 53 → Hosted zones → Create hosted zone**
   - **Domain name**: `theosofroni.com`
   - **Type**: Public hosted zone
3. Open the new hosted zone and copy the four name servers from the **NS** record (they look like `ns-123.awsdns-45.com`)
4. At the other registrar, replace the domain's name servers with these four
5. Wait for the change to spread (usually under an hour, up to 48 hours), then continue with [Step 3](#step-3--request-a-tls-certificate)

Everything after this point works the same either way. If you want, you can transfer the domain into Route 53 later; registrars lock new domains against transfer for 60 days.

---

## Step 2 — Register `theosofroni.com`

1. Go to **Route 53 → Registered domains → Register domains**
2. Search for `theosofroni.com` and click **Select**, then **Proceed to checkout**
3. **Duration**: 1 year
4. **Auto-renew**: On (otherwise the site goes offline when the domain expires)
5. Click **Next**
6. **Contact information**: your real details. ICANN requires valid contact data.
   - Leave **Privacy protection** turned on. It hides your name, address and phone number from public WHOIS lookups.
7. Click **Next**, review, accept the terms and click **Submit**

### 2a. Verify the contact email (important)

Within a few minutes you receive an email from AWS (`noreply@registrar.amazon.com` or similar) asking you to confirm the registrant email address. **Click the link within 15 days**, or the domain is suspended and stops resolving.

### 2b. Wait for registration to complete

- Check the progress under **Route 53 → Registered domains → Requests**
- Registration usually completes within minutes. Some cases take a few days.
- When it is done, Route 53 has created a **hosted zone** for `theosofroni.com` automatically (**Route 53 → Hosted zones**). This is where all DNS records go.

---

## Step 3 — Request a TLS certificate

CloudFront needs a certificate for every hostname it serves. One certificate for `theosofroni.com` plus the wildcard `*.theosofroni.com` covers `www`, `tasks` and `finance`.

> **The certificate must be in `us-east-1` (N. Virginia).** CloudFront only reads certificates from that region. A certificate created in `eu-central-1` won't show up in the CloudFront dropdown.

1. Switch the console region to **US East (N. Virginia) us-east-1**
2. Go to **Certificate Manager (ACM) → Request certificate**
3. **Certificate type**: Request a public certificate → **Next**
4. **Fully qualified domain name**: `theosofroni.com`
5. Click **Add another name to this certificate** and enter `*.theosofroni.com`
6. **Validation method**: DNS validation
7. **Key algorithm**: RSA 2048 (default)
8. Click **Request**
9. Open the certificate (status *Pending validation*) and click **Create records in Route 53**, then **Create records**
10. Wait until the status changes to **Issued** (usually 5–30 minutes; refresh the page)

Switch the console region back to `eu-central-1` afterwards.

---

## Step 4 — Connect the resume site

### 4a. Add the domain names to the CloudFront distribution

1. Go to **CloudFront → Distributions** and open the resume distribution (`d3jjrhbl4ro04n.cloudfront.net`)
2. On the **General** tab, under **Settings**, click **Edit**
3. **Alternate domain name (CNAME)**: add `theosofroni.com` and `www.theosofroni.com`
4. **Custom SSL certificate**: select the certificate from Step 3
5. **Security policy**: TLSv1.2_2021 (recommended)
6. Click **Save changes**

The status shows *Deploying* for a few minutes. Newer consoles may offer an **Add domain** wizard on the General tab instead; it does the same thing.

### 4b. Create the DNS records

1. Go to **Route 53 → Hosted zones → theosofroni.com → Create record**
2. Record for the apex domain:
   - **Record name**: leave empty
   - **Record type**: A
   - **Alias**: On
   - **Route traffic to**: Alias to CloudFront distribution → select `d3jjrhbl4ro04n.cloudfront.net`
3. Click **Add another record** and repeat with **Record type** AAAA (IPv6)
4. Click **Add another record** twice more and create the same A and AAAA alias records with **Record name** `www`
5. Click **Create records**

### 4c. Redirect www to the main domain

Without this, the site answers on both hostnames with duplicate content. A small CloudFront Function sends `www.theosofroni.com` visitors to `theosofroni.com` with a permanent redirect.

1. Go to **CloudFront → Functions → Create function**
   - **Name**: `resume-www-redirect`
   - **Runtime**: `cloudfront-js-2.0`
2. Replace the example code with:

   ```javascript
   function handler(event) {
     var request = event.request;
     var host = request.headers.host.value;
     if (host.startsWith("www.")) {
       return {
         statusCode: 301,
         statusDescription: "Moved Permanently",
         headers: { location: { value: "https://" + host.substring(4) + request.uri } }
       };
     }
     return request;
   }
   ```

3. Click **Save changes**, then open the **Publish** tab and click **Publish function**
4. Go to the resume distribution → **Behaviors** → select the default behavior → **Edit**
5. Under **Function associations**, **Viewer request**: Function type **CloudFront Functions**, Function ARN **resume-www-redirect**
6. Click **Save changes**

### 4d. Check it

After the distribution finishes deploying:

```bash
nslookup theosofroni.com                   # returns CloudFront IP addresses
curl -I https://theosofroni.com             # HTTP/2 200
curl -I https://www.theosofroni.com         # HTTP/2 301, location: https://theosofroni.com/
```

Or open both addresses in a browser. The padlock should show a valid certificate for `theosofroni.com`.

---

## Step 5 — Connect the project subdomains

Repeat Steps 4a and 4b for each project, using the same wildcard certificate. There is no www redirect for subdomains.

| Distribution | Alternate domain name | Route 53 record name |
|--------------|-----------------------|----------------------|
| Task App (`d2itdwdva21zqi.cloudfront.net`) | `tasks.theosofroni.com` | `tasks` (A + AAAA alias) |
| Finance Tracker (`d26zhhheo6j6pg.cloudfront.net`) | `finance.theosofroni.com` | `finance` (A + AAAA alias) |

### 5a. Allow the new address in Cognito (Task App)

The task app's sign-in only redirects to addresses its Cognito app client allows. Add the new address **before** switching the app over, and keep the old one until everything works:

1. Go to **Cognito → User pools →** the task app's user pool **→ App integration → App clients** → open the app client
2. Under **Login pages**, click **Edit**
3. **Allowed callback URLs**: add `https://tasks.theosofroni.com`
4. **Allowed sign-out URLs**: add `https://tasks.theosofroni.com`
5. Click **Save changes**

The app itself also sends its own address to Cognito (`VITE_COGNITO_REDIRECT_URI` and `VITE_COGNITO_LOGOUT_URI` in `frontend/app/.env`). That's a code change; see Step 6.

The Finance Tracker gets the same treatment once its Cognito sign-in is set up (see that repository's `docs/cognito-setup.md`).

---

## Step 6 — Update the code

Once the domains work, the code and docs need to point at them. Ask Claude (or do it by hand):

- **Resume site**: `og:url` and a `canonical` link in `frontend/index.html`, project "Live Site" links, README links
- **Task App**: `VITE_COGNITO_REDIRECT_URI` and `VITE_COGNITO_LOGOUT_URI` in `frontend/app/.env` → `https://tasks.theosofroni.com`, plus the README demo link
- **Finance Tracker**: README demo link and its Cognito redirect URIs
- **LinkedIn / GitHub profiles**: the website field

The old `*.cloudfront.net` addresses keep working, so nothing breaks in the meantime.

---

## Troubleshooting

| Symptom | Cause and fix |
|---------|---------------|
| Certificate doesn't appear in the CloudFront dropdown | It was requested in the wrong region. Request it again in **us-east-1**. |
| Certificate stuck in *Pending validation* | The validation CNAME records are missing. Open the certificate and click **Create records in Route 53** again. With an external registrar, check that its name servers point to Route 53. |
| `CNAMEAlreadyExists` when saving the distribution | The hostname is already attached to another distribution. Remove it there first. |
| Browser shows a certificate error | The distribution still uses the default `*.cloudfront.net` certificate. Select the custom certificate in Step 4a. |
| `nslookup` finds nothing | DNS hasn't propagated yet (wait up to an hour), the alias record is missing, or the domain is suspended because the contact email wasn't verified (Step 2a). |
| 403 from CloudFront on the new hostname | The hostname wasn't added as an alternate domain name on that distribution. |
| Task App sign-in fails with `redirect_mismatch` | The new address isn't in the Cognito app client's allowed callback URLs (Step 5a), or `.env` still sends the old address. |

---

## Moving to Terraform later

The `terraform/` folder (kept local, not in Git) recreates the resume site as a new stack: S3, CloudFront with www redirect, ACM certificate, Route 53 records, API Gateway, Lambda and DynamoDB. It passes `terraform validate`. When switching over:

1. **Free the hostnames first.** A hostname can only be attached to one CloudFront distribution. Remove `theosofroni.com` and `www.theosofroni.com` from the manual distribution before `terraform apply` (the site is unreachable on those names for a few minutes). The Route 53 records and certificate validation records are taken over automatically (`allow_overwrite`).
2. **Point the frontend at the new API.** The stack creates a new API Gateway URL (`terraform output api_url`); update `API_URL` in `frontend/app.js`.
3. **Carry over the visitor count.** The new DynamoDB table starts at zero. Copy the current number into the new table's `resume` item (`visits` attribute) if you want to keep it.
4. **Update the GitHub Actions variables** `S3_BUCKET_NAME` and `CLOUDFRONT_DISTRIBUTION_ID` (`terraform output`), and allow the deploy role to write to the new bucket and invalidate the new distribution.
5. **Store the Terraform state remotely.** The state is currently local. An S3 backend with `use_lockfile = true` keeps it safe and shareable.
6. **Clean up** the old manual resources once the new stack is live.
