import { usePageFragments, useArcNavigate, useArcRoute, OverflowNav } from "@arcote.tech/platform";
import { Button } from "@arcote.tech/arc-ds";

export function MainNav() {
  const pages = usePageFragments();
  const navigate = useArcNavigate();
  const currentPath = useArcRoute();

  const navItems = pages.filter(
    (p) => p.icon && p.label && !p.path.includes("/:") && p.nav !== false,
  );

  return (
    <nav className="min-w-0 flex-1">
      <OverflowNav>
        {navItems.map((item) => (
          <Button
            key={item.path}
            icon={item.icon}
            label={item.label}
            tooltip={item.tooltip}
            isActive={currentPath.startsWith(item.path)}
            onClick={() => navigate(item.path)}
          />
        ))}
      </OverflowNav>
    </nav>
  );
}
