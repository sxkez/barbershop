const NAV = [
  { href: "/", label: "Startseite" },
  { href: "/leistungen", label: "Leistungen" },
  { href: "/termin", label: "Termin buchen" },
  { href: "/produkte", label: "Produkte" },
  { href: "/kundenclub", label: "Kundenclub" },
  { href: "/ueber-uns", label: "Über uns" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

/** The Kundenclub entry disappears when the owner switches the club off. */
export const navItems = (clubEnabled: boolean) => NAV.filter((n) => clubEnabled || n.href !== "/kundenclub");
