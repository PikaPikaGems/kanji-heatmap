import { ApologyCard } from "./ApologyCard";

/** The すみません card for content that can't load because the browser is offline. */
export const OfflineCard = ({ message }: { message: string }) => (
  <div role="alert" className="py-8 my-auto">
    <ApologyCard title="You're offline" showCta={false}>
      <p className="max-w-sm -mt-2 text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
    </ApologyCard>
  </div>
);
