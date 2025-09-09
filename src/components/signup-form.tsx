
'use client';

import { useCallback, useRef, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  validateInput,
  type ValidateInputType,
} from '@/ai/flows/real-time-form-validation';
import { signup } from '@/lib/auth';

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

const SignupSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(1, 'Password is required.'),
});

type SignupFormValues = z.infer<typeof SignupSchema>;

export function SignupForm() {
  const [isPending, startTransition] = useTransition();
  const validationTimeout = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(SignupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const handleRealTimeValidation = useCallback(
    (field: keyof SignupFormValues, value: string) => {
      if (validationTimeout.current) {
        clearTimeout(validationTimeout.current);
      }
      validationTimeout.current = setTimeout(async () => {
        if (value) {
          const validationInput: ValidateInputType = {
            field,
            value,
            type: field === 'name' ? 'text' : field,
            required: true,
          };
          const result = await validateInput(validationInput);
          if (!result.isValid) {
            form.setError(field, {
              type: 'manual',
              message: result.errorMessage,
            });
          } else {
             if (form.formState.errors[field]?.type === 'manual') {
              form.clearErrors(field);
              form.trigger(field);
            }
          }
        } else {
            form.trigger(field);
        }
      }, 500);
    },
    [form]
  );

  function onSubmit(values: SignupFormValues) {
    startTransition(async () => {
      try {
        await signup(values.email);
        toast({
          title: 'Account Created',
          description: 'Redirecting...',
        });
      } catch (error) {
        toast({
          title: 'Signup Failed',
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
        <h3 className="text-xl font-bold font-headline">Create an account</h3>
        <p className="text-sm text-muted-foreground">
          Enter your details below to get started.
        </p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="John Doe"
                    onBlur={(e) => {
                      field.onBlur(e);
                      handleRealTimeValidation('name', e.target.value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
            Create Account
          </Button>
        </form>
      </Form>
    </div>
  );
}
