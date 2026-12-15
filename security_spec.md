# Security Specification (`nitaara`)

## Data Invariants
1. Anyone visiting the storefront can read `products`, `categories`, and `settings/store` so the catalog and UPI checkout work without forcing customers to log in.
2. Only a verified administrator (`pranitapriyali@gmail.com` with `email_verified == true` or a UID present in `/admins/{uid}`) may create, update, or delete `products`, `categories`, or `settings/store`.
3. Only the primary store owner (`pranitapriyali@gmail.com` with `email_verified == true`) may create, update, or delete `/admins/{userId}` records—preventing self-assigned privilege escalation.
4. No collection exposes customer PII (customer emails, phone numbers, or delivery addresses are not stored in public Firestore collections).
5. All document IDs match `^[a-zA-Z0-9_-]+$` and `<= 128` chars.
6. All strings enforce explicit `.size()` bounds; `variants` arrays enforce `1 <= size() <= 10`; `createdAt` is immutable and equals `request.time` on creation; `updatedAt` equals `request.time` on creation and update.

## Dirty Dozen Adversarial Payloads
1. **Unauthenticated Product Create**: Anonymous visitor writes `/products/hacked` -> `PERMISSION_DENIED`.
2. **Non-Admin Signed-In Create**: Random Google user writes `/products/hacked` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email == 'pranitapriyali@gmail.com'` and `email_verified == false` writes `/products/item1` -> `PERMISSION_DENIED`.
4. **Self-Assigned Admin Escalation**: Non-owner user writes `/admins/<their-uid>` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Product**: Admin writes `/products/p1` with extra ghost field `isFeaturedHack: true` -> `PERMISSION_DENIED`.
6. **Negative Price / Type Poisoning**: Admin updates `/products/p1` with `price: -100` or `price: "100"` -> `PERMISSION_DENIED`.
7. **Unbounded Variants Array**: Admin writes `/products/p1` with `variants: []` or 11 items -> `PERMISSION_DENIED`.
8. **Oversized Description DoS**: Admin writes `/products/p1` with 2,000-character `description` (> 1,500 limit) -> `PERMISSION_DENIED`.
9. **Path ID Poisoning**: Admin writes `/products/invalid$id!` -> `PERMISSION_DENIED`.
10. **Immutable Field Tampering**: Admin updates `/products/p1` and alters `createdAt` -> `PERMISSION_DENIED`.
11. **Client-Spoofed Timestamp**: Admin writes `/products/p1` with backdated `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
12. **Blanket Admin List Scraping**: Non-admin queries `list /admins` -> `PERMISSION_DENIED`.
