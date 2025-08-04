import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";

interface FileItem {
  name: string;
  url: string;
}

interface FileListProps {
  items: FileItem[];
  label: string;
}

export default function FileList({ items, label }: FileListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex items-center justify-between p-3 bg-secondary rounded-md"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <FileText className="w-5 h-5 text-primary shrink-0" />
                <span className="font-mono text-sm truncate text-secondary-foreground">{item.name}</span>
              </div>
              <Button asChild variant="ghost" size="icon">
                <a href={item.url} download={item.name}>
                  <Download className="w-5 h-5" />
                  <span className="sr-only">Download {item.name}</span>
                </a>
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
