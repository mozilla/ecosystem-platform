---
title: Database Structure
---

Current as of:

- [FxA db patch level](https://github.com/mozilla/fxa/tree/main/packages/db-migrations/databases/fxa): `207`
- [Oauth db patch level](https://github.com/mozilla/fxa/tree/main/packages/db-migrations/databases/fxa_oauth): `41`
- [Profile db patch level](https://github.com/mozilla/fxa/tree/main/packages/db-migrations/databases/fxa_profile): `4`

Below you'll find some ER diagrams of the Mozilla accounts and Subscription
Platform databases.  Some notes:

- You'll find very few enforced foreign keys.  This was a choice made a long
  time ago because of the tooling being used at the time.  We'd make a
  different choice now (and you can see newer tables do have foreign keys).
- Unless noted, all charsets are some form of `utf8`.

<!-- Author's note: The ER diagram below is broken up into several mermaid
     declarations.  This is only for readability in docusaurus because
     otherwise the final diagram's elements are too small to be readable.
     If mermaid gets zoom sometime or if we add FKs which rearrange how
     mermaid draws the diagram in the future we might be able to remove the
     arbitrary divisions.
-->


## Database: `fxa`

```mermaid
erDiagram
    accountCustomers {
        binary uid PK "16 bytes"
        varchar stripeCustomerId
        bigint createdAt "unsigned"
        bigInt updatedAt "unsigned"
    }
    accountResetTokens {
        binary tokenId PK "32 bytes; CONFIDENTIAL"
        binary tokenData "32 bytes; CONFIDENTIAL"
        binary uid "Unique Key, 16 bytes"
        bigint createdAt "unsigned"
        int verificationMethod
    }
```
```mermaid
erDiagram
    accounts {
        binary uid PK "16 bytes"
        varchar normalizedEmail
        varchar email
        binary emailCode "16 bytes; CONFIDENTIAL, used to verify email"
        tinyint emailVerified
        binary kA "32 bytes; CONFIDENTIAL, master key for 'class-A' material"
        binary wrapWrapKb "32 bytes; CONFIDENTIAL, key for 'class-B' material. Only unwrappable on the client."
        binary authSalt "32 bytes; CONFIDENTIAL"
        binary verifyHash "32 bytes; CONFIDENTIAL"
        tinyint verifierVersion
        bigint verifierSetAt
        bigint createdAt
        varchar locale
        bigint lockedAt "unsigned"
        bigint profileChangedAt "unsigned"
        bigint keysChangedAt "unsigned"
        text ecosystemAnonId
        bigint disabledAt "unsigned"
        bigint metricsOptOutAt "unsigned"
        varchar clientSalt "CONFIDENTIAL"
        binary verifyHashVersion2 "32 bytes; CONFIDENTIAL"
        binary wrapWrapKbVersion2 "32 bytes; CONFIDENTIAL, key for 'class-B' material. Only unwrappable on the client."
        tinyint atLeast18AtReg
    }
    accounts }|--|{ accountGroups: in
    groups }|--|{ accountGroups: in
    accountGroups {
        binary uid PK "FK 16 bytes"
        smallint group_id PK "FK unsigned"
        enum role "admin,owner,participant"
        enum managed_by "automatic,manual"
        bigint expires "unsigned"
        text notes
    }
    accounts }|--o{ carts: has
    carts {
        binary id PK "16 bytes"
        binary uid "16 bytes"
        enum state "start,processing,success,fail,needs_input"
        varchar errorReasonId
        varchar offeringConfigId
        varchar interval
        varchar experiment
        json taxAddress
        varchar currency
        bigint createdAt "unsigned"
        bigint updatedAt "unsigned"
        varchar couponCode
        varchar stripeCustomerId
        varchar stripeSubscriptionId
        varchar stripeIntentId
        int amount
        smallint version "unsigned"
        enum eligibilityStatus "create,upgrade,downgrade,blocked_iap,invalid"
        tinyint isFreeTrial
    }
    accounts }|--o{ recoveryPhones: has
    recoveryPhones {
        binary uid PK "16 bytes"
        varchar phoneNumber
        bigint createdAt "unsigned"
        bigint lastConfirmed "unsigned"
        json lookupData
    }
    accounts ||--o{ passkeys: has
    passkeys {
        binary uid PK "FK 16 bytes"
        varbinary credentialId PK "up to 1023 bytes"
        blob publicKey
        int signCount "unsigned"
        json transports
        binary aaguid "16 bytes"
        varchar name
        bigint createdAt "unsigned"
        bigint lastUsedAt "unsigned"
        tinyint backupEligible
        tinyint backupState
        tinyint prfEnabled
    }
    passkeys ||--o| passkeyWraps: has
    passkeyWraps {
        binary uid PK "FK 16 bytes"
        varbinary credentialId PK "FK up to 1023 bytes"
        binary kdfSalt "32 bytes"
        binary keyWrapIv "12 bytes"
        binary wrappedKb "48 bytes; CONFIDENTIAL"
        bigint createdAt "unsigned"
    }
    accounts ||--o| accountRiskBands: has
    accountRiskBands {
        binary uid PK "FK 16 bytes"
        varchar band "low, medium or high"
        json breakdown
        smallint weightsVersion "unsigned"
        bigint computedAt "unsigned"
        bigint overriddenAt "unsigned"
        varchar overrideBy
    }
    dbMetadata {
        varchar name
        varchar value
    }
    groups {
        smallint id PK "unsigned"
        varchar name
        varchar display_name
        varchar capabilities
    }
```
```mermaid
erDiagram
    deletedAccounts {
       binary uid PK "16 bytes"
       bigint deletedAt "unsigned"
       varchar deletionReason
    }
    domainBlocklist {
       varchar domain "Unique Key"
       bigint createdAt "unsigned"
    }
```
```mermaid
erDiagram
    deviceCommandIdentifiers {
        int commandId PK "unsigned"
        varchar commandName
    }
    deviceCommands {
        binary uid PK "16 bytes"
        binary deviceId "16 bytes"
        int commandId PK "unsigned"
        varchar commandData "CONFIDENTIAL, used to encrypt commands"
    }
```
```mermaid
erDiagram
    devices {
        binary uid PK "16 bytes"
        binary id PK "16 bytes"
        binary sessionTokenId "32 bytes; CONFIDENTIAL"
        varchar name
        varchar nameUtf8
        varchar type
        bigint createdAt "unsigned"
        varchar callbackURL "CONFIDENTIAL"
        char callbackPublicKey
        char callbackAuthKey
        tinyint callbackIsExpired
        binary refreshTokenId "32 bytes; CONFIDENTIAL"
    }
    emailBounces {
        varchar email PK
        tinyint bounceType "unsigned"
        tinyint bounceSubType "unsigned"
        bigint createdAt PK "unsigned"
        tinyint emailTypeId "unsigned"
        varchar diagnosticCode
    }
    emailBlocklist {
        varchar regex "Unique Key"
        bigint createdAt "unsigned"
    }
```
```mermaid
erDiagram
    emailTypes {
        smallint id PK "unsigned"
        varchar emailType
    }
    emails {
        int id PK
        varchar normalizedEmail
        varchar email
        binary uid "16 bytes"
        binary emailCode "CONFIDENTIAL"
        tinyint isVerified
        tinyint isPrimary
        bigint verifiedAt "unsigned"
        bigint createdAt "unsigned"
        varchar emailDomain "virtual, from normalizedEmail"
    }
```
```mermaid
erDiagram
    keyFetchTokens {
        binary tokenId PK "32 bytes; CONFIDENTIAL"
        binary authKey "32 bytes; CONFIDENTIAL"
        binary uid "16 bytes"
        binary keyBundle "96 bytes; CONFIDENTIAL"
        bigint createdAt "unsigned"
    }
    linkedAccounts {
        binary uid PK "16 bytes"
        varchar id PK
        tinyint providerId PK
        bigint authAt "unsigned"
        tinyint enabled
    }
```
```mermaid
erDiagram
    passwordChangeTokens {
        binary tokenId PK "32 bytes; CONFIDENTIAL"
        binary tokenData "32 bytes; CONFIDENTIAL"
        binary uid "16 bytes"
        bigint createdAt "unsigned"
    }
    passwordForgotTokens {
        binary tokenId PK "32 bytes; CONFIDENTIAL"
        binary tokenData "32 bytes; CONFIDENTIAL"
        binary uid "16 bytes"
        binary passcode "16 bytes; CONFIDENTIAL"
        bigint createdAt "unsigned"
        smallint tries "unsigned"
        int verificationMethod
    }
```
```mermaid
erDiagram
    paypalCustomers {
        binary uid PK "16 bytes"
        char billingAgreementId PK
        varchar status
        bigint createdAt "unsigned"
        bigint endedAt "unsigned"
    }
    recoveryCodes {
        bigint id PK "unsigned"
        binary uid "16 bytes"
        binary codeHash "32 bytes; CONFIDENTIAL"
        binary salt "32 bytes; CONFIDENTIAL"
    }
```
```mermaid
erDiagram
    recoveryKeys {
        binary uid PK "16 bytes"
        text recoveryData "CONFIDENTIAL"
        binary recoveryKeyIdHash "32 bytes; CONFIDENTIAL"
        bigint createdAt "unsigned"
        bigint verifiedAt "unsigned"
        varchar hint
        tinyint enabled
    }
    securityEventNames {
        int id PK
        varchar name
    }
    securityEvents }|--|| securityEventNames : named
    securityEvents {
        bigint id PK "unsigned"
        binary uid "16 bytes"
        int nameId FK
        tinyint verified
        binary ipAddrHmac "32 bytes"
        bigint createdAt
        binary tokenVerificationId "16 bytes"
        varchar ipAddr
        json additionalInfo
    }
    sentEmails }|--|| emailTypes : is
    sentEmails {
        int id PK "unsigned"
        binary uid "16 bytes"
        smallint emailTypeId "unsigned"
        json params
        bigint sentAt "unsigned"
    }
```
```mermaid
erDiagram
    sessionTokens {
        binary tokenId PK "32 bytes; CONFIDENTIAL"
        binary tokenData "32 bytes; CONFIDENTIAL"
        binary uid "16 bytes"
        bigint createdAt "unsigned"
        varchar uaBrowser
        varchar uaBrowserVersion
        varchar uaOS
        varchar uaOSVersion
        varchar uaDeviceType
        bigint lastAccessTime "unsigned"
        varchar uaFormFactor
        bigint authAt "unsigned"
        int verificationMethod
        bigint verifiedAt
        tinyint mustVerify
        tinyint providerId
    }
    signinCodes {
        binary hash PK "32 bytes; CONFIDENTIAL"
        binary uid "16 bytes"
        bigint createdAt "unsigned"
        binary flowId "32 bytes"
    }
```
```mermaid
erDiagram
    totp {
        bigint id PK "unsigned"
        binary uid "16 bytes"
        varchar sharedSecret "CONFIDENTIAL"
        bigint epoch "CONFIDENTIAL"
        bigint createdAt "unsigned"
        tinyint verified
        tinyint enabled
    }
    unblockCodes {
        binary uid PK "16 bytes"
        binary unblockCodeHash PK "32 bytes; CONFIDENTIAL"
        bigint createdAt
    }
```
```mermaid
erDiagram
    unverifiedTokens {
        binary tokenId PK "32 bytes; CONFIDENTIAL"
        binary tokenVerificationId "16 bytes; CONFIDENTIAL"
        binary uid "16 bytes"
        tinyint mustVerify
        binary tokenVerificationCodeHash "32 bytes; CONFIDENTIAL"
        bigint tokenVerificationCodeExpiresAt "unsigned"
    }
    verificationReminders {
        binary uid PK "16 bytes"
        varchar type PK
        bigint createdAt
    }
```


## Database: `fxa_oauth`

`accountAuthorizations_v2` is an unused shadow of `accountAuthorizations` that
replaces the `scope` varchar with a `scopeId` foreign key.  The migration to it
was abandoned: the app neither reads nor writes the table, and it stays only
until a follow-up migration drops it.

```mermaid
erDiagram
    clientDevelopers {
        binary rowId PK "8 bytes"
        binary developerId "16 bytes"
        binary clientId "8 bytes"
        timestamp createdAt
    }
    clients {
        binary id PK "8 bytes"
        varchar name
        varchar imageUri
        varchar redirectUri
        tinyint canGrant
        tinyint publicClient
        timestamp createdAt
        tinyint trusted
        varchar allowedScopes
        binary hashedSecret "32 bytes; CONFIDENTIAL"
        binary hashedSecretPrevious "32 bytes; CONFIDENTIAL"
        text notes
    }
    clients ||--o{ wafBypassTokens : has
    wafBypassTokens {
        char id PK "36 bytes"
        varchar name
        char token "36 bytes; Unique Key"
        binary clientId FK "8 bytes; nullable"
        bigint createdAt "unsigned"
    }
```
```mermaid
erDiagram
    codes {
        binary code PK "32 bytes; CONFIDENTIAL"
        binary clientId "8 bytes"
        binary userId "16 bytes"
        varchar scope
        timestamp createdAt
        bigint authAt
        varchar amr
        tinyint aal
        tinyint offline
        varchar codeChallengeMethod
        varchar codeChallenge "CONFIDENTIAL"
        mediumtext keysJwe "CONFIDENTIAL"
        bigint profileChangedAt
        binary sessionTokenId "32 bytes"
    }
    dbMetadata {
        varchar name PK
        varchar value
    }
```
```mermaid
erDiagram
    developers {
        binary developerId PK "16 bytes"
        varchar email
        timestamp createdAt
    }
    refreshTokens {
        binary token PK "32 bytes; CONFIDENTIAL"
        binary clientId "8 bytes"
        binary userId "16 bytes"
        varchar scope
        timestamp createdAt
        timestamp lastUsedAt
        bigint profileChangedAt
    }
    accountAuthorizations {
        binary uid PK "16 bytes"
        varchar scope PK
        varchar service PK
        binary clientId PK "8 bytes"
        bigint firstAuthorizedTosAt "unsigned"
        bigint lastAuthorizedTosAt "unsigned"
        bigint deauthorizedAt "unsigned; NULL while active"
    }
```
```mermaid
erDiagram
    scopes {
        int id PK "unsigned, auto_increment"
        varchar scope "Unique Key"
        tinyint hasScopedKeys
    }
    scopes ||--o{ accountActivity : tracks
    accountActivity {
        binary userId PK "16 bytes"
        binary clientId PK "8 bytes"
        int scopeId PK "FK unsigned"
        bigint firstSeenAt "unsigned"
        bigint lastSeenAt "unsigned"
    }
    scopes ||--o{ accountAuthorizations_v2 : records
    accountAuthorizations_v2 {
        binary uid PK "16 bytes"
        varchar service PK
        int scopeId PK "FK unsigned"
        binary clientId PK "8 bytes"
        bigint firstAuthorizedTosAt "unsigned"
        bigint lastAuthorizedTosAt "unsigned"
    }
    tokens {
        binary token PK "32 bytes; CONFIDENTIAL"
        binary clientId "8 bytes"
        binary userId "16 bytes"
        varchar type
        varchar scope
        timestamp createdAt
        timestamp expiresAt
        bigint profileChangedAt
    }
```

## Database: `fxa_profile`

```mermaid
erDiagram
    avatar_providers {
        int id PK
        varchar name
    }
    avatar_selected ||--|{ avatars : chooses
    avatar_selected {
        binary userId PK "16 bytes"
        binary avatarId "16 bytes"
    }
    avatars }|--|| avatar_providers : from
    avatars {
        binary id PK "16 bytes"
        barchar url
        binary userId "16 bytes"
        int providerId
    }
```
```mermaid
erDiagram
    dbMetadata {
        varchar name PK
        varchar value
    }
    profile {
        binary userId PK "16 bytes"
        varchar displayName
    }
```
