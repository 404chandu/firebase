import { getSession, logout } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { AuthForms } from '@/components/auth-forms';

export default async function Home() {
  const session = await getSession();

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background text-foreground p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(135,206,235,0.3),rgba(255,255,255,0))]"></div>
      
      <div className="container mx-auto flex max-w-2xl flex-col items-center justify-center text-center">
        <div className="mb-8">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-foreground font-headline mb-4">
            {session ? `Welcome Back,` : 'Welcome to Access Hub'}
          </h1>
          {session && (
            <p className="text-3xl md:text-4xl font-medium text-primary font-headline break-all">
              {session.value}
            </p>
          )}
        </div>

        {session ? (
          <form
            action={async () => {
              'use server';
              await logout();
            }}
          >
            <Button type="submit" size="lg">
              Logout
            </Button>
          </form>
        ) : (
          <>
            <p className="max-w-md text-lg text-muted-foreground mb-8">
              Your one-stop solution for secure access. Please sign in or create an account to continue.
            </p>
            <AuthForms />
          </>
        )}
      </div>
    </div>
  );
}
