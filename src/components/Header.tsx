
"use client"
import Link from 'next/link';
import { Button } from './ui/button';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { Menu, FileText, LogIn, LogOut } from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const Logo = () => (
    <Link href="/" className="flex items-center gap-2" prefetch={false}>
        <FileText className="h-6 w-6 text-primary" />
        <span className="text-lg font-semibold font-headline">ResumeCraft</span>
    </Link>
);

export function Header() {
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
        });
        return () => unsubscribe();
    }, []);

    const handleLogout = async () => {
        await signOut(auth);
        router.push('/');
    };

    return (
        <header className="px-4 lg:px-6 h-16 flex items-center bg-card border-b">
            <Logo />
            <nav className="ml-auto hidden lg:flex gap-4 sm:gap-6 items-center">
                <Link href="/#features" className="text-sm font-medium hover:underline underline-offset-4" prefetch={false}>
                    Features
                </Link>
                {user ? (
                    <>
                         <Button asChild>
                             <Link href="/dashboard">Dashboard</Link>
                         </Button>
                         <Button variant="ghost" onClick={handleLogout}>
                            <LogOut className="mr-2" /> Logout
                        </Button>
                    </>
                ) : (
                    <Button asChild>
                        <Link href="/login"><LogIn className="mr-2" /> Login</Link>
                    </Button>
                )}
            </nav>
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon" className="ml-auto lg:hidden">
                        <Menu className="h-6 w-6" />
                        <span className="sr-only">Toggle navigation menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="right">
                    <SheetHeader>
                        <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                    </SheetHeader>
                    <div className="flex flex-col gap-4 p-4">
                        <Logo />
                        <nav className="grid gap-2">
                           <Button asChild variant="ghost" className="justify-start">
                                <Link href="/#features" prefetch={false}>
                                    Features
                                </Link>
                           </Button>
                        </nav>
                         {user ? (
                             <>
                                <Button asChild className="mt-4">
                                    <Link href="/dashboard">Dashboard</Link>
                                </Button>
                                <Button variant="ghost" onClick={handleLogout} className="justify-start">
                                    <LogOut className="mr-2" /> Logout
                                </Button>
                             </>
                         ) : (
                             <Button asChild className="mt-4">
                                <Link href="/login"><LogIn className="mr-2" /> Login</Link>
                            </Button>
                         )}
                    </div>
                </SheetContent>
            </Sheet>
        </header>
    );
}
