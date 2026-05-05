"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Dropzone } from "@/components/ui/drop-zone";
import { FileCard } from "@/components/ui/file-card";

export const FileAreaComponent = () => {
  return (
    <>
      <Card>
        <CardContent className="p-5">
          <Dropzone onFileSelect={() => {}} />
        </CardContent>
      </Card>
    </>
  );
};
