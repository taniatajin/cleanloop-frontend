"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, Check } from "lucide-react";
import { apiGet, apiPatch } from "@/lib/api-client";
import { formatDateTime } from "@/lib/constants";
import type { AppNotification } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";

type NotificationPayload = { notifications: AppNotification[]; unreadCount: number };

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await apiGet<NotificationPayload>("/notifications/my")).data,
  });

  const markRead = useMutation({
    mutationFn: async (id: string) => apiPatch(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <>
      <PageHeader
        title="Notifications"
        description={data ? `${data.unreadCount} unread of ${data.notifications.length} recent notifications` : "Updates about your requests and payments"}
      />

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load notifications</AlertTitle>
          <AlertDescription>{(error as Error).message}</AlertDescription>
        </Alert>
      ) : isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : !data?.notifications.length ? (
        <EmptyState
          icon={<Bell className="size-5" />}
          title="No notifications"
          description="Request updates and payment reminders will show up here."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {data.notifications.map((notification) => (
            <Card key={notification._id} className={cn(!notification.isRead && "border-brand-leaf/60 bg-accent/30")}>
              <CardContent className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-col gap-1">
                  <p className="font-medium">{notification.title}</p>
                  <p className="text-sm text-muted-foreground">{notification.message}</p>
                  <p className="text-xs text-muted-foreground">{formatDateTime(notification.createdAt)}</p>
                </div>
                {!notification.isRead ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => markRead.mutate(notification._id)}
                    disabled={markRead.isPending}
                  >
                    <Check data-icon="inline-start" />
                    Mark as read
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
