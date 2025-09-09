
'use client';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { LoginForm } from '@/components/login-form';
import { SignupForm } from '@/components/signup-form';
import { LogIn, UserPlus } from 'lucide-react';

export function AuthForms() {
  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Popover>
        <PopoverTrigger asChild>
          <Button size="lg" className="w-full sm:w-auto">
            <LogIn className="mr-2 h-5 w-5" /> Login
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <LoginForm />
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary" size="lg" className="w-full sm:w-auto">
            <UserPlus className="mr-2 h-5 w-5" /> Sign Up
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <SignupForm />
        </PopoverContent>
      </Popover>
    </div>
  );
}
