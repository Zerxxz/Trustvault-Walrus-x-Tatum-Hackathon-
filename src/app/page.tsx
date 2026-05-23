'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Shield, 
  FileCheck, 
  Globe, 
  Lock, 
  Zap, 
  Users,
  ArrowRight,
  CheckCircle,
  Star,
  ExternalLink
} from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Tamper-Proof',
    description: 'Credentials are immutably recorded on Sui blockchain. No one can forge or alter them.',
  },
  {
    icon: FileCheck,
    title: 'Document Integrity',
    description: 'Original documents stored on Walrus with SHA-256 hash verification for complete trust.',
  },
  {
    icon: Globe,
    title: 'Public Verification',
    description: 'Anyone can verify a credential instantly — no need to contact the issuer.',
  },
  {
    icon: Lock,
    title: 'Revocation Support',
    description: 'Issuers can revoke credentials when needed — verification reflects real-time status.',
  },
  {
    icon: Zap,
    title: 'Fast & Scalable',
    description: 'Powered by Sui blockchain for lightning-fast verification at any scale.',
  },
  {
    icon: Users,
    title: 'Multi-Issuer Support',
    description: 'Organizations can issue credentials with proper authorization via IssuerCap.',
  },
];

const howItWorks = [
  {
    step: 1,
    title: 'Upload Document',
    description: 'Issuer uploads the credential document — PDF, image, or certificate file.',
  },
  {
    step: 2,
    title: 'Store on Walrus',
    description: 'Document is stored on Walrus decentralized storage, returning a unique blob ID.',
  },
  {
    step: 3,
    title: 'Record on Sui',
    description: 'Smart contract records the credential hash and Walrus reference on Sui blockchain.',
  },
  {
    step: 4,
    title: 'Verify Anywhere',
    description: 'Anyone can verify by entering the credential ID — instant, trustless verification.',
  },
];

const hackathonLinks = {
  tatumDiscord: 'https://discord.gg/tatum',
  walrusDiscord: 'https://discord.gg/walrus',
  submitForm: '#', // Replace with actual submission form URL
  dashboard: 'https://dashboard.tatum.io',
};

