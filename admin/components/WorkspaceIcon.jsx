const paths = {
  home: "m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9",
  calendar: "M8 3v4m8-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  programs: "M4 5h6a2 2 0 0 1 2 2v14a4 4 0 0 0-4-4H4Zm16 0h-6a2 2 0 0 0-2 2v14a4 4 0 0 1 4-4h4Z",
  announcements: "M4 10v5h4l9 4V6l-9 4Zm4 5 2 5m11-10v5",
  registrations: "M15 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2Z",
  email: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-2 3 9 6 9-6",
  analytics: "M4 4v16h16M8 15v-3m4 3V8m4 7v-5",
  external: "M13 5h6v6m0-6-8 8m7 0v6H5V6h6",
  upload: "M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4",
};

export default function WorkspaceIcon({ name }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
