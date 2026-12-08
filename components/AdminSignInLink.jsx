const adminUrl = (process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.acceleratebusiness.ca").replace(/\/+$/, "");

export default function AdminSignInLink({ onClick }) {
  return <a href={`${adminUrl}/login`} onClick={onClick}>Admin sign in</a>;
}
