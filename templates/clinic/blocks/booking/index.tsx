import { BookingForm } from './Form'
import './booking.css'

type Props = { sentence?: string; visits?: string; days?: string; times?: string; button?: string; note?: string; consent?: string }

export default function Booking(props: Props) {
  return <section className="booking section" id="booking"><div className="wrap"><BookingForm {...props} /></div></section>
}
