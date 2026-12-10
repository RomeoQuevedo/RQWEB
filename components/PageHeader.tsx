import type { ReactNode } from "react";
import { PageHeaderArt } from "./art/Decor";

type Props = {
  title: string;
  /** Neon script line above the title, e.g. a Spanish accent */
  script?: string;
  scriptLang?: string;
  children?: ReactNode;
};

/** Sunset-gradient page header with palm silhouettes on the right. */
export function PageHeader({ title, script, scriptLang = "es", children }: Props) {
  return (
    <header className="page-header">
      <div className="page-header__art">
        <PageHeaderArt />
      </div>
      <div className="container">
        {script && (
          <span className="page-header__script script neon-pink" lang={scriptLang}>
            {script}
          </span>
        )}
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
