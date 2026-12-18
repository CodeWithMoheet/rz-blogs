import Link from "next/link";
import Image from "next/image";
import { auth, signOut, signIn } from "@/auth";
import { BadgePlus, LogOut } from "lucide-react";
import { Avatar,AvatarFallback,AvatarImage } from "../components/ui/avatar";

const Navbar = async () => {
  const session = await auth();

  return (
    <header className="sticky top-0 z-40 px-5 py-3 bg-white/90 backdrop-blur border-b border-ink/10 font-work-sans">
      <nav className="max-w-7xl mx-auto flex justify-between items-center">
        <Link href="/">
          <Image src="/logo.png" alt="RZ Blogs home" width={144} height={20} />
        </Link>

        <div className="flex items-center gap-4 text-ink">
          {session && session?.user ? (
            <>
              <Link
                href="/startup/create"
                aria-label="Post a pitch"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-ink border-2 border-ink transition-all hover:-translate-y-0.5 hover:shadow-400"
              >
                <BadgePlus className="size-5" aria-hidden="true" />
                <span className="max-sm:hidden">Post a pitch</span>
              </Link>

              <form
                action={async () => {
                  "use server";

                  await signOut({ redirectTo: "/" });
                }}
              >
                <button
                  type="submit"
                  aria-label="Log out"
                  className="inline-flex items-center gap-2 text-sm font-medium text-ink/75 hover:text-ink"
                >
                  <span className="max-sm:hidden">Log out</span>
                  <LogOut className="size-5 sm:hidden" aria-hidden="true" />
                </button>
              </form>

              <Link href={`/user/${session?.id}`}>
                <Avatar className="size-10">
                  <AvatarImage width={14} height={30}
                    src={session?.user?.image || ""}
                    alt={session?.user?.name || "" }
                  />
                  <AvatarFallback>AV</AvatarFallback>
                </Avatar>
              </Link>
            </>
          ) : (
            <form
              action={async () => {
                "use server";

                await signIn("github");
              }}
            >
              <button
                type="submit"
                className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary hover:text-ink"
              >
                Log in<span className="max-sm:hidden"> with GitHub</span>
              </button>
            </form>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
