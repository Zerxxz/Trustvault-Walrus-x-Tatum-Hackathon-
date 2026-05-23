import { NextRequest, NextResponse } from 'next/server';
import { verifyCredential, getWalrusBlob, getSuiClient } from '@/lib/tatum';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const credentialId = searchParams.get('id');

    if (!credentialId) {
      return NextResponse.json(
        { error: 'Credential ID is required' },
        { status: 400 }
      );
    }

    // Fetch credential data from blockchain
    const credentialData = await verifyCredential(credentialId);

    if (!credentialData) {
      return NextResponse.json(
        { error: 'Credential not found' },
        { status: 404 }
      );
    }

    // Check if document is available on Walrus
    let documentUrl = null;
    if (credentialData.walrus_blob_id) {
      // In production, this would return a signed URL to access the document
      // For now, just indicate the blob exists
      documentUrl = `https://walrus.testnet.sui.io/v1/blobs/${credentialData.walrus_blob_id}`;
    }

    return NextResponse.json({
      success: true,
      credential: {
        ...credentialData,
        documentUrl,
      },
    });

  } catch (error: any) {
    console.error('Verify credential error:', error);
    return NextResponse.json(
      { error: 'Failed to verify credential', details: error.message },
      { status: 500 }
    );
  }
}

// POST: Verify document integrity (recompute hash and compare)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { credentialId, documentHash } = body;

    if (!credentialId || !documentHash) {
      return NextResponse.json(
        { error: 'Credential ID and document hash are required' },
        { status: 400 }
      );
    }

    // Get credential data
    const credentialData = await verifyCredential(credentialId);

    if (!credentialData) {
      return NextResponse.json(
        { error: 'Credential not found' },
        { status: 404 }
      );
    }

    // Verify document integrity by comparing hashes
    const isValid = credentialData.document_hash.toLowerCase() === documentHash.toLowerCase();

    return NextResponse.json({
      success: true,
      verification: {
        credentialId,
        isValid,
        storedHash: credentialData.document_hash,
        providedHash: documentHash,
        credentialStatus: credentialData.is_active ? 'active' : 'revoked',
      },
    });

  } catch (error: any) {
    console.error('Verify integrity error:', error);
    return NextResponse.json(
      { error: 'Failed to verify document integrity', details: error.message },
      { status: 500 }
    );
  }
}