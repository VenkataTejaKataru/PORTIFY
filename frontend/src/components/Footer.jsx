import { Link } from 'react-router-dom';
import { Github, Linkedin, Twitter, Mail } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.07] bg-[#060911]/80 backdrop-blur-xl mt-24">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-4">
            <Logo size="md" showTag />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              The AI-powered professional portfolio builder crafted for engineers, designers, researchers, and ambitious graduates.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { icon: Github, label: 'GitHub', href: 'https://github.com' },
                { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
                { icon: Twitter, label: 'Twitter', href: 'https://twitter.com' },
                { icon: Mail, label: 'Contact', href: 'mailto:hello@portify.app' },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="h-9 w-9 rounded-xl border border-white/[0.08] bg-white/[0.04] flex items-center justify-center text-slate-400 hover:text-white hover:border-violet-400/40 transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 space-y-3 text-sm">
            <h4 className="font-semibold text-white">Product</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="/#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="/#templates" className="hover:text-white transition-colors">Templates</a></li>
              <li><a href="/#pricing" className="hover:text-white transition-colors">Pricing</a></li>
              <li><Link to="/templates" className="hover:text-white transition-colors">Live Gallery</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3 text-sm">
            <h4 className="font-semibold text-white">Platform</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              <li><Link to="/builder" className="hover:text-white transition-colors">Portfolio Builder</Link></li>
              <li><Link to="/resume" className="hover:text-white transition-colors">Resume Builder</Link></li>
              <li><Link to="/editor" className="hover:text-white transition-colors">Live Editor</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3 text-sm">
            <h4 className="font-semibold text-white">Company</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="/#how-it-works" className="hover:text-white transition-colors">About</a></li>
              <li><a href="mailto:hello@portify.app" className="hover:text-white transition-colors">Contact</a></li>
              <li><Link to="/support" className="hover:text-white transition-colors">Help & Support</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3 text-sm">
            <h4 className="font-semibold text-white">Legal</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="/#faq" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="/#faq" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} PORTIFY. All rights reserved.</span>
          <span>Engineered with React, Framer Motion, Tailwind CSS, Express & PostgreSQL.</span>
        </div>
      </div>
    </footer>
  );
}
