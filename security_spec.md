# ToolifyPro Blog & Advertising Security Specification

## 1. Data Invariants
1. **Default Deny**: All Firestore paths are closed by default (`match /{document=**} { allow read, write: if false; }`).
2. **Draft Protection**: Unauthenticated visitors and non-admin signed-in users can ONLY `get` or `list` `/articles/{articleId}` documents where `status == 'published'`.
3. **Admin Authorization**: Only verified administrators (`email_verified == true` matching the bootstrapped admin email `bestfriend.6145@gmail.com` or possessing a document in `/admins/{request.auth.uid}`) can create, update, delete, or read draft articles, manage `/admins`, or modify `/adSettings`.
4. **Immutable Ownership & Timestamps**: `authorUid` and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Safe URLs & No Arbitrary HTML**: `featuredImage` and `nativeBannerScriptUrl` must use `https://` or an allowed local asset prefix (`/src/assets/images/`). No raw script/HTML payloads are stored in Firestore.
6. **Strict Schema & Bounds**: Every write validates required/allowed keys (`hasAll` + `hasOnly`), field types, string `.size()` limits, integer ranges, and list sizes (`tags.size() <= 8`).
7. **PII Isolation**: `/admins/{uid}` stores admin email addresses and is strictly restricted to admins only—never publicly readable or readable by standard signed-in users.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Article Create**: Anonymous caller attempts `setDoc('/articles/hack', {...})`.
2. **Non-Admin Publish**: Verified non-admin user attempts `setDoc('/articles/test', { status: 'published', ... })`.
3. **Draft Read Leak**: Unauthenticated user attempts `getDoc('/articles/secret-draft')` where `status == 'draft'`.
4. **Unscoped List Leak**: Unauthenticated user executes `getDocs(collection(db, 'articles'))` without `where('status', '==', 'published')`.
5. **Identity Spoofing**: Admin creates article with `authorUid: 'someone-else'`.
6. **Ghost / Shadow Field**: Admin creates article with extra key `isFeaturedHack: true`.
7. **Email Spoofing (Unverified)**: Caller with `email: 'bestfriend.6145@gmail.com'` and `email_verified: false` tries to create an article.
8. **Invalid Featured Image Scheme**: Admin creates article with `featuredImage: 'javascript:alert(1)'`.
9. **ID Poisoning**: Admin creates article at doc ID with invalid chars or length > 128 chars.
10. **Immutable Field Tampering**: Admin updates article changing `authorUid` or `createdAt`.
11. **Oversized Array Poisoning**: Admin creates article with 25 items in `tags` (max 8).
12. **PII Scrape / Self-Elevation**: Non-admin tries to write `/admins/{theirUid}` or read `/admins/{adminUid}`.

## 3. Verification Matrix
All 12 payloads are blocked by `DRAFT_firestore.rules` -> `firestore.rules` via `isValidId()`, `isValidArticle()`, `isValidAdminUser()`, `isValidAdSettings()`, `isAdmin()`, and `resource.data.status == 'published'` query enforcement.
