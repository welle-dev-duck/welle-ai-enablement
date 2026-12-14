import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function WorkspaceDirectoryIdentity({
  name,
  email,
  address,
  site,
}: {
  name: string;
  email?: string;
  address?: string;
  site?: string;
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toLocaleUpperCase();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar aria-hidden="true" className="size-10 shrink-0 rounded-full after:rounded-full">
        <AvatarFallback className="rounded-full bg-primary text-primary-foreground">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 text-sm">
        <p className="font-semibold break-words">{name}</p>
        {email && (
          <p className="break-all text-xs text-muted-foreground">{email}</p>
        )}
        {(address || site) && (
          <p className="whitespace-pre-line break-words text-xs text-muted-foreground">
            {address || site}
          </p>
        )}
      </div>
    </div>
  );
}
