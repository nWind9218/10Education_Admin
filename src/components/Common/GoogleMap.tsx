type MapProps = {
  lat: number
  lng: number
  place?: string
  zoom?: number
}

export default function GoogleMap({ lat, lng, place, zoom = 15 }: MapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAP_API_KEY

  // Có thể dùng mode = "place" hoặc "view"
  const src = place
    ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(place)}`
    : `https://www.google.com/maps/embed/v1/view?key=${apiKey}&center=${lat},${lng}&zoom=${zoom}&maptype=roadmap`

  return (
    <iframe
      width="100%"
      height="400"
      style={{ border: 0 }}
      loading="lazy"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
      src={src}
    />
  )
}
