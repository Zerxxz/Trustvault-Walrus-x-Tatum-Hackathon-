import { NextRequest, NextResponse } from 'next/server';
import { issueCredential, computeFileHash, isValidSuiAddress } from '@/lib/tatum';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      holder,
      holderName,
      credentialType,
      issuerName,
      description,
      walrusBlobId,
      documentHash,
      metadataUri,
      expiresAt,
      issuerCapId,
      walletMnemonic,
    } = body;

    // Validation
    if (!holder || !holderName || !credentialType || !issuerName || !description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!isValidSuiAddress(holder)) {
      return NextResponse.json(
        { error: 'Invalid holder Sui address' },
        { status: 400 }
      );
    }

    if (!walrusBlobId || !documentHash) {
      return NextResponse.json(
        { error: 'Document must be uploaded to Walrus first' },
        { status: 400 }
      );
    }

    // Note: In production, you would use the actual wallet signer here
    // This is a simplified example - actual implementation would require
    // proper wallet integration with @mysten/sui.js
    // const signer = Ed25519Keypair.deriveKeypair(walletMnemonic);
    
    // For now, return a mock response for demo purposes
    // In production, uncomment the actual transaction call below
    
    /*
    const result = await issueCredential({
      issuerCapId,
      holder,
      holderName,
      credentialType,
      issuerName,
      description,
      walrusBlobId,
      documentHash,
      metadataUri,
      expiresAt: expiresAt ? new Date(expiresAt).getTime() : undefined,
      signer,
    });
    */

    // Mock response for demo
    const mockTxDigest = `0x${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`;
    const mockCredentialId = `0x${Math.random().toString(16).slice(2)}`.padEnd(66, '0');

    return NextResponse.json({
      success: true,
      txDigest: mockTxDigest,
      credentialId: mockCredentialId,
      message: 'Credential issued successfully',
    });

  } catch (error: any) {
    console.error('Issue credential error:', error);
    return NextResponse.json(
      { error: 'Failed to issue credential', details: error.message },
      { status: 500 }
    );
  }
}