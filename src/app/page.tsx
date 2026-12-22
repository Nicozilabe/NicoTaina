import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AlbumShell } from "@/components/AlbumShell";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { getAllMemories, getMemorableCollection } from "@/lib/memories";

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    redirect("/login");
  }

  const memories = getAllMemories();
  const memorableCollection = getMemorableCollection();

  return (
    <AlbumShell
      memories={memories}
      memorableCollection={memorableCollection}
      currentUser={{
        username: session.username,
        displayName: session.displayName,
      }}
    />
  );
}
