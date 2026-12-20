import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Library, 
  Heart, 
  Settings, 
  Crown as CrownIcon, 
  LogOut 
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { PaymentDialog } from './PaymentDialog';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [isPremiumDialogOpen, setIsPremiumDialogOpen] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    const checkPremiumStatus = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('is_premium')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error fetching premium status:', error);
          return;
        }

        setIsPremium(data?.is_premium || false);
      } catch (err) {
        console.error('Unexpected error checking premium status:', err);
      }
    };

    checkPremiumStatus();
  }, [user]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const sidebarItems = [
    { 
      icon: Home, 
      label: 'Home', 
      path: '/' 
    },
    { 
      icon: Library, 
      label: 'Library', 
      path: '/library' 
    },
    { 
      icon: Heart, 
      label: 'Favorites', 
      path: '/favorites' 
    },
    { 
      icon: Settings, 
      label: 'Settings', 
      path: '/settings' 
    }
  ];

  // Hardcoded Stripe payment link (replace with your actual link)
  const STRIPE_PAYMENT_LINK = 'https://buy.stripe.com/test_your_payment_link';

  return (
    <div className="fixed left-0 top-0 h-full w-64 border-r border-white/[0.06] bg-[#0d1016]/95 p-5 flex flex-col backdrop-blur-xl">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-sm font-black text-[#111318] shadow-[0_0_28px_rgba(163,255,18,0.22)]">C</div>
        <h1 className="text-xl font-bold tracking-tight">CINQ</h1>
        <span className="ml-auto rounded-full border border-white/10 px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] text-textSecondary">27</span>
      </div>

      <nav className="flex-grow">
        <ul className="space-y-2">
          {sidebarItems.map((item) => (
            <li key={item.path}>
              <Link 
                to={item.path} 
                className={`
                  flex items-center rounded-xl px-3 py-3 text-sm font-semibold transition-colors
                  ${location.pathname === item.path 
                    ? 'bg-primary text-[#111318] shadow-[0_8px_24px_rgba(163,255,18,0.12)]'
                    : 'text-textSecondary hover:bg-white/[0.05] hover:text-text'}
                `}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto space-y-2">
        <button 
          onClick={() => setIsPremiumDialogOpen(true)}
          className={`
            w-full flex items-center justify-center p-2 rounded-md transition-colors
            ${isPremium 
              ? 'bg-green-600 text-white hover:bg-green-700' 
              : 'bg-primary text-white hover:bg-primary-dark'}
          `}
        >
          <CrownIcon className="mr-2 h-5 w-5" />
          {isPremium ? 'Premium Active' : 'Upgrade to Premium'}
        </button>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center p-2 rounded-md hover:bg-background text-textSecondary"
        >
          <LogOut className="mr-2 h-5 w-5" />
          Logout
        </button>
      </div>

      <PaymentDialog 
        isOpen={isPremiumDialogOpen} 
        onClose={() => setIsPremiumDialogOpen(false)}
        paymentLink={STRIPE_PAYMENT_LINK}
        userId={user?.id || ''}
      />
    </div>
  );
};

export default Sidebar;