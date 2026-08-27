import { SearchX } from 'lucide-react';
import Button from './Button';
import { Link } from 'react-router-dom';

export default function EmptyState({ 
  title = "No data found", 
  message = "Get started by creating a new quiz.",
  actionText = "Create Quiz",
  actionLink = "/setup"
}) {
  return (
    <div className="text-center py-16 px-4 sm:px-6 lg:px-8 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50">
      <SearchX className="mx-auto h-12 w-12 text-slate-400" />
      <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{message}</p>
      {actionLink && (
        <div className="mt-6">
          <Link to={actionLink}>
             <Button variant="primary">{actionText}</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
