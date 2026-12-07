import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-7xl font-bold text-berry-500">404</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-cocoa-950">Page not found</h1>
      <p className="mt-2 text-sm text-cocoa-600">
        The Max Ice Cream page you requested doesn’t exist.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-2xl bg-cocoa-950 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-berry-600"
      >
        Return to Home
      </Link>
    </div>
  )
}
