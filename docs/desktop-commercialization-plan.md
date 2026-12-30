# H3 Studio — Desktop App, Community / Pro, and Payments Plan

Date: November 24, 2026
Status: Planning and scope definition. This does not mean the plan has been implemented or is ready for sale.

## User decisions and boundaries

- H3 Studio will become a standalone desktop application.
- There will be free and paid access. Motion, Game/Sprites, and AI Influencer are candidates for commercial packages.
- The existing open-source repository will not be deleted. Rights already granted under MIT will not be revoked.
- Which existing features belong in each new package is not yet final; no access restrictions will be added to the app today.
- This is a development plan, not an instruction to open a payment account, form a company, collect payments, download models, or publish anything.
- Existing high / medium / low product priorities remain unchanged. Desktop and commercial transition work is separate; the starting order will be clarified with the user.

## 1. License and product inventory

1. Identify the latest public release, tag, and commit; record its features and licenses. The current local working tree does not count as a published release.
2. Inventory our own code, third-party contributions, copied components, and dependencies separately. Verify contribution rights for any closed package.
3. Preserve usage and distribution rights for existing MIT releases. A paid package does not prevent use of or forks from earlier copies.
4. Define the package and license boundary between Community code and future proprietary Pro modules. Hiding a UI button alone is not an access-control system.
5. Review distribution terms for MiniMax H3, H3 Image, each LoRA, ComfyUI, FFmpeg, and all other packages by version. The top-level MIT license does not replace their licenses. Evaluate GPL distribution and source-provision obligations alongside the package architecture; using a separate process does not by itself resolve licensing.
6. Do not enable sales or access in a country until the H3 model license's regional scope, commercial interface notice, license/NOTICE, user terms, and any required permissions are complete. A payment account based in Türkiye does not provide worldwide model authorization. Review H3 Image terms separately.
7. The product name should communicate the app's independent identity without implying an official partnership with MiniMax.

Exit criteria: a versioned feature inventory, ownership records, and a list of distributable components; uncertain licenses resolved.

## 2. Community / Pro draft

- Community: open-source installation path, published core production features, and access to existing projects. User files must remain intact when moving to the free version.
- Pro candidates: advanced Motion editing/masks/tracking/batch jobs; advanced Game/Sprites editing, atlases, and engine export; AI Influencer identity and series-production workflows when complete.
- These examples are not implemented capabilities or firm package commitments. In particular, the AI Influencer preview tab does not count as a finished product.
- Existing Motion/Sprites features may be included in an official paid package; clearly explain that the historical MIT release can still be installed for free. Show users what additional value they are buying.
- Consider one Community + Pro package at launch instead of many separate module subscriptions. Internal access permissions should still be tracked by module.
- Do not imply that local GPU generation includes cloud generation credits. If cloud compute is added, treat it as a separate product and cost model.
- Prices are not set. Compare monthly/annual subscriptions with a one-time version license. Subscription is the initial candidate for ongoing feature development; if a one-time license is offered, state update and support periods clearly.

Exit criteria: approved Community/Pro status for each feature, support scope, behavior after subscription expiration, and pricing model.

## 3. Standalone desktop architecture

- Initial target: Windows + supported NVIDIA GPU. Do not promise support for other platforms before validation.
- Keep the existing HTML/CSS/JS interface; choose an Electron or Tauri shell through a small packaging experiment. Compare size, video playback, WebView dependencies, updates, and process management.
- The app will manage the Studio Python server and ComfyUI as separate local processes. Replace fixed Pinokio paths and ports with configurable roots, dynamic ports, and health checks.
- The local API will listen only on loopback; add a random session token, origin checks, and shell communication boundaries. Do not grant remote web content access to local files or the terminal.
- Keep program files, models, projects, outputs, and caches in separate directories. Updating the app must not modify user data.
- Prepare Python/ComfyUI and compatible dependency versions from a pinned manifest during first setup; provide error logs and a repair flow.
- Do not bundle model weights in the small installer. After license acceptance, allow selective downloads through a model manager with size/free-space checks, resume, and checksum verification.
- Check GPU/VRAM/RAM/driver and provide a clear result for unsupported devices. Hardware incompatibility should not first appear after payment.
- Pinokio installation may be imported by choice: existing models can be reused with the user's approval. Do not move or delete the active installation; validate migration with project copies.
- Show wait/cancel behavior for active production during shutdown; manage only processes started by this app.

Exit criteria: installation, launch, model download, production, shutdown, and existing-project import work on a clean Windows machine without Pinokio.

## 4. Payment provider and business preparation

Initial candidate: Paddle Merchant of Record. Its service for businesses in Türkiye is listed, but account, product, and business approval is not guaranteed. Accurately disclose AI software, licensed model distribution, and target countries to the provider.

- A Merchant of Record handles payment, sales tax/VAT, and some related commercial processes as the seller of record to the buyer. It does not remove our Turkish income/corporate tax, accounting, or business obligations. Clarify business type and records with a local accountant.
- Alternative: iyzico Virtual POS. Evaluate it for Türkiye-focused payments; separately verify company/application documents and eligibility for foreign cards, currencies, and subscriptions. Do not assume it has the same tax and seller-responsibility model as an MoR.
- Do not select Lemon Squeezy for a new project: its official notice says it stopped new registrations on November 16, 2026 and will stop processing transactions on March 31, 2027. Do not assume Stripe Managed Payments automatically supports Türkiye.
- Recheck commissions, currency conversion, payout schedule, refund/dispute fees, and support terms when signing, and include them in net-revenue calculations. This document makes no fixed-rate or pricing commitment.
- Prepare the product site, package descriptions, support address, privacy policy, terms of use/license, refund policy, and subscription cancellation policy.
- Check countries supported by the provider separately from countries allowed by the model license. Provider approval is not model permission.

