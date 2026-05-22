interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState = ({ title, description, action, icon }: EmptyStateProps) => (
  <div className="card flex flex-col items-center text-center py-10 my-4">
    {icon && <div className="text-ink-muted mb-3">{icon}</div>}
    <p className="font-bold">{title}</p>
    {description && <p className="text-ink-muted text-sm mt-1">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);
