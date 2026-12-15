//
// /admin/education — table of all education videos with an "Add Video" button above it
// a Delete button (with confirmation) and an Edit button (opens /admin/education/:id/edit)
// in the Action column.
import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleAlert, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { useEducationCategories } from "@/shared/hooks/useEducationCategories";
import {
  deleteEducationVideo,
  getAdminEducationVideos,
  type EducationVideo,
} from "@/shared/api/educationService";

export const Route = createFileRoute("/admin/education/")({
  component: AdminEducationPage,
});

function AdminEducationPage() {
  // Category names come from the admin "Category" page
  const { categories } = useEducationCategories();
  const categoryLabel = (id: string): string =>
    categories.find((category) => category.id === id)?.label.en ?? id;

  const [videos, setVideos] = useState<EducationVideo[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Video waiting for the admin's confirmation (null = dialog closed)
  const [videoToDelete, setVideoToDelete] = useState<EducationVideo | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const loadVideos = useCallback(async () => {
    try {
      setVideos(await getAdminEducationVideos());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load videos.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVideos();
  }, [loadVideos]);

  const handleConfirmDelete = async () => {
    if (!videoToDelete) return;

    setIsDeleting(true);

    try {
      await deleteEducationVideo(videoToDelete._id);
      setVideos((current) =>
        current.filter((video) => video._id !== videoToDelete._id),
      );
      setError("");
      setVideoToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete video.");
      setVideoToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Education Videos</h1>
        <p className="mt-1 text-muted-foreground">
          Manage the videos shown in the Learn / Education section of the Wahano
          Safar Suraksha page.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>
            All videos{" "}
            {!isLoading && (
              <span className="font-normal text-muted-foreground">
                ({videos.length})
              </span>
            )}
          </CardTitle>

          {/* Add button: goes to the "add video" form page */}
          <Button asChild>
            <Link to="/admin/education/new">
              <Plus />
              Add Video
            </Link>
          </Button>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-14 w-full bg-muted" />
              ))}
            </div>
          ) : videos.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                No videos yet. Click “Add Video” to create the first one.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Ep.</TableHead>
                  <TableHead className="w-28">Image</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Video</TableHead>
                  <TableHead className="w-48 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {videos.map((video) => (
                  <TableRow key={video._id}>
                    <TableCell className="text-muted-foreground">
                      {video.episode}
                    </TableCell>
                    <TableCell>
                      <img
                        src={video.thumbnail}
                        alt=""
                        loading="lazy"
                        className="aspect-video w-24 rounded-md border object-cover"
                      />
                    </TableCell>
                    <TableCell className="min-w-56">
                      <p className="font-medium">{video.title.en}</p>
                      <p className="text-xs text-muted-foreground">
                        {video.title.hinglish}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {video.id}
                      </p>
                    </TableCell>
                    <TableCell>{categoryLabel(video.category)}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {video.duration}
                    </TableCell>
                    <TableCell>
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline"
                      >
                        Watch
                        <ExternalLink className="size-3.5" />
                      </a>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setVideoToDelete(video)}
                        >
                          <Trash2 />
                          Delete
                        </Button>

                        {/* Edit: opens the pre-filled edit form for this video */}
                        <Button asChild variant="outline" size="sm">
                          <Link
                            to="/admin/education/$id/edit"
                            params={{ id: video._id }}
                          >
                            <Pencil />
                            Edit
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <AlertDialog
        open={videoToDelete !== null}
        onOpenChange={(open) => !open && !isDeleting && setVideoToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this video?</AlertDialogTitle>
            <AlertDialogDescription>
              “{videoToDelete?.title.en}” will be permanently removed from the
              Wahano Safar Suraksha page, and its featured image will be deleted
              from ImageKit. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            {/* Plain Button (not AlertDialogAction) so the dialog stays open while the request runs */}
            <Button
              variant="destructive"
              className="text-paper"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Yes, delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
