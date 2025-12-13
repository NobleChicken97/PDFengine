import { Link, useLocation } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Header() {
  const location = useLocation();

  const navItems = [
    { path: '/merge', label: 'Merge' },
    { path: '/split', label: 'Split' },
    { path: '/extract', label: 'Extract' },
    { path: '/convert', label: 'Convert' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 mr-8">
          <FileText className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">LovePdfEngine</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'text-sm font-medium transition-colors hover:text-primary',
                location.pathname === item.path
                  ? 'text-primary'
                  : 'text-muted-foreground'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right side - can add theme toggle, etc. later */}
        <div className="ml-auto flex items-center gap-4">
          <a
            href="https://github.com/NobleChicken97/PDFengine"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            GitHub
          </a>
        </div>
      </div>
    </header>
  );
}
