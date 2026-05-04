import Link from "next/link";
import { ArrowRight, GitBranch } from "lucide-react";

import { GitHubSignInButton } from "@/components/auth/auth-buttons";
import { IdearaLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { auth } from "@/server/auth/session";

export default async function HomePage() {
  const session = await auth();

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6">
        <header className="flex h-20 items-center justify-between">
          <IdearaLogo />
          {session?.user ? (
            <Button asChild className="rounded-md">
              <Link href="/dashboard">
                Open workspace
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : null}
        </header>
        <section className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h1 className="max-w-xl text-5xl font-semibold leading-[1.03] tracking-normal text-foreground md:text-6xl">
              Ideara
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
              An open-source personal whiteboard workspace for capturing ideas,
              drawing diagrams, and saving Excalidraw boards in your own
              Postgres database.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {session?.user ? (
                <Button asChild size="lg" className="h-11 rounded-md px-5">
                  <Link href="/dashboard">
                    Open workspace
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              ) : (
                <GitHubSignInButton />
              )}
              <Button
                variant="outline"
                size="lg"
                className="h-11 rounded-md px-5"
                asChild
              >
                <a
                  href="https://github.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <GitBranch className="size-4" />
                  Open-source ready
                </a>
              </Button>
            </div>
          </div>
          <div className="canvas-grid min-h-[520px] rounded-md border bg-muted/20 p-5 shadow-sm">
            <div className="flex h-full flex-col rounded-md border bg-background/90 shadow-sm">
              <div className="flex h-14 items-center gap-3 border-b px-4">
                <div className="h-3 w-3 rounded-full bg-pink-500" />
                <div className="h-3 w-3 rounded-full bg-violet-500" />
                <div className="h-3 w-3 rounded-full bg-cyan-500" />
                <span className="ml-auto text-sm text-muted-foreground">
                  Auto saved
                </span>
              </div>
              <div className="grid flex-1 grid-cols-[180px_1fr]">
                <div className="border-r p-4">
                  <div className="h-10 rounded-md bg-primary/10" />
                  <div className="mt-4 space-y-3">
                    <div className="h-12 rounded-md border bg-background" />
                    <div className="h-12 rounded-md border bg-background" />
                    <div className="h-12 rounded-md border bg-background" />
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <div className="relative h-64 w-80">
                    <div className="absolute left-4 top-8 rounded-md border border-violet-400 px-6 py-4 text-sm">
                      Idea
                    </div>
                    <div className="absolute right-5 top-8 rounded-md border border-blue-400 px-6 py-4 text-sm">
                      Board
                    </div>
                    <div className="absolute left-1/2 top-1/2 h-px w-40 -translate-x-1/2 bg-foreground/50" />
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-md border border-cyan-400 px-6 py-4 text-sm">
                      Saved scene
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
