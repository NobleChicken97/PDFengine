import { Link, useLocation } from 'react-router-dom';
import {
  Combine,
  Scissors,
  FileSearch,
  FileOutput,
  FileText,
  Home,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  description: string;
}

const navItems: NavItem[] = [
  {
    path: '/',
    label: 'Home',
    icon: Home,
    description: 'Dashboard',
  },
  {
    path: '/chat',
    label: 'AI Chat',
    icon: MessageSquare,
    description: 'Chat with your PDFs',
  },
  {
    path: '/merge',
    label: 'Merge PDFs',
    icon: Combine,
    description: 'Combine multiple PDFs',
  },
  {
    path: '/split',
    label: 'Split PDF',
    icon: Scissors,
    description: 'Divide PDF into parts',
  },
  {
    path: '/extract',
    label: 'Extract',
    icon: FileSearch,
    description: 'Extract text & images',
  },
  {
    path: '/convert',
    label: 'Convert',
    icon: FileOutput,
    description: 'PDF to Word/HTML',
  },
  {
    path: '/markdown-to-pdf',
    label: 'MD to PDF',
    icon: FileText,
    description: 'Markdown to PDF',
  },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r bg-muted/30">
      <div className="flex-1 py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Icon className="h-5 w-5" />
                <div className="flex-1">
                  <p className="font-medium">{item.label}</p>
                  <p
                    className={cn(
                      'text-xs',
                      isActive ? 'text-primary-foreground/70' : 'text-muted-foreground'
                    )}
                  >
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="border-t p-4">
        <p className="text-xs text-muted-foreground">
          100% client-side processing.
          <br />
          Your files never leave your device.
        </p>
      </div>
    </aside>
  );
}
