import { AlertCircle } from 'lucide-react'

interface Props {
  message?: string
  onRetry?: () => void
}

export default function ErrorCard({ message, onRetry }: Props) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
      <AlertCircle className="text-red-500 w-5 h-5 flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-medium text-red-800">
          {message ?? 'Unable to load data'}
        </p>
        <p className="text-xs text-red-600 mt-0.5">
          Ensure the backend is running on port 8000.
          {onRetry && (
            <button onClick={onRetry} className="underline ml-1 hover:text-red-800">
              Retry
            </button>
          )}
        </p>
      </div>
    </div>
  )
}