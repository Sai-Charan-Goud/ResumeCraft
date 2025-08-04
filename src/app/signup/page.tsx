
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  createUserWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult,
  linkWithPhoneNumber,
  updatePassword,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Loader2, FileText } from 'lucide-react';

declare global {
    interface Window {
      recaptchaVerifier?: RecaptchaVerifier;
      confirmationResult?: ConfirmationResult;
    }
}

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const router = useRouter();
  const { toast } = useToast();

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            'size': 'invisible',
            'callback': (response: any) => {
                // reCAPTCHA solved, allow signInWithPhoneNumber.
            }
        });
    }
    return window.recaptchaVerifier;
  };


  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      toast({ title: 'Success', description: 'Account created successfully.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Signup Failed', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handlePhonePasswordSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const recaptchaVerifier = setupRecaptcha();
      // We will sign in the user anonymously first to link the phone number
      const confirmationResult = await signInWithPhoneNumber(auth, `+${phone}`, recaptchaVerifier);
      window.confirmationResult = confirmationResult;
      setStep('otp');
      toast({ title: 'OTP Sent', description: 'Please check your phone for the OTP.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Failed to send OTP', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneOtpSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const recaptchaVerifier = setupRecaptcha();
      const confirmationResult = await signInWithPhoneNumber(auth, `+${phone}`, recaptchaVerifier);
      window.confirmationResult = confirmationResult;
      setStep('otp');
      toast({ title: 'OTP Sent', description: 'Please check your phone for the OTP.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Failed to send OTP', description: error.message });
    } finally {
      setLoading(false);
    }
  };


  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
        if(window.confirmationResult) {
            const result = await window.confirmationResult.confirm(otp);
            const user = result.user;
            if (password) { // This is for the phone + password flow
                await updatePassword(user, password);
            }
            toast({ title: 'Success', description: 'Account created and logged in.' });
            router.push('/dashboard');
        } else {
            throw new Error("Could not verify OTP. Please try again.");
        }
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'OTP Verification Failed', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPhone('');
    setPassword('');
    setOtp('');
    setStep('credentials');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
              <FileText className="h-8 w-8 text-primary" />
              <span className="text-2xl font-semibold font-headline">Rezyme</span>
            </div>
          <CardTitle>Create an Account</CardTitle>
          <CardDescription>Join Rezyme to build your professional resume.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="email" onValueChange={resetForm}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="phone">Phone (OTP)</TabsTrigger>
              <TabsTrigger value="phone-password">Phone + Password</TabsTrigger>
            </TabsList>

            <TabsContent value="email">
              <form onSubmit={handleEmailSignup} className="space-y-4 pt-4">
                <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" /> : 'Sign Up with Email'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="phone">
                {step === 'credentials' ? (
                    <form onSubmit={handlePhoneOtpSignup} className="space-y-4 pt-4">
                        <Input type="tel" placeholder="Phone Number (e.g. 11234567890)" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : 'Send OTP'}
                        </Button>
                    </form>
                ) : (
                    <form onSubmit={handleOtpVerify} className="space-y-4 pt-4">
                        <Input type="text" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} required />
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : 'Verify OTP & Sign Up'}
                        </Button>
                    </form>
                )}
            </TabsContent>

            <TabsContent value="phone-password">
                {step === 'credentials' ? (
                    <form onSubmit={handlePhonePasswordSignup} className="space-y-4 pt-4">
                        <Input type="tel" placeholder="Phone Number (e.g. 11234567890)" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                        <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : 'Send OTP'}
                        </Button>
                    </form>
                ) : (
                     <form onSubmit={handleOtpVerify} className="space-y-4 pt-4">
                        <p className="text-sm text-center text-muted-foreground">Verifying phone: +{phone}</p>
                        <Input type="text" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} required />
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : 'Verify & Create Account'}
                        </Button>
                    </form>
                )}
            </TabsContent>
          </Tabs>
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/login" className="underline">
              Log in
            </Link>
          </div>
        </CardContent>
      </Card>
      <div id="recaptcha-container"></div>
    </div>
  );
}
