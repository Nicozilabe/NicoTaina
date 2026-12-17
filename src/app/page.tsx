import { AlbumShell } from "@/components/AlbumShell";
import { getAllMemories, getMemorableCollection } from "@/lib/memories";

export default function HomePage() {
  const memories = getAllMemories();
  const memorableCollection = getMemorableCollection();

  return (
    <AlbumShell
      memories={memories}
      memorableCollection={memorableCollection}
    />
  );
}
