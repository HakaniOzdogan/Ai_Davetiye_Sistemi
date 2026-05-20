import { redirect } from 'next/navigation'

// Middleware zaten token yoksa /login'e yönlendiriyor.
// Bu sayfa token varsa /orders'a yönlendirir.
export default function HomePage() {
  redirect('/orders')
}
