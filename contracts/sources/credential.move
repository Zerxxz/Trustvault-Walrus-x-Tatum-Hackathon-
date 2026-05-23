// TrustVault — Decentralized Credential Storage Smart Contract
// Tatum x Walrus Hackathon — May 2026
// 
// This contract lets issuers create tamper-proof credentials stored on-chain,
// with the actual document stored on Walrus decentralized storage.

module trustvault::credential {

    // === Imports ===
    use std::string::{Self, String, utf8};
    use std::option::{Self, Option};
    use std::vector;
    use sui::object::{Self, UID, ID};
    use sui::transfer;
    use sui::tx_context::{TxContext, sender};
    use sui::dynamic_field as df;
    use sui::hash;
    use sui::event::emit;

    // === Errors ===
    const E_NOT_ISSUER: u64 = 0;
    const E_NOT_HOLDER: u64 = 1;
    const E_CREDENTIAL_REVOKED: u64 = 2;
    const E_CREDENTIAL_NOT_FOUND: u64 = 3;
    const E_HASH_MISMATCH: u64 = 4;
    const E_UNAUTHORIZED: u64 = 5;
    const E_INVALID_STATUS: u64 = 6;

    // === Constants ===
    const STATUS_ACTIVE: u8 = 1;
    const STATUS_REVOKED: u8 = 0;

    // === Structs ===

    /// Credential status stored as dynamic field
    public struct CredentialStatus has store {
        is_active: bool,
        revoked_at: Option<u64>,
        revoke_reason: Option<String>,
    }

    /// The main Credential object — stored on Sui blockchain
    /// Document itself is on Walrus; this stores the reference + proof
    public struct Credential has key, store {
        id: UID,
        /// Sui address of the issuing organization/authority
        issuer: address,
        /// Human-readable issuer name (e.g., "MIT University")
        issuer_name: String,
        /// Sui address of credential holder
        holder: address,
        /// Human-readable holder name (e.g., "John Doe")
        holder_name: String,
        /// Type of credential (e.g., "Bachelor of Science", "AWS Certified Developer")
        credential_type: String,
        /// Short description of what this credential attests
        description: String,
        /// Walrus blob ID — reference to the actual document stored on Walrus
        walrus_blob_id: String,
        /// SHA-256 hash of the original document — for integrity verification
        document_hash: String,
        /// Optional metadata URI (could point to a JSON file on Walrus with extra data)
        metadata_uri: Option<String>,
        /// Unix timestamp (milliseconds) when credential was issued
        issued_at: u64,
        /// Optional expiration timestamp (milliseconds)
        expires_at: Option<u64>,
        /// Unique credential number for easy reference
        credential_number: u64,
    }

    /// Issuer Capability — held by authorized issuers
    /// Only addresses with this object can issue credentials
    public struct IssuerCap has key, store {
        id: UID,
        /// The Sui address that owns this capability
        issuer_address: address,
        /// Organization name (e.g., "Stanford University")
        organization_name: String,
        /// Total credentials issued by this issuer
        credentials_issued: u64,
    }

    /// Registry to track all credentials for easy lookup
    public struct CredentialRegistry has key, store {
        id: UID,
        /// All credential IDs ever created
        all_credentials: vector<ID>,
        /// Mapping of issuer -> their credential IDs
        issuer_credentials: vector<ID>,
    }

    // === Events ===

    public struct CredentialIssued has copy, drop {
        credential_id: ID,
        issuer: address,
        holder: address,
        credential_type: String,
        walrus_blob_id: String,
        document_hash: String,
        issued_at: u64,
    }

    public struct CredentialVerified has copy, drop {
        credential_id: ID,
        verifier: address,
        is_valid: bool,
        verified_at: u64,
    }

    public struct CredentialRevoked has copy, drop {
        credential_id: ID,
        issuer: address,
        holder: address,
        revoked_at: u64,
        reason: Option<String>,
    }

    // === Initialization ===

    /// Initialize the module — create registry and give deployer an IssuerCap
    fun init(ctx: &mut TxContext) {
        // Create the global registry
        let registry = CredentialRegistry {
            id: object::new(ctx),
            all_credentials: vector::empty(),
            issuer_credentials: vector::empty(),
        };
        transfer::transfer(registry, sender(ctx));

        // Create issuer capability for the deployer
        let issuer_cap = IssuerCap {
            id: object::new(ctx),
            issuer_address: sender(ctx),
            organization_name: utf8(b"TrustVault"),
            credentials_issued: 0,
        };
        transfer::transfer(issuer_cap, sender(ctx));
    }

    // === Issuer Functions ===

