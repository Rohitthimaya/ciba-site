export const ROLES = {
  SUPER_ADMIN: "super_admin",
  EDITOR: "editor",
  VIEWER: "viewer",
};

export const ROLE_LABELS = {
  super_admin: "Super admin",
  editor: "Editor",
  viewer: "Viewer",
};

export function canManageUsers(role) {
  return role === ROLES.SUPER_ADMIN;
}

export function canWriteContent(role) {
  return role === ROLES.SUPER_ADMIN || role === ROLES.EDITOR;
}

export function canAccessAdmin(role, active = true) {
  return Boolean(active && role && Object.values(ROLES).includes(role));
}

export const NAV_MODULES = [
  { href: "/", label: "Home", roles: ["super_admin", "editor", "viewer"] },
  { href: "/calendar", label: "Calendar", roles: ["super_admin", "editor", "viewer"] },
  { href: "/generator-programs", label: "Programs", roles: ["super_admin", "editor", "viewer"] },
  { href: "/announcements", label: "Announcements", roles: ["super_admin", "editor", "viewer"] },
  { href: "/registrations", label: "Registrations", roles: ["super_admin", "editor", "viewer"] },
  { href: "/email", label: "Email", roles: ["super_admin", "editor", "viewer"] },
  { href: "/analytics", label: "Analytics", roles: ["super_admin", "editor", "viewer"] },
];
