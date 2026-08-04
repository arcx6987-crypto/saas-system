import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Briefcase, FileText, 
  FileSpreadsheet, Calendar, CreditCard, BarChart3, LogOut, Settings,
  Wallet, UserCog, Truck, Package
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/projects', label: 'Projects & Clients', icon: Briefcase },
  { path: '/invoices', label: 'Invoices', icon: FileText },
  { path: '/quotations', label: 'Quotations', icon: FileSpreadsheet },
  { path: '/meetings', label: 'Meetings', icon: Calendar },
  { path: '/payments', label: 'Payments', icon: CreditCard },
  { path: '/bills', label: 'Bill & Expenses', icon: Wallet },
  { path: '/payroll', label: 'Payroll HR', icon: UserCog },
  { path: '/suppliers', label: 'Supplier', icon: Truck },
  { path: '/bridal-stock', label: 'Bridal Stock', icon: Package },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-[72px]' : 'w-[240px]'} bg-white border-r border-border flex flex-col shrink-0 transition-all duration-300`}>
        {/* Logo */}
        <div className="p-5 flex items-center gap-3 border-b border-border">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l2.5 7.5L22 9l-6 4.5L18 21l-6-4.5L6 21l2-7.5L2 9l7.5-1.5L12 3z"/>
            </svg>
          </div>
          {!collapsed && (
            <div>
              <div className="font-display font-bold text-[22px] leading-none tracking-tight text-foreground">VL BRIDAL</div>
              <div className="text-[9px] font-medium text-muted-foreground tracking-[0.25em] uppercase mt-1">MANAGEMENT</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-all duration-200
                  ${active 
                    ? 'bg-primary text-primary-foreground shadow-sm' 
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }
                  ${collapsed ? 'justify-center px-2' : ''}
                `}
              >
                <Icon size={16} className="shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-border">
          <button
            onClick={() => navigate('/')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-all duration-200
              ${collapsed ? 'justify-center px-2' : ''}
            `}
          >
            <LogOut size={16} className="shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-[#fbfbfb]">
        <Outlet />
      </main>
    </div>
  );
}