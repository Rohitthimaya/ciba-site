export default function WorkspaceHeading({ title, children, actions }) {
  return (
    <header className="workspace-heading">
      <div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions}
    </header>
  );
}
