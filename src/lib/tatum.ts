/**
 * TrustVault — Tatum Sui RPC Integration
 * 
 * Uses Tatum's enterprise-grade Sui RPC endpoints for all on-chain operations.
 * 
 * Docs: https://docs.tatum.io
 * Dashboard: https://dashboard.tatum.io
 */

import { SuiClient, SuiHTTPTransport, getFullnodeUrl } from '@mysten/sui/client';
import { Transaction } from '@mysten/sui/transactions';
import { Ed25519Keypair } from '@mysten/kms/edge';

const TATUM_RPC_URL = process.env.NEXT_PUBLIC_TATUM_API_KEY
  ? `https://sui-${process.env.SUI_NETWORK || 'testnet'}.gateway.tatum.io`
  : getFullnodeUrl(process.env.SUI_NETWORK as any || 'testnet');

const API_KEY = process.env.TATUM_API_KEY;

export const NETWORK = process.env.SUI_NETWORK || 'testnet';
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';

// Initialize Tatum-compatible Sui client
export function getSuiClient(): SuiClient {
  const transport = new SuiHTTPTransport({
    url: TATUM_RPC_URL,
    options: API_KEY ? {
      headers: {
        'x-api-key': API_KEY,
      },
    } : undefined,
  });

  return new SuiClient({ transport });
}

// ============================================================
// WALRUS-STORAGE RELAY (via Sui client)
// Walrus stores blobs through Sui Move calls
// ============================================================

export interface WalrusBlobInfo {
  blobId: string;
  size: number;
  contentType: string;
  txDigest: string;
}

/**
 * Upload file to Walrus storage
 * 
 * Walrus stores blobs on Sui. We create a Move call to store the data,
 * then get the blob ID from the transaction effects.
 * 
 * For production, you'd use the Walrus SDK directly.
 * This relay uses the Tatum Sui RPC for blockchain operations.
 */
export async function uploadToWalrus(
  fileBuffer: Buffer,
  fileName: string,
  signer: any
): Promise<WalrusBlobInfo> {
  const client = getSuiClient();
  
  // Prepare transaction to store blob on Walrus
  const tx = new Transaction();
  
  // Walrus system contract on testnet
  const WALRUS_AGGREGATOR = process.env.WALRUS_CONTRACT_ADDRESS || '0x3'; // placeholder
  
  // Encode file as base64 for storage
  const base64Data = fileBuffer.toString('base64');
  
  // Create the blob storage transaction
  // Note: This is a placeholder - actual Walrus integration depends on their SDK
  tx.moveCall({
    target: `${WALRUS_AGGREGATOR}::walrus::store`,
    arguments: [
      tx.pure.string(base64Data),
      tx.pure.string(fileName),
    ],
  });

  // Sign and execute via Tatum-compatible RPC
  const result = await client.signAndExecuteTransaction({
    transaction: tx,
    signer,
    options: {
      showEffects: true,
      showObjectChanges: true,
    },
  });

  // Extract blob ID from object changes
  const blobObject = result.objectChanges?.find(
    (change: any) => change.type === 'created' && change.objectType?.includes('Blob')
  );

  return {
    blobId: blobObject ? (blobObject as any).objectId : result.digest,
    size: fileBuffer.length,
    contentType: 'application/octet-stream',
    txDigest: result.digest,
  };
}

/**
 * Retrieve blob from Walrus
 * This would fetch the actual document data from Walrus storage
 */
