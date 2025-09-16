import React from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Settings, User, Bell, HelpCircle } from 'lucide-react';

export function EnterpriseHeader() {
  return (
    <header className="border-b border-green-200 bg-white/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <img
              src="/src/assets/Algoleap.png"
              alt="algoleap"
              className="h-8 w-auto"
            />
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              Enterprise Platform
            </Badge>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="text-gray-600 hover:text-green-600 transition-colors">
              Platform
            </a>
            <a href="#" className="text-gray-600 hover:text-green-600 transition-colors">
              Documentation
            </a>
            <a href="#" className="text-gray-600 hover:text-green-600 transition-colors">
              Support
            </a>
            <a href="#" className="text-gray-600 hover:text-green-600 transition-colors">
              Pricing
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-green-600">
              <HelpCircle className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-green-600">
              <Bell className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-green-600">
              <Settings className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-600 hover:text-green-600">
              <User className="w-4 h-4" />
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white"
              size="sm"
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}