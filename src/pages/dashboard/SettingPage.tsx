import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copy } from "@/apis/static-data";
import { useLogout } from "@/hooks";

const EYEBROW_CLASS = "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground";

const SECTION_CARD_CLASS = "gap-0 p-5 shadow-none";

const SECTION_TITLE_CLASS = "m-0 mb-2 text-base font-semibold";

export default function SettingPage() {
  const logout = useLogout();
  return (
    <div className="space-y-5">
      <header className="mb-7">
        <span className={EYEBROW_CLASS}>{copy.setting.eyebrow}</span>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.04em]">{copy.setting.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{copy.setting.description}</p>
      </header>
      <Card className={SECTION_CARD_CLASS}>
        <h2 className={SECTION_TITLE_CLASS}>{copy.setting.session}</h2>
        <p className="m-0 text-sm text-muted-foreground">{copy.setting.sessionDescription}</p>
        <Button
          variant="outline"
          className="mt-4"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          {copy.setting.logout}
        </Button>
      </Card>
      <div className="flex justify-end gap-2 max-md:flex-col">
        <Button asChild variant="outline">
          <a href="/console/organization">{copy.setting.manageConsole}</a>
        </Button>
      </div>
    </div>
  );
}