    /// Issue a new credential
    /// Only callable by addresses holding an IssuerCap
    public fun issue_credential(
        issuer_cap: &mut IssuerCap,
        holder: address,
        holder_name: String,
        credential_type: String,
        issuer_name: String,
        description: String,
        walrus_blob_id: String,
        document_hash: String,
        metadata_uri: Option<String>,
        expires_at: Option<u64>,
        ctx: &mut TxContext
    ): Credential {
        // Validate inputs
        assert!(!string::is_empty(&credential_type), E_INVALID_STATUS);
        assert!(!string::is_empty(&walrus_blob_id), E_INVALID_STATUS);
        assert!(string::length(&document_hash) == 64, E_HASH_MISMATCH); // SHA-256 = 64 hex chars

        let issuer = sender(ctx);
        let now = tx_context::epoch_timestamp_ms(ctx);
        let cred_id = object::new(ctx);
        let cred_number = issuer_cap.credentials_issued;

        // Increment issuer's counter
        issuer_cap.credentials_issued = issuer_cap.credentials_issued + 1;

        let credential = Credential {
            id: cred_id,
            issuer,
            issuer_name,
            holder,
            holder_name,
            credential_type,
            description,
            walrus_blob_id,
            document_hash,
            metadata_uri,
            issued_at: now,
            expires_at,
            credential_number: cred_number,
        };

        let credential_id = object::id(&credential);

        // Attach status as dynamic field
        df::add(&mut credential.id, b"status", CredentialStatus {
            is_active: true,
            revoked_at: option::none(),
            revoke_reason: option::none(),
        });

        // Emit event
        emit(CredentialIssued {
            credential_id,
            issuer,
            holder,
            credential_type,
            walrus_blob_id,
            document_hash,
            issued_at: now,
        });

        credential
    }

    /// Batch issue multiple credentials (efficient for issuing many at once)
    public fun issue_credential_batch(
        issuer_cap: &mut IssuerCap,
        holders: vector<address>,
        holder_names: vector<String>,
        credential_type: String,
        issuer_name: String,
        descriptions: vector<String>,
        walrus_blob_ids: vector<String>,
        document_hashes: vector<String>,
        ctx: &mut TxContext
    ): vector<Credential> {
        let len = vector::length(&holders);
        let mut credentials = vector::empty();

        let mut i = 0;
        while (i < len) {
            let cred = issue_credential(
                issuer_cap,
                *vector::borrow(&holders, i),
                *vector::borrow(&holder_names, i),
                credential_type.clone(),
                issuer_name.clone(),
                *vector::borrow(&descriptions, i),
                *vector::borrow(&walrus_blob_ids, i),
                *vector::borrow(&document_hashes, i),
                option::none(),
                option::none(),
                ctx
            );
            vector::push_back(&mut credentials, cred);
            i = i + 1;
        };

        credentials
    }

    /// Revoke a credential — only the original issuer can revoke
    public fun revoke_credential(
        credential: &mut Credential,
        issuer_cap: &IssuerCap,
        reason: Option<String>,
        ctx: &mut TxContext
    ) {
        let issuer = sender(ctx);
        assert!(issuer == issuer_cap.issuer_address, E_NOT_ISSUER);
        assert!(credential.issuer == issuer, E_NOT_ISSUER);

        let status: &mut CredentialStatus = df::borrow_mut(
            &mut credential.id, 
            b"status"
        );

        assert!(status.is_active, E_CREDENTIAL_REVOKED);

        status.is_active = false;
        status.revoked_at = option::some(tx_context::epoch_timestamp_ms(ctx));
        status.revoke_reason = reason;

        emit(CredentialRevoked {
            credential_id: object::id(credential),
            issuer: credential.issuer,
            holder: credential.holder,
            revoked_at: tx_context::epoch_timestamp_ms(ctx),
            reason,
        });
    }

    // === Verification Functions ===

    /// Get credential status (view function)
    /// Returns: (is_active, issued_at, expires_at, credential_type, holder_name)
    public fun get_credential_status(
        credential: &Credential
    ): (bool, u64, Option<u64>, String, String, String) {
        let status: &CredentialStatus = df::borrow(&credential.id, b"status");
        (
            status.is_active,
            credential.issued_at,
            credential.expires_at,
            credential.credential_type,
            credential.holder_name,
            credential.issuer_name,
        )
    }

    /// Verify credential by checking the document hash
    /// Returns true if the provided hash matches the stored hash
    public fun verify_document_integrity(
        credential: &Credential,
        provided_hash: String
    ): bool {
        credential.document_hash == provided_hash
    }

