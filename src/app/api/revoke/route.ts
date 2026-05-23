import { NextRequest, NextResponse } from 'next/server';
import { revokeCredential } from '@/lib/tatum';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { credentialId, issuerCapId, reason, walletMnemonic } = body;

    if (!credentialId || !issuerCapId) {
      return NextResponse.json(
        { error: 'Credential ID and Issuer Capability ID are required' },
        { status: 400 }
      );
    }

    // Note: In production, this would use the actual wallet signer
    // const signer = Ed25519Keypair.deriveKeypair(walletMnemonic);
    
    /*
    const result = await revokeCredential({
      credentialId,
      issuerCapId,
      reason,
      signer,
    });
    */

    // Mock response for demo
    const mockTxDigest = `0x${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`;

    return NextResponse.json({
      success: true,
      txDigest: mockTxDigest,
      message: 'Credential revoked successfully',
    });

  } catch (error: any) {
    console.error('Revoke credential error:', error);
    return NextResponse.json(
      { error: 'Failed to revoke credential', details: error.message },
      { status: 500 }
    );
  }
}