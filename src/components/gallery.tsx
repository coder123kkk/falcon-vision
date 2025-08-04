import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";

interface GalleryItem {
  url: string;
  name: string;
  hint: string;
}

interface GalleryProps {
  items: GalleryItem[];
}

export default function Gallery({ items }: GalleryProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {items.map((item, index) => (
        <Card key={index} className="overflow-hidden group transition-all hover:shadow-lg">
          <CardContent className="p-0">
            <div className="aspect-video relative">
              <Image
                src={item.url}
                alt={item.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                data-ai-hint={item.hint}
              />
            </div>
          </CardContent>
          <div className="p-3 bg-card">
              <p className="text-sm font-medium truncate text-foreground">{item.name}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