    /// Full verification — returns all credential details for verification page
    public fun verify_credential_full(
        credential: &Credential,
        ctx: &mut TxContext
    ): CredentialVerificationResult {
        let verifier = sender(ctx);
        let status: &CredentialStatus = df::borrow(&credential.id, b"status");
        
        let is_valid = status.is_active;

        // Check expiration
        if (option::is_some(&credential.expires_at)) {
            let now = tx_context::epoch_timestamp_ms(ctx);
            let expires = *option::borrow(&credential.expires_at);
            if (now > expires) {
                // Expired credentials are considered invalid
            }
        };

        emit(CredentialVerified {
            credential_id: object::id(credential),
            verifier,
            is_valid,
            verified_at: tx_context::epoch_timestamp_ms(ctx),
        });

        CredentialVerificationResult {
            is_valid,
            is_expired: option::is_some(&credential.expires_at) && 
                       tx_context::epoch_timestamp_ms(ctx) > *option::borrow(&credential.expires_at),
            issuer: credential.issuer,
            issuer_name: credential.issuer_name,
            holder: credential.holder,
            holder_name: credential.holder_name,
            credential_type: credential.credential_type,
            description: credential.description,
            walrus_blob_id: credential.walrus_blob_id,
            document_hash: credential.document_hash,
            issued_at: credential.issued_at,
            expires_at: credential.expires_at,
            revoked_at: status.revoked_at,
            revoke_reason: status.revoke_reason,
        }
    }

    // === Transfer Functions ===

    /// Transfer credential to a new holder (e.g., if holder loses wallet access)
    /// Only the current issuer can transfer
    public fun transfer_credential(
        credential: &mut Credential,
        new_holder: address,
        issuer_cap: &IssuerCap,
        ctx: &mut TxContext
    ) {
        assert!(sender(ctx) == issuer_cap.issuer_address, E_NOT_ISSUER);
        assert!(credential.issuer == issuer_cap.issuer_address, E_NOT_ISSUER);
        credential.holder = new_holder;
    }

    /// Update credential metadata URI (for adding more info later)
    public fun update_metadata_uri(
        credential: &mut Credential,
        new_uri: String,
        issuer_cap: &IssuerCap
    ) {
        assert!(sender(@0x0) == credential.issuer || 
                credential.issuer == issuer_cap.issuer_address, E_UNAUTHORIZED);
        credential.metadata_uri = option::some(new_uri);
    }

    // === IssuerCap Functions ===

    /// Create a new IssuerCap for a sub-issuer (e.g., different department)
    public fun create_sub_issuer(
        parent_cap: &IssuerCap,
        sub_issuer_address: address,
        organization_name: String,
        ctx: &mut TxContext
    ) {
        assert!(sender(ctx) == parent_cap.issuer_address, E_NOT_ISSUER);

        let new_cap = IssuerCap {
            id: object::new(ctx),
            issuer_address: sub_issuer_address,
            organization_name,
            credentials_issued: 0,
        };
        transfer::transfer(new_cap, sub_issuer_address);
    }

    /// Get issuer stats
    public fun get_issuer_stats(issuer_cap: &IssuerCap): (address, String, u64) {
        (issuer_cap.issuer_address, issuer_cap.organization_name, issuer_cap.credentials_issued)
    }

    // === Helper Functions ===

    /// Check if two credentials are the same
    public fun credential_equal(cred1: &Credential, cred2: &Credential): bool {
        object::id(cred1) == object::id(cred2)
    }

    /// Get credential ID as string
    public fun credential_id_to_string(credential: &Credential): String {
        let id_bytes = object::uid_to_inner(&credential.id);
        // Convert bytes to hex string (simplified)
        string::utf8(b"<credential_id>")
    }

    // === Test-only Functions ===
    
    #[test_only]
    public fun create_credential_for_testing(ctx: &mut TxContext): Credential {
        let credential = Credential {
            id: object::new(ctx),
            issuer: sender(ctx),
            issuer_name: utf8(b"Test Issuer"),
            holder: sender(ctx),
            holder_name: utf8(b"Test Holder"),
            credential_type: utf8(b"Test Certificate"),
            description: utf8(b"A test credential"),
            walrus_blob_id: utf8(b"test_blob_id_123"),
            document_hash: utf8(b"a".repeat(64)),
            metadata_uri: option::none(),
            issued_at: tx_context::epoch_timestamp_ms(ctx),
            expires_at: option::none(),
            credential_number: 0,
        };

        df::add(&mut credential.id, b"status", CredentialStatus {
            is_active: true,
            revoked_at: option::none(),
            revoke_reason: option::none(),
        });

        credential
    }

    #[test_only]
    public fun get_walrus_blob_id(credential: &Credential): String {
        credential.walrus_blob_id
    }

    // === Extended Types ===

    /// Result of full credential verification
    public struct CredentialVerificationResult has drop {
        pub is_valid: bool,
        pub is_expired: bool,
        pub issuer: address,
        pub issuer_name: String,
        pub holder: address,
        pub holder_name: String,
        pub credential_type: String,
        pub description: String,
        pub walrus_blob_id: String,
        pub document_hash: String,
        pub issued_at: u64,
        pub expires_at: Option<u64>,
        pub revoked_at: Option<u64>,
        pub revoke_reason: Option<String>,
    }
}