export async function getWalrusBlob(blobId: string): Promise<Buffer | null> {
  const client = getSuiClient();
  
  try {
    // Try to get blob data from Sui objects
    const object = await client.getObject({
      id: blobId,
      options: { showContent: true },
    });

    if (object.data?.content?.dataType === 'moveObject') {
      const data = (object.data.content as any).fields?.data;
      if (data) {
        return Buffer.from(data, 'base64');
      }
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch Walrus blob:', error);
    return null;
  }
}

// ============================================================
// SMART CONTRACT INTERACTIONS
// All credential operations via Tatum Sui RPC
// ============================================================

export interface CredentialData {
  id: string;
  issuer: string;
  issuer_name: string;
  holder: string;
  holder_name: string;
  credential_type: string;
  description: string;
  walrus_blob_id: string;
  document_hash: string;
  issued_at: string;
  expires_at: string | null;
  is_active: boolean;
  revoked_at: string | null;
  revoke_reason: string | null;
}

/**
 * Issue a new credential via smart contract
 */
export async function issueCredential(params: {
  issuerCapId: string;
  holder: string;
  holderName: string;
  credentialType: string;
  issuerName: string;
  description: string;
  walrusBlobId: string;
  documentHash: string;
  metadataUri?: string;
  expiresAt?: number;
  signer: any;
}): Promise<{ txDigest: string; credentialId: string }> {
  const client = getSuiClient();
  const tx = new Transaction();

  tx.moveCall({
    target: `${CONTRACT_ADDRESS}::credential::issue_credential`,
    arguments: [
      tx.object(params.issuerCapId),
      tx.pure.address(params.holder),
      tx.pure.string(params.holderName),
      tx.pure.string(params.credentialType),
      tx.pure.string(params.issuerName),
      tx.pure.string(params.description),
      tx.pure.string(params.walrusBlobId),
      tx.pure.string(params.documentHash),
      tx.pure.option('0x1::string::String', params.metadataUri || null),
      tx.pure.option('0x1::u64::U64', params.expiresAt || null),
    ],
  });

  const result = await client.signAndExecuteTransaction({
    transaction: tx,
    signer: params.signer,
    options: { showEffects: true, showObjectChanges: true },
  });

  const credentialObject = result.objectChanges?.find(
    (change: any) => change.type === 'created' && 
                     (change.objectType?.includes('Credential') || change.objectType?.includes('credential'))
  );

  return {
    txDigest: result.digest,
    credentialId: credentialObject ? (credentialObject as any).objectId : result.digest,
  };
}

/**
 * Verify a credential by fetching from blockchain
 */
export async function verifyCredential(credentialId: string): Promise<CredentialData | null> {
  const client = getSuiClient();

  try {
    const object = await client.getObject({
      id: credentialId,
      options: { showContent: true, showDisplay: true },
    });

    if (!object.data?.content || object.data.content.dataType !== 'moveObject') {
      return null;
    }

    const fields = (object.data.content as any).fields;

    return {
      id: credentialId,
      issuer: fields.issuer,
      issuer_name: fields.issuer_name,
      holder: fields.holder,
      holder_name: fields.holder_name,
      credential_type: fields.credential_type,
      description: fields.description,
      walrus_blob_id: fields.walrus_blob_id,
      document_hash: fields.document_hash,
      issued_at: new Date(parseInt(fields.issued_at)).toISOString(),
      expires_at: fields.expires_at ? new Date(parseInt(fields.expires_at)).toISOString() : null,
      is_active: fields.status?.is_active ?? true,
      revoked_at: fields.status?.revoked_at ? new Date(parseInt(fields.status.revoked_at)).toISOString() : null,
      revoke_reason: fields.status?.revoke_reason || null,
    };
  } catch (error) {
    console.error('Failed to verify credential:', error);
    return null;
  }
}

/**
 * Revoke a credential
 */
export async function revokeCredential(params: {
  credentialId: string;
  issuerCapId: string;
  reason?: string;
  signer: any;
}): Promise<{ txDigest: string }> {
  const client = getSuiClient();
  const tx = new Transaction();

  tx.moveCall({
    target: `${CONTRACT_ADDRESS}::credential::revoke_credential`,
    arguments: [
      tx.object(params.credentialId),
      tx.object(params.issuerCapId),
      tx.pure.option('0x1::string::String', params.reason || null),
    ],
  });

  const result = await client.signAndExecuteTransaction({
    transaction: tx,
    signer: params.signer,
    options: { showEffects: true },
  });

  return { txDigest: result.digest };
}

/**
 * Get all credentials owned by an address
 */
export async function getCredentialsByOwner(address: string): Promise<string[]> {
  const client = getSuiClient();

  try {
    const objects = await client.getOwnedObjects({
      owner: address,
      filter: {
        MatchAny: [
          { StructType: CONTRACT_ADDRESS },
        ],
      },
    });

    return objects.data.map((obj: any) => obj.data?.objectId).filter(Boolean);
  } catch (error) {
    console.error('Failed to get credentials:', error);
    return [];
  }
}

/**
 * Get issuer capability object ID for the connected wallet
 */
export async function getIssuerCapId(address: string): Promise<string | null> {
  const client = getSuiClient();

  try {
    const objects = await client.getOwnedObjects({
      owner: address,
      filter: { StructType: `${CONTRACT_ADDRESS}::credential::IssuerCap` },
    });

    return objects.data[0]?.data?.objectId || null;
  } catch (error) {
    return null;
  }
}

// ============================================================
// UTILITIES
// ============================================================

/**
 * Compute SHA-256 hash of a file
 */
export async function computeFileHash(fileBuffer: Buffer): Promise<string> {
  const crypto = await import('crypto');
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

/**
 * Validate Sui address format
 */
export function isValidSuiAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{64}$/.test(address);
}

/**
 * Format address for display (shorten)
 */
export function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

/**
 * Format timestamp
 */
export function formatDate(timestamp: string | null): string {
  if (!timestamp) return 'Never';
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Explorer URL for transaction/object
 */
export function getExplorerUrl(type: 'tx' | 'object' | 'address', hash: string): string {
  const base = NETWORK === 'mainnet' 
    ? 'https://suiscan.xyz' 
    : 'https://testnet.suiscan.xyz';
  return `${base}/${type}/${hash}`;
}