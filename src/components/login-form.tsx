
'use client';

import { useCallback, useRef, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  validateInput,
  type ValidateInputType,
} from '@/ai/flows/real-time-form-validation';
import { login } from '@/lib/auth';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const LoginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

type LoginFormValues = z.infer<typeof LoginSchema>;

export function LoginForm() {
  const [isPending, startTransition] = useTransition();
  const validationTimeout = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleRealTimeValidation = useCallback(
    (field: keyof LoginFormValues, value: string) => {
      if (validationTimeout.current) {
        clearTimeout(validationTimeout.current);
      }
      validationTimeout.current = setTimeout(async () => {
        // Only validate if there's a value, let zod handle empty required fields
        if (value) {
          const validationInput: ValidateInputType = {
            field,
            value,
            type: field,
            required: true,
          };
          const result = await validateInput(validationInput);
          if (!result.isValid) {
            form.setError(field, {
              type: 'manual',
              message: result.errorMessage,
            });
          } else {
            // If AI says it's valid, clear manual errors and re-trigger zod validation
            if (form.formState.errors[field]?.type === 'manual') {
              form.clearErrors(field);
              form.trigger(field);
            }
          }
        } else {
            // If field is cleared, re-trigger zod validation for required check
            form.trigger(field);
        }
      }, 500);
    },
    [form]
  );

  function onSubmit(values: LoginFormValues) {
    startTransition(async () => {
      try {
        await login(values.email);
        toast({
          title: 'Login Successful',
          description: 'Redirecting...',
        });
      } catch (error) {
        toast({
          title: 'Login Failed',
          description:
            error instanceof Error ? error.message : 'An unknown error occurred.',
          variant: 'destructive',
        });
      }
    });
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-2 text-center">
        <h3 className="text-xl font-bold font-headline">Login</h3>
        <p className="text-sm text-muted-foreground">
          Enter your credentials to access your account.
        </p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="name@example.com"
                    type="email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect="off"
                    onBlur={(e) => {
                      field.onBlur(e);
                      handleRealTimeValidation('email', e.target.value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    placeholder="********"
                    onBlur={(e) => {
                      field.onBlur(e);
                      handleRealTimeValidation('password', e.target.value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign In
          </Button>
        </form>
      </Form>
    </div>
  );
}
