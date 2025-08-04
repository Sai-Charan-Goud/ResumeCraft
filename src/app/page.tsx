import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Bot, Linkedin } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Craft Your Professional Story with ResumeCraft
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Build a stunning digital resume in minutes. Leverage AI-powered suggestions and seamless LinkedIn imports to stand out.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/dashboard">
                      Start Building for Free
                    </Link>
                  </Button>
                </div>
              </div>
              <Image
                src="https://placehold.co/600x400.png"
                width="600"
                height="400"
                alt="Hero"
                data-ai-hint="resume builder interface"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
              />
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-secondary">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Key Features</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Everything You Need to Succeed</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Our platform is packed with features designed to make resume building effortless and effective.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 mt-12">
              <Card className="shadow-lg">
                <CardContent className="p-6 grid gap-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 text-primary p-3 rounded-full">
                      <CheckCircle className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold">Real-time Preview</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    See your resume come to life as you type. No more guessing how your final document will look.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg">
                <CardContent className="p-6 grid gap-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 text-primary p-3 rounded-full">
                      <Bot className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold">AI Skill Suggestions</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Get intelligent skill recommendations based on your job title to perfectly tailor your resume.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg">
                <CardContent className="p-6 grid gap-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 text-primary p-3 rounded-full">
                      <Linkedin className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold">LinkedIn Import</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Save time by importing your professional data directly from your LinkedIn profile in one click.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} ResumeCraft. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
