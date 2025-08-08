'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RecaptchaVerifier, signInWithPhoneNumber, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { signInAdmin, signInVendor } from '@/app/actions';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Eye, EyeOff } from 'lucide-react';

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: any;
  }
}

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    width="24px"
    height="24px"
  >
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    />
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
    />
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.901,35.636,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    />
  </svg>
);

const PhoneSignInForm = ({isLoading, onCodeSent}: {isLoading: boolean, onCodeSent: () => void}) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isSending, setIsSending] = useState(false);
    const { toast } = useToast();

     const setupRecaptcha = () => {
        if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            size: 'invisible',
            callback: (response: any) => {},
        });
        }
        return window.recaptchaVerifier;
    };

    const handleSendCode = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSending(true);
        try {
            const recaptchaVerifier = setupRecaptcha();
            const confirmationResult = await signInWithPhoneNumber(
                auth,
                phoneNumber,
                recaptchaVerifier
            );
            window.confirmationResult = confirmationResult;
            toast({
                title: 'Verification Code Sent',
                description: 'Please check your phone for the code.',
            });
            onCodeSent();
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: error.message,
            });
        } finally {
            setIsSending(false);
        }
    }

    return (
        <form onSubmit={handleSendCode} className="space-y-4">
            <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
                id="phone"
                type="tel"
                placeholder="e.g. +16505551234"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
            />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading || isSending}>
            {isSending ? 'Sending...' : 'Send Verification Code'}
            </Button>
        </form>
    )
}

const VerificationCodeForm = ({isLoading}: {isLoading: boolean}) => {
    const [verificationCode, setVerificationCode] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const router = useRouter();
    const { toast } = useToast();

    const handleVerifyCode = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsVerifying(true);
        try {
            await window.confirmationResult.confirm(verificationCode);
            toast({
                title: 'Success',
                description: 'You have been signed in successfully.',
            });
            router.push('/');
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Invalid verification code. Please try again.',
            });
        } finally {
            setIsVerifying(false);
        }
    };

    return (
        <form onSubmit={handleVerifyCode} className="space-y-4">
            <div className="space-y-2">
            <Label htmlFor="code">Verification Code</Label>
            <Input
                id="code"
                type="text"
                placeholder="Enter verification code"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                required
            />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading || isVerifying}>
            {isVerifying ? 'Verifying...' : 'Verify and Sign In'}
            </Button>
        </form>
    )
}

const EmailPasswordForm = ({ onSignIn, isLoading }: { onSignIn: (e: React.FormEvent<HTMLFormElement>) => void, isLoading: boolean }) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <form onSubmit={onSignIn} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="user@example.com" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                    <Input id="password" name="password" type={showPassword ? 'text' : 'password'} required />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                        onClick={() => setShowPassword(prev => !prev)}
                    >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                </div>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
        </form>
    );
};


export default function SignInPage() {
  const [phoneStep, setPhoneStep] = useState<'phoneNumber' | 'verification'>('phoneNumber');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
         toast({
            title: 'Success',
            description: 'You have been signed in successfully with Google.',
        });
        router.push('/');

    } catch (error: any) {
         toast({
            variant: 'destructive',
            title: 'Google Sign-In Error',
            description: error.message,
        });
    } finally {
        setIsLoading(false);
    }
  }

  const handleAdminSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await signInAdmin(formData);
    if (result.error) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    } else {
       toast({
        title: 'Success',
        description: 'Administrator signed in successfully.',
      });
      router.push('/admin');
    }
    setIsLoading(false);
  }

  const handleVendorSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await signInVendor(formData);
    if (result.error) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    } else {
       toast({
        title: 'Success',
        description: 'Vendor signed in successfully.',
      });
      router.push('/vendor');
    }
    setIsLoading(false);
  }

    const handleFarmerEmailSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        if (!email || !password) {
            toast({ variant: 'destructive', title: 'Error', description: 'Email and password are required.' });
            setIsLoading(false);
            return;
        }

        try {
            await signInWithEmailAndPassword(auth, email, password);
            toast({ title: 'Success', description: 'You have been signed in successfully.' });
            router.push('/');
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setIsLoading(false);
        }
    };


  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Sign In</CardTitle>
            <CardDescription>
              Select your role to sign in to your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <Tabs defaultValue="farmer" onValueChange={() => setPhoneStep('phoneNumber')}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="farmer">Farmer</TabsTrigger>
                <TabsTrigger value="vendor">Vendor</TabsTrigger>
                <TabsTrigger value="admin">Administrator</TabsTrigger>
              </TabsList>
              <TabsContent value="farmer" className="mt-6">
                <Button type="button" variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
                    <GoogleIcon className="mr-2" /> Sign in with Google
                </Button>
                <div className="flex items-center gap-4 my-4">
                    <Separator className="flex-1" />
                    <span className="text-xs text-muted-foreground">OR</span>
                    <Separator className="flex-1" />
                </div>
                {phoneStep === 'phoneNumber' ? (
                   <Tabs defaultValue="email">
                        <TabsList className="grid w-full grid-cols-2 mb-4">
                            <TabsTrigger value="email">Use Email</TabsTrigger>
                            <TabsTrigger value="phone">Use Phone</TabsTrigger>
                        </TabsList>
                        <TabsContent value="email">
                            <EmailPasswordForm onSignIn={handleFarmerEmailSignIn} isLoading={isLoading} />
                        </TabsContent>
                        <TabsContent value="phone">
                            <PhoneSignInForm isLoading={isLoading} onCodeSent={() => setPhoneStep('verification')} />
                        </TabsContent>
                   </Tabs>
                ) : (
                  <VerificationCodeForm isLoading={isLoading} />
                )}
              </TabsContent>
               <TabsContent value="vendor" className="mt-6">
                 {phoneStep === 'phoneNumber' ? (
                    <Tabs defaultValue="email">
                        <TabsList className="grid w-full grid-cols-2 mb-4">
                            <TabsTrigger value="email">Use Email</TabsTrigger>
                            <TabsTrigger value="phone">Use Phone</TabsTrigger>
                        </TabsList>
                        <TabsContent value="email">
                           <EmailPasswordForm onSignIn={handleVendorSignIn} isLoading={isLoading} />
                        </TabsContent>
                        <TabsContent value="phone">
                             <PhoneSignInForm isLoading={isLoading} onCodeSent={() => setPhoneStep('verification')} />
                        </TabsContent>
                    </Tabs>
                 ) : (
                    <VerificationCodeForm isLoading={isLoading} />
                 )}
              </TabsContent>
              <TabsContent value="admin" className="mt-6">
                 <EmailPasswordForm onSignIn={handleAdminSignIn} isLoading={isLoading} />
              </TabsContent>
            </Tabs>
            <div id="recaptcha-container" className="mt-4"></div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