## 5. Purchase → Pro access flow

1. The user sees the package, price, renewal terms, supported hardware, and country eligibility on the Pro screen.
2. The purchase button opens the provider's hosted checkout in the system browser. Card details never pass through Studio or our server.
3. The payment provider sends a signed webhook to our public HTTPS license server. A localhost webhook target on the user's computer is not acceptable.
4. The server verifies the signature and event ID, and safely handles duplicate or out-of-order notifications. A browser redirect saying “payment successful” does not by itself enable Pro.
5. Module entitlements are created from verified payment/subscription status and linked to a user account or license key. Keep traceable records using payment-provider IDs.
6. The app activates through a short-lived browser login flow or license key. Account vs. key is a product decision; the initial draft uses email login plus device management in the account.
7. The license server issues a signed entitlement that the app can verify. The signing private key and payment API secrets stay on the server; the client contains only the verification key.
8. Pro modules are downloaded after entitlement verification; verify package signatures and hashes. A JavaScript boolean alone is not access control; recognize that local software cannot provide absolute copy protection.
9. Users can manage renewal, cancellation, invoices, and devices from the account screen, with a link to the payment provider's customer portal.

## 6. License lifecycle

- Proposal: activation on two devices; this is not a final decision. Users should be able to remove an old device, and support should be able to reactivate access.
- Proposal: 14 days of offline use after the last successful verification; the duration and refresh schedule require a product decision. The app should clearly say that internet access is required for initial activation.
- On cancellation, access remains through the paid period. Failed payments receive a defined grace period and clear warning. Refund, chargeback, and expiration are handled as separate states.
- Losing access does not delete projects or outputs. Preserve opening existing work and exporting user files. Do not interrupt local production already underway because of periodic license checks; restrict new Pro jobs as appropriate.
- A license-server outage must not immediately lock out every customer; apply the offline policy. If a perpetual license is offered, subscription rules do not apply to it.
- Data: necessary customer/payment reference, access status, and minimal device activation information. Do not upload videos, faces, or prompts for license checks. Redact secret keys, payment information, and personal data from logs.

## 7. Updates, distribution, and operations

- Signed Windows installer and app files, with a versioned download manifest; Community and Pro must read the same project format.
- Do not apply updates during active production. Back up projects and migrate schemas first; provide a rollback path from a broken release.
- Track the app shell, Studio, ComfyUI, custom nodes, and models with separate compatibility manifests. Do not pull the latest upstream code on every launch.
- Host Pro packages, update files, and license service behind separate access controls. Do not accidentally add proprietary Pro code or secrets to the public GitHub repository.
- Prepare backup, monitoring, webhook replay, account recovery, and support procedures for the license server.
- Fixed costs: domain, license server/database, package hosting and bandwidth, code signing, email, accounting, and support. Local GPU use does not eliminate these costs.

## 8. Implementation order and acceptance checks

1. Inventory and licensing decision: published release, contribution rights, country scope, and Community/Pro list.
2. Desktop technical experiment: current free workflow on a clean machine without Pinokio; no payment gate yet.
3. Installer/model manager/migration: interrupted download, insufficient disk, unsupported GPU, and older-project checks.
4. Provider application and pricing decision: product review, accountant input, policy pages; complete before live payments.
5. Sandbox payment and license service: successful/failed payment, forged signature, duplicate and out-of-order webhook, cancellation, renewal, refund, chargeback, and server outage checks.
6. Pro packaging: same entitlements in UI and local API; reject direct Community calls to Pro API, corrupt/mis-signed packages, and invalid licenses.
7. Closed beta: a small number of test users in allowed markets; device replacement, offline launch, expiration, project preservation, and update rollback checks.
8. Launch: clearly state price, country limits, hardware, renewal/cancellation, and the status of the older free release; verify a real small payment/refund end to end.

## Decisions to finalize

- Sole proprietorship/company and payment-provider approval.
- Package boundaries, price, subscription or version license, and whether existing users receive a transition discount.
- First supported countries and required MiniMax permissions.
- Electron/Tauri choice; compatibility of the separate Pro package architecture with dependency licenses.
- Account or key, device count, offline period, and support commitment.

## Official sources reviewed

Checked November 24, 2026; verify again before sales:

- H3 model license: https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE
- Paddle Türkiye: https://www.paddle.com/billing/turkey
- Paddle supported countries: https://www.paddle.com/help/start/intro-to-paddle/which-countries-are-supported-by-paddle
- Paddle webhook signature verification: https://developer.paddle.com/webhooks/about/signature-verification/
- iyzico Virtual POS application: https://www.iyzico.com/isim-icin/sanal-pos
- Lemon Squeezy closure notice: https://docs.lemonsqueezy.com/migration

No packaging, payment integration, access restriction, or publication was performed as part of this planning document.
