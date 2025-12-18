import { Link, useLocation } from "react-router-dom";
import { Leaf, Calendar, TrendingUp, Award, Users } from "lucide-react";

interface NavbarProps {
  account?: string;
  chainId?: number;
  isConnected: boolean;
  onConnect: () => void;
}

export function Navbar({ account, chainId, isConnected, onConnect }: NavbarProps) {
  const location = useLocation();

  const navItems = [
    { path: "/", icon: Leaf, label: "Dashboard" },
    { path: "/record", icon: Calendar, label: "Daily Record" },
    { path: "/progress", icon: TrendingUp, label: "Progress" },
    { path: "/rewards", icon: Award, label: "Rewards" },
    { path: "/community", icon: Users, label: "Community" },
  ];

  return (
    <nav className="bg-white/90 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2">
              <Leaf className="w-8 h-8 text-vegan-600" />
              <span className="text-2xl font-bold bg-gradient-to-r from-vegan-600 to-vegan-800 bg-clip-text text-transparent">
                VeganWeek
              </span>
            </Link>

            <div className="hidden md:flex space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                      isActive
                        ? "bg-vegan-100 text-vegan-800 font-semibold"
                        : "text-gray-600 hover:bg-vegan-50 hover:text-vegan-700"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {isConnected ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block text-right">
                  <div className="text-xs text-gray-500">Chain ID: {chainId}</div>
                  <div className="text-sm font-mono text-vegan-700">
                    {account?.slice(0, 6)}...{account?.slice(-4)}
                  </div>
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            ) : (
              <button
                onClick={onConnect}
                className="bg-gradient-to-r from-vegan-600 to-vegan-700 hover:from-vegan-700 hover:to-vegan-800 text-white font-semibold py-2 px-6 rounded-lg shadow-lg transition-all transform hover:scale-105"
              >
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden border-t border-gray-200">
        <div className="flex justify-around py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-all ${
                  isActive
                    ? "text-vegan-600"
                    : "text-gray-400 hover:text-vegan-500"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}


