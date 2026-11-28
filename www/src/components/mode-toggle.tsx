import { MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const toggle = () => {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {}
};

export function ModeToggle() {
  return (
    <Button variant="ghost" size="icon" className="size-8" onClick={toggle}>
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
