# Wayfare Firestore Security Specification

## 1. Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId`.
2. A `SavedStay` at `/users/{userId}/saved/{destinationId}` cannot exist without an authenticated owner matching `userId`, and its `destinationId` must match the path variable.
3. A `Reservation` at `/users/{userId}/reservations/{confirmationCode}` belongs exclusively to `userId`, starts in `status == 'confirmed'`, and once transitioned to `'cancelled'` reaches a terminal locked state preventing further mutation.
4. `createdAt`, `uid`, `userId`, and `confirmationCode` are immutable after document creation.
5. All timestamps must equal server `request.time`.
6. `/newsletter/{subscriberId}` is strictly create-only; zero client reads, updates, or deletes are permitted to prevent PII leakage.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get /users/userA`.
2. **Unverified email write**: User with `email_verified: false` writes `/users/userA`.
3. **UID spoofing on profile create**: User A creates `/users/userA` with `{ uid: 'userB' }`.
4. **Shadow/privilege field injection**: User A creates `/users/userA` with `{ role: 'admin', isAdmin: true }`.
5. **Malformed document ID poisoning**: User A writes `/users/userA/saved/${'x'.repeat(200)}`.
6. **Client timestamp forgery**: User A creates reservation with `createdAt: '2020-01-01T00:00:00Z'`.
7. **State shortcutting on create**: User A creates reservation with `status: 'cancelled'`.
8. **Mutating terminal reservation**: User A updates a `'cancelled'` reservation back to `'confirmed'`.
9. **Price/guest poisoning**: User A creates reservation with `totalPrice: -50` or `guests: 99`.
10. **Changing immutable owner on update**: User A updates reservation changing `userId` to `'userB'`.
11. **Scraping newsletter subscribers**: Any client attempts `list /newsletter`.
12. **Blanket cross-user reservation list**: User B attempts `list /users/userA/reservations`.
