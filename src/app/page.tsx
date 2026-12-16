import { AlbumShell } from "@/components/AlbumShell";
import { getAllMemories } from "@/lib/memories";

export default function HomePage() {
  const memories = getAllMemories();
  return <AlbumShell memories={memories} />;
}
