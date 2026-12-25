import { Link } from 'react-router-dom';
import freeImage from '../assets/lab/free.webp';
import guidedImage from '../assets/lab/guided.webp';
import '../styles/labShowcase.css';

const DOORS = [
  {
    to: '/lab',
    image: guidedImage,
    title: 'Thí nghiệm có sẵn',
    text: 'Hơn 80 phản ứng lớp 10, 11 và 12. Đoán trước, tự tay làm, rồi xem các hạt va vào nhau.',
  },
  {
    to: '/lab/free',
    image: freeImage,
    title: 'Tự pha chế',
    text: '26 hóa chất trên kệ. Chọn chất nào, rót bao nhiêu là tùy em, và xem cốc phản ứng.',
  },
];

/** Hai lối vào phòng thí nghiệm, dùng ở trang chủ và trang tổng quan. */
export function LabShowcase() {
  return (
    <ul className="lab-showcase">
      {DOORS.map(({ to, image, title, text }) => (
        <li key={to}>
          <Link to={to}>
            <img src={image} alt="" width={800} height={480} loading="lazy" />
            <strong>{title}</strong>
            <span>{text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
