# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Events (`/events/{eventId}`):**
   - Only verified admins may create, update, or delete events.
   - Public `list` and `get` queries may only return documents where `isPublished == true` (unless caller is an admin).
   - `authorId`, `createdAt`, and `updatedAt` are immutable/server-time-enforced.
2. **Songs (`/songs/{songId}`):**
   - Only verified admins may create, update, or delete worship songs.
   - Public `list` and `get` queries may only return documents where `isPublished == true` (unless caller is an admin).
   - Lyrics cannot exceed 6,000 characters; titles and keys have strict length bounds.
3. **Prayer Wall (`/prayers/{prayerId}`):**
   - Only verified signed-in users (`request.auth.token.email_verified == true`) may create prayer requests or testimonies, and `authorId` must match `request.auth.uid`, `amenCount` must start at `0`, and `status` must start as `'public'`.
   - Public `list` and `get` queries may only return documents where `status == 'public'` (unless caller is an admin or document author).
   - Updates are strictly partitioned:
     - **Amen action**: Verified signed-in users may only increment `amenCount` by `1` and set `updatedAt == request.time`.
     - **Author edit**: Original author may only edit `message` and `location` and set `updatedAt == request.time`.
     - **Admin moderation**: Admin may update `status` (`public` / `hidden`) and `updatedAt == request.time`.
4. **Public Settings (`/settings/ministry`):**
   - Readable via `get` only on `settingId == 'ministry'`. No `list` scraping. Writable only by verified admins.
5. **Private Admin Config (`/settings_private/admin`):**
   - Strictly isolated from public reads; readable and writable only by verified admins.
6. **Admins Registry (`/admins/{adminUid}`):**
   - No public `list` scraping; individual admin docs readable only by self or existing admin; writable only by existing admin.

## 2. The "Dirty Dozen" Attack Payloads
1. **Event Shadow Field Injection:** Non-admin or admin sends `{ ...validEvent, isSuperAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejects ghost key).
2. **Unauthenticated Event Creation:** Unauthenticated user creates `/events/evt_hack` -> `PERMISSION_DENIED`.
3. **Forged Event Timestamp:** Admin creates event with client-forged `createdAt` in the past -> `PERMISSION_DENIED` (`createdAt == request.time`).
4. **Unpublished Song Enumeration:** Unauthenticated client runs `list` on `/songs` without `where('isPublished', '==', true)` when unpublished drafts exist -> `PERMISSION_DENIED` (`resource.data.isPublished == true` enforced in `allow list`).
5. **Song Oversized Payload (DoW):** Admin attempts to write 10KB lyrics string -> `PERMISSION_DENIED` (`lyrics.size() <= 6000`).
6. **Prayer Identity Spoofing:** User A creates a prayer with `authorId: "user_B"` -> `PERMISSION_DENIED` (`authorId == request.auth.uid`).
7. **Prayer Pre-Inflated Amen Count:** User creates a prayer with `amenCount: 9999` -> `PERMISSION_DENIED` (`amenCount == 0` required on create).
8. **Prayer Amen Hijack / Value Poisoning:** User updates `amenCount` by `+500` or changes `message` during Amen update -> `PERMISSION_DENIED` (`amenCount == existing().amenCount + 1` and `affectedKeys().hasOnly(['amenCount', 'updatedAt'])`).
9. **Prayer Status Escalation:** Non-admin attempts to hide someone else's testimony (`status: 'hidden'`) -> `PERMISSION_DENIED`.
10. **Admin PIN Leak (PII/Secret Isolation):** Unauthenticated or non-admin user tries `get` on `/settings_private/admin` -> `PERMISSION_DENIED`.
11. **Path ID Poisoning:** Attacker writes `/prayers/bad$id*with>1500chars...` -> `PERMISSION_DENIED` (`isValidId()` regex + length check).
12. **Unverified Email Spoofing:** User with `email: "lawchiwara0@gmail.com"` and `email_verified: false` tries admin write -> `PERMISSION_DENIED` (`email_verified == true` required).
