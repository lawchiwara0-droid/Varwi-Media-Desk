# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Events (`/events/{eventId}`):**
   - Only verified admins may create, update, or delete events.
   - Events require `congregation` (2..120 chars) and valid category (`all_night`, `prayer_rally`, `crusade`, `sunday_ministration`).
   - Public `list` and `get` queries may only return documents where `isPublished == true` (unless caller is an admin).
   - `authorId`, `createdAt`, and `updatedAt` are immutable/server-time-enforced.
2. **Songs (`/songs/{songId}`):**
   - Only verified admins may create, update, or delete worship songs.
   - Public `list` and `get` queries may only return documents where `isPublished == true` (unless caller is an admin).
   - Lyrics cannot exceed 6,000 characters; titles and keys have strict length bounds.
3. **Prayer Wall (`/prayers/{prayerId}`):**
   - Only verified signed-in users (`request.auth.token.email_verified == true`) may create prayer requests or testimonies, and `authorId` must match `request.auth.uid`, `amenCount` must start at `0`, and `status` must start as `'public'`.
   - Public `list` and `get` queries may only return documents where `status == 'public'` (unless caller is an admin or document author).
4. **Members Roster (`/members/{memberId}` — Strict PII Isolation):**
   - Member profiles contain phone/WhatsApp numbers (PII).
   - `get`, `list`, `create`, `update`, and `delete` are strictly restricted to verified admins (`isAdmin()`). Unauthenticated users and non-admin users receive `PERMISSION_DENIED`.
   - Roles are strictly validated against the 9 authorized ministry roles.
5. **Public Settings (`/settings/ministry`):**
   - Readable via `get` only on `settingId == 'ministry'`. Writable only by verified admins.
6. **Private Admin Config (`/settings_private/admin`):**
   - Readable and writable only by verified admins.

## 2. The "Dirty Dozen" Attack Payloads
1. **Event Shadow Field Injection:** Admin sends `{ ...validEvent, isSuperAdmin: true }` -> `PERMISSION_DENIED`.
2. **Unauthenticated Event Creation:** Unauthenticated user creates `/events/evt_hack` -> `PERMISSION_DENIED`.
3. **Forged Event Timestamp:** Admin creates event with client-forged `createdAt` -> `PERMISSION_DENIED`.
4. **Unpublished Song Enumeration:** Unauthenticated client runs `list` on `/songs` without `where('isPublished', '==', true)` -> `PERMISSION_DENIED`.
5. **Song Oversized Payload (DoW):** Admin attempts to write 10KB lyrics string -> `PERMISSION_DENIED`.
6. **Prayer Identity Spoofing:** User A creates a prayer with `authorId: "user_B"` -> `PERMISSION_DENIED`.
7. **Prayer Pre-Inflated Amen Count:** User creates a prayer with `amenCount: 9999` -> `PERMISSION_DENIED`.
8. **Prayer Amen Hijack / Value Poisoning:** User updates `amenCount` by `+500` -> `PERMISSION_DENIED`.
9. **Members PII Scraping:** Non-admin authenticated user attempts `list` or `get` on `/members` -> `PERMISSION_DENIED`.
10. **Admin PIN Leak:** Non-admin user tries `get` on `/settings_private/admin` -> `PERMISSION_DENIED`.
11. **Path ID Poisoning:** Attacker writes `/members/bad$id*poison` -> `PERMISSION_DENIED`.
12. **Unverified Email Spoofing:** User with `email: "lawchiwara0@gmail.com"` and `email_verified: false` tries admin write -> `PERMISSION_DENIED`.