export default function HomePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-dark-300 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 bg-grid pointer-events-none" />
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl animate-pulse-slow" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient">TrustVault</span>
          </div>
          
          <div className="flex items-center gap-4">
            <Link 
              href="/verify" 
              className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
            >
              Verify
            </Link>
            <Link 
              href="/issuer" 
              className="btn-primary !py-2 !px-5 text-sm"
            >
              Issue Credential
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          {/* Hackathon Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 mb-8 animate-fade-in">
            <Star className="w-4 h-4 text-brand-400" />
            <span className="text-sm text-brand-400 font-medium">Tatum x Walrus Hackathon 2026</span>
          </div>

          <h1 
            className={`text-5xl md:text-7xl font-bold mb-6 animate-slide-up ${mounted ? 'opacity-100' : 'opacity-0'}`}
            style={{ transitionDelay: '100ms' }}
          >
            <span className="text-gradient">Decentralized</span>
            <br />
            Credential Storage
          </h1>

          <p 
            className={`text-xl text-gray-400 max-w-2xl mx-auto mb-10 animate-slide-up ${mounted ? 'opacity-100' : 'opacity-0'}`}
            style={{ transitionDelay: '200ms' }}
          >
            Issue, verify, and manage tamper-proof credentials on Sui blockchain 
            with Walrus decentralized storage. No more fake certificates.
          </p>

          <div 
            className={`flex flex-col sm:flex-row gap-4 justify-center animate-slide-up ${mounted ? 'opacity-100' : 'opacity-0'}`}
            style={{ transitionDelay: '300ms' }}
          >
            <Link href="/issuer" className="btn-primary flex items-center justify-center gap-2">
              <span>Issue Credential</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/verify" className="px-6 py-3 rounded-xl border border-white/20 text-gray-300 hover:text-white hover:border-white/40 transition-all flex items-center justify-center gap-2">
              <Globe className="w-5 h-5" />
              <span>Verify Credential</span>
            </Link>
          </div>

          {/* Hackathon Stats */}
          <div 
            className={`mt-16 flex flex-wrap justify-center gap-8 animate-slide-up ${mounted ? 'opacity-100' : 'opacity-0'}`}
            style={{ transitionDelay: '400ms' }}
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient">$2,000</div>
              <div className="text-sm text-gray-500">Prize Pool</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient">14</div>
              <div className="text-sm text-gray-500">Days to Build</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient">$400</div>
              <div className="text-sm text-gray-500">Special Awards</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              From document upload to blockchain verification — in 4 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {howItWorks.map((item, index) => (
              <div 
                key={item.step}
                className="relative glass-card p-6 group hover:border-brand-500/30 transition-all duration-300"
              >
                <div className="absolute -top-4 -left-4 w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white font-bold shadow-lg shadow-brand-500/30">
                  {item.step}
                </div>
                <div className="mt-4">
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-400">{item.description}</p>
                </div>
                {index < howItWorks.length - 1 && (
                  <ArrowRight className="absolute -right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-brand-500/50 hidden md:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Built for Trust</h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Every credential is secured by decentralized infrastructure
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="credential-card group">
                <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-brand-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-20 px-6 relative">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-8 md:p-12">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">Powered By</h2>
            </div>
            
            <div className="grid grid-cols-3 gap-8 items-center">
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">Sui</div>
                <div className="text-sm text-gray-400">Blockchain</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">Tatum</div>
                <div className="text-sm text-gray-400">RPC Provider</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold mb-2">Walrus</div>
                <div className="text-sm text-gray-400">Storage</div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-white/10">
              <div className="flex flex-wrap justify-center gap-4">
                <a 
                  href={hackathonLinks.tatumDiscord} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm"
                >
                  Join Tatum Discord
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a 
                  href={hackathonLinks.walrusDiscord} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm"
                >
                  Join Walrus Discord
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a 
                  href={hackathonLinks.dashboard} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm"
                >
                  Get Tatum API Key
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Judging Criteria */}
      <section className="py-20 px-6 relative">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Judging Criteria</h2>
            <p className="text-gray-400">How winners will be selected</p>
          </div>

          <div className="space-y-4">
            <div className="glass-card p-6 flex items-center gap-6">
              <div className="text-3xl font-bold text-brand-400">30%</div>
              <div>
                <div className="font-semibold">Walrus + Tatum Integration</div>
                <div className="text-sm text-gray-400">Meaningful use of Walrus storage and Tatum RPC</div>
              </div>
            </div>
            <div className="glass-card p-6 flex items-center gap-6">
              <div className="text-3xl font-bold text-brand-400">30%</div>
              <div>
                <div className="font-semibold">Technical Quality</div>
                <div className="text-sm text-gray-400">Clean code and successful integration</div>
              </div>
            </div>
            <div className="glass-card p-6 flex items-center gap-6">
              <div className="text-3xl font-bold text-brand-400">20%</div>
              <div>
                <div className="font-semibold">Creativity</div>
                <div className="text-sm text-gray-400">Novel and innovative implementation</div>
              </div>
            </div>
            <div className="glass-card p-6 flex items-center gap-6">
              <div className="text-3xl font-bold text-brand-400">20%</div>
              <div>
                <div className="font-semibold">Presentation</div>
                <div className="text-sm text-gray-400">Clear docs and working demo video</div>
              </div>
            </div>
          </div>

          {/* Special Awards */}
          <div className="mt-12 grid md:grid-cols-2 gap-6">
            <div className="glass-card p-6 border border-yellow-500/20">
              <div className="flex items-center gap-3 mb-4">
                <Star className="w-6 h-6 text-yellow-400" />
                <span className="text-xl font-bold">Special Award</span>
              </div>
              <div className="text-2xl font-bold text-yellow-400 mb-2">$200</div>
              <div className="font-semibold mb-2">Best Walrus Integration</div>
              <div className="text-sm text-gray-400">Most creative and effective use of Walrus decentralized storage</div>
            </div>
            <div className="glass-card p-6 border border-blue-500/20">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="w-6 h-6 text-blue-400" />
                <span className="text-xl font-bold">Special Award</span>
              </div>
              <div className="text-2xl font-bold text-blue-400 mb-2">$200</div>
              <div className="font-semibold mb-2">Best Use of Tatum Tools</div>
              <div className="text-sm text-gray-400">Most effective use of Tatum RPC endpoints and Data APIs</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 relative">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Build?
          </h2>
          <p className="text-gray-400 mb-10 max-w-xl mx-auto">
            Join the hackathon and create a decentralized credential system 
            that solves real-world verification problems.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/issuer" className="btn-primary flex items-center justify-center gap-2">
              Start Building
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl border border-white/20 text-gray-300 hover:text-white hover:border-white/40 transition-all flex items-center justify-center gap-2"
            >
              View on GitHub
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-500 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">TrustVault</span>
          </div>
          <div className="text-sm text-gray-500">
            Built for Tatum x Walrus Hackathon — May 2026
          </div>
        </div>
      </footer>
    </div>
  );
}