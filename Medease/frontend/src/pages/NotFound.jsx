import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container" style={{ textAlign: 'center', paddingTop: 64 }}>
      <h1 style={{ fontSize: '3rem', marginBottom: 8 }}>404</h1>
      <p className="med-meta" style={{ fontSize: '1.05rem', marginBottom: 24 }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/" className="btn btn-primary">
        Go Home
      </Link>
    </div>
  )
}
