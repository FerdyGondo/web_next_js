export default function FavoriteMessage({ message }: { message: string }) {
  if (!message) return null
  return (
    <div className="fav-message">
      <p>{message}</p>
    </div>
  )
}